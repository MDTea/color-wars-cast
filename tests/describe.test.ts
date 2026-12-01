// @vitest-environment node
import { describe, expect, it } from "vitest";
import { describeUpdate } from "@/lib/cast/describe";
import {
  ENERGY_TAGS,
  postgameUpdate,
  pregameUpdate,
  stateAt,
  summarizeSince,
} from "@/lib/cast/events";
import { sampleGameData } from "@/lib/cast/game";

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const noResult = /\bwins?\b|\bwon\b|\bfinal\b|\bbeats?\b/i;

/** Every update the app would send for the sample game, in order. */
function wholeBroadcast() {
  const game = sampleGameData();
  const last = game.turns.length - 1;
  const out: { text: string; kind: string; line: number }[] = [];
  const first = pregameUpdate(game);
  out.push({
    text: describeUpdate(first, stateAt(game, 0)),
    kind: "pregame",
    line: 1,
  });
  let from = 0;
  let line = 2;
  for (let to = 0; from < last; to = Math.min(last, to + 70)) {
    if (to === from && to !== 0) break;
    const update = summarizeSince(game, from, to, line);
    out.push({
      text: describeUpdate(update, stateAt(game, to)),
      kind: update.kind,
      line,
    });
    from = to;
    line++;
    if (to === last) break;
  }
  const post = postgameUpdate(game, line);
  out.push({
    text: describeUpdate(post, stateAt(game, last)),
    kind: "postgame",
    line,
  });
  return { game, out };
}

describe("describeUpdate", () => {
  it("writes a short update with the energy tag first and both names", () => {
    const { game, out } = wholeBroadcast();
    expect(out.length).toBeGreaterThan(10);
    for (const { text, kind, line } of out) {
      const label = `${kind} line ${line}`;
      expect(text, label).toMatch(/^\[[^\]]+\] /);
      expect(
        Object.values(ENERGY_TAGS).some((t) => text.startsWith(t + " ")),
      ).toBe(true);
      expect(wordCount(text), `${label}: at most 60 words`).toBeLessThanOrEqual(
        60,
      );
      expect(text.replace(/^\[[^\]]*\]/, ""), label).not.toMatch(/[{}[\]]/);
      expect(text, label).toContain(game.red);
      expect(text, label).toContain(game.blue);
    }
  });

  it("gives the pre-game records and the start of the game", () => {
    const game = sampleGameData();
    const text = describeUpdate(pregameUpdate(game), stateAt(game, 0));
    const { red, blue } = stateAt(game, 0).stakes;
    for (const s of [red, blue])
      if (s) expect(text).toContain(`${s.w}-${s.d}-${s.l}`);
    expect(text).not.toMatch(noResult);
    const start = describeUpdate(
      summarizeSince(game, 0, 0, 2),
      stateAt(game, 0),
    );
    expect(start).toMatch(/game is on|Here we go/);
  });

  it("gives the score only when showScore is true, and always when it is", () => {
    const game = sampleGameData();
    const state = stateAt(game, 300);
    const quiet = { ...summarizeSince(game, 250, 300, 4), showScore: false };
    const loud = { ...quiet, showScore: true };
    expect(describeUpdate(quiet, state)).not.toMatch(
      /Score:|It stands|The count is/,
    );
    const text = describeUpdate(loud, state);
    expect(text).toContain(String(state.score.red));
    expect(text).toContain(String(state.score.blue));
  });

  it("names the swing with its number", () => {
    const game = sampleGameData();
    const to = 60;
    const update = summarizeSince(game, 20, to, 5);
    expect(
      update.swing,
      "the sample game has a swing in turns 20-60",
    ).not.toBeNull();
    expect(describeUpdate(update, stateAt(game, to))).toContain(
      String(update.swing!.amount),
    );
  });

  it("does not say who wins before the final", () => {
    const { out } = wholeBroadcast();
    for (const { text, kind } of out)
      if (kind !== "final" && kind !== "postgame")
        expect(text, kind).not.toMatch(noResult);
  });

  it("says the game is over, and who won, in the final and wrap-up", () => {
    const game = sampleGameData();
    const last = game.turns.length - 1;
    const winner = game.result.winner;
    const name = winner === "red" ? game.red : game.blue;
    const final = describeUpdate(
      summarizeSince(game, last - 20, last, 30),
      stateAt(game, last),
    );
    const post = describeUpdate(postgameUpdate(game, 31), stateAt(game, last));
    if (winner === "red" || winner === "blue") {
      expect(final).toContain(name);
      expect(post).toContain(name);
    }
    expect(final).toMatch(/\bover\b|\bwins?\b/i);
    expect(post).toMatch(/\bbeat\b|\blevel\b|\bgame\b/i);
  });

  it("starts two lines in a row differently", () => {
    const game = sampleGameData();
    const opening = (text: string) =>
      text
        .replace(/^\[[^\]]*\]\s*/, "")
        .split(/\s+/)
        .slice(0, 3)
        .join(" ");
    for (const [from, to] of [
      [20, 60],
      [200, 260],
      [600, 700],
      [900, 960],
    ]) {
      const state = stateAt(game, to);
      for (let line = 4; line < 9; line++) {
        const a = describeUpdate(summarizeSince(game, from, to, line), state);
        const b = describeUpdate(
          summarizeSince(game, from, to, line + 1),
          state,
        );
        expect(
          opening(a),
          `turns ${from}-${to}, lines ${line}/${line + 1}`,
        ).not.toBe(opening(b));
      }
    }
  });
});
