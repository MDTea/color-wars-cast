// @vitest-environment node
// A fake Langfuse: no keys, no network. It records what traceLine() sends.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { traceLine } from "@/lib/cast/trace";
import type { TracedLine } from "@/lib/live/report";

type Call = {
  name: string;
  attributes: Record<string, unknown>;
  options: Record<string, unknown>;
  trace: Record<string, unknown>;
  endedAt?: Date;
};

const state = vi.hoisted(() => ({
  configured: true,
  calls: [] as Call[],
  trace: {} as Record<string, unknown>,
}));

vi.mock("@/lib/ai/langfuse", () => ({
  isLangfuseConfigured: () => state.configured,
  traceParent: async (id: string) => ({ traceId: `trace-of-${id}` }),
}));

vi.mock("@langfuse/tracing", () => ({
  propagateAttributes: (attrs: Record<string, unknown>, fn: () => void) => {
    state.trace = attrs;
    fn();
  },
  startObservation: (
    name: string,
    attributes: Record<string, unknown>,
    options: Record<string, unknown>,
  ) => {
    const call: Call = { name, attributes, options, trace: state.trace };
    state.calls.push(call);
    return { end: (endedAt: Date) => void (call.endedAt = endedAt) };
  },
}));

function tracedLine(broadcastId: string, line: number): TracedLine {
  return {
    broadcastId,
    gameId: "g1",
    line,
    kind: "play",
    energy: "HUGE",
    update: "[HUGE MOMENT, go wild] Ada and Bo.",
    transcript: "What a swing!",
    usage: {},
    sentAt: "2026-12-01T10:00:00.000Z",
    firstAudioAt: "2026-12-01T10:00:00.850Z",
    endedAt: "2026-12-01T10:00:06.000Z",
    latencyMs: 850,
    audioSeconds: 6,
    model: "gemini-3.8-live",
    voice: "Fenrir",
    persona: "ScreenSaver",
    tokens: { input: 500, output: 190, total: 690 } as TracedLine["tokens"],
    cost: { input: 0.001, output: 0.002, total: 0.003 } as TracedLine["cost"],
  };
}

beforeEach(() => {
  state.configured = true;
  state.calls = [];
  state.trace = {};
});

describe("traceLine", () => {
  it("sends nothing when Langfuse has no keys", async () => {
    state.configured = false;
    await traceLine(tracedLine("b-1", 1));
    expect(state.calls).toHaveLength(0);
  });

  it("sends one commentary-line generation with its tokens, cost, times and metadata", async () => {
    const line = tracedLine("b-1", 2);
    await traceLine(line);
    expect(state.calls).toHaveLength(1);
    const call = state.calls[0];
    expect(call.name).toBe("commentary-line");
    expect(call.options).toMatchObject({
      asType: "generation",
      startTime: new Date(line.sentAt),
    });
    expect(call.attributes).toMatchObject({
      model: "gemini-3.8-live",
      input: line.update,
      output: line.transcript,
      usageDetails: line.tokens,
      costDetails: line.cost,
      completionStartTime: new Date(line.firstAudioAt!),
      metadata: {
        gameId: "g1",
        line: 2,
        energy: "HUGE",
        persona: "ScreenSaver",
        voice: "Fenrir",
        latencyMs: 850,
        audioSeconds: 6,
      },
    });
    expect(call.endedAt).toEqual(new Date(line.endedAt));
  });

  it("leaves out completionStartTime when no audio came", async () => {
    await traceLine({
      ...tracedLine("b-1", 1),
      firstAudioAt: null,
      latencyMs: null,
    });
    expect(state.calls[0].attributes).not.toHaveProperty("completionStartTime");
  });

  it("puts the lines of one broadcast in one trace and session, and a new broadcast in another", async () => {
    await traceLine(tracedLine("b-1", 1));
    await traceLine(tracedLine("b-1", 2));
    await traceLine(tracedLine("b-2", 1));
    const [a, b, c] = state.calls;
    expect(a.options.parentSpanContext).toEqual(b.options.parentSpanContext);
    expect(c.options.parentSpanContext).not.toEqual(
      a.options.parentSpanContext,
    );
    expect(a.trace).toEqual({ sessionId: "b-1", traceName: "broadcast" });
    expect(c.trace).toEqual({ sessionId: "b-2", traceName: "broadcast" });
  });
});
