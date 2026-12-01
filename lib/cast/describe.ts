// Module 6, Step 2: what the live commentator is told. Each time it finishes
// a line, the app sums up what happened since (lib/cast/events.ts) and sends
// your text to the commentator, who answers it out loud.
//
// Plain code, no AI: it picks the best one or two facts from `update` and
// `state`, writes them in plain English, and rotates the wording with
// `update.line` so two lines in a row never start the same way. It reads only
// `update` and `state`, which hold turns 0 to now, so it cannot spoil the
// result. Only the "final" and "postgame" updates say who won.
import {
  ENERGY_TAGS,
  type LiveState,
  type LiveUpdate,
} from "@/lib/cast/events";
import type { Side, Standing } from "@/lib/cast/types";

/** The commentator reads short updates: at most this many words in all. */
const MAX_WORDS = 60;

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Choose option `n`, wrapping around, so the wording rotates with the line. */
function pick<T>(options: T[], n: number): T {
  return options[((n % options.length) + options.length) % options.length];
}

/** "Seed 3 Bot 4 (7-0-2, 21 points)": a player with their record. */
function withRecord(name: string, stake: Standing | null): string {
  if (!stake) return name;
  return `Seed ${stake.rank} ${name} (${stake.w}-${stake.d}-${stake.l}, ${stake.points} points)`;
}

/** What a side did to its square count: "Ada gained 12", "Bo lost 3". */
function gainText(name: string, n: number): string {
  if (n > 0) return `${name} gained ${n}`;
  if (n < 0) return `${name} lost ${-n}`;
  return `${name} added none`;
}

/** The score sentence, used only when update.showScore is true. */
function scoreSentence(state: LiveState, line: number): string {
  const { red, blue, score } = state;
  return pick(
    [
      `Score: ${red} ${score.red}, ${blue} ${score.blue}.`,
      `It stands ${red} ${score.red}, ${blue} ${score.blue}.`,
      `The count is ${score.red} for ${red} and ${score.blue} for ${blue}.`,
    ],
    line,
  );
}

/** The pre-game show: who plays, their records and what is at stake. */
function pregame(update: LiveUpdate, state: LiveState): string[] {
  const { red, blue, stakes } = state;
  const lines = [
    `${withRecord(red, stakes.red)} takes red.`,
    `${withRecord(blue, stakes.blue)} takes blue.`,
  ];
  if (stakes.red && stakes.blue) {
    const gap = Math.abs(stakes.red.rank - stakes.blue.rank);
    lines.push(
      gap <= 2
        ? pick(
            ["These two are close in the table.", "Every point counts here."],
            update.line,
          )
        : "The table says one side is the favorite, but the board decides.",
    );
  }
  return lines;
}

/** The facts about what happened since the last update, best first. */
function news(update: LiveUpdate, state: LiveState): string[] {
  const { red, blue } = state;
  const name = (side: Side) => (side === "red" ? red : blue);
  const other = (side: Side) => name(side === "red" ? "blue" : "red");
  const n = update.line;
  const facts: string[] = [];

  if (update.comeback) {
    const s = name(update.comeback.side);
    const o = other(update.comeback.side);
    const d = update.comeback.behind;
    facts.push(
      pick(
        [
          `${s} was down ${d} squares and has now taken the lead from ${o}!`,
          `Comeback! ${s} dug out of a ${d}-square hole and now leads ${o}.`,
          `From ${d} squares behind, ${s} now leads ${o}.`,
        ],
        n,
      ),
    );
  }

  const takeover = update.leadChanges[update.leadChanges.length - 1];
  if (takeover && !update.comeback) {
    const s = name(takeover.side);
    const o = other(takeover.side);
    facts.push(
      pick(
        [
          `${s} takes the lead from ${o}.`,
          `Lead change! ${s} moves in front of ${o}.`,
          `${o} loses the lead, and ${s} is out in front.`,
        ],
        n,
      ),
    );
  }

  if (update.swing) {
    const s = name(update.swing.side);
    const o = other(update.swing.side);
    const a = update.swing.amount;
    facts.push(
      pick(
        [
          `${s} swings the gap by ${a} squares in a few turns against ${o}.`,
          `Big move: ${s} shifts the gap ${a} squares in a few turns on ${o}.`,
          `${a} squares in a few turns! ${s} is surging against ${o}.`,
        ],
        n,
      ),
    );
  }

  if (update.bombs > 0 || update.flipped >= 3) {
    const flips =
      update.flipped >= 3 ? `${update.flipped} squares changed color` : "";
    const bombs =
      update.bombs > 0
        ? `${update.bombs} bomb${update.bombs > 1 ? "s" : ""} went off`
        : "";
    const both = [flips, bombs].filter(Boolean).join(" and ");
    facts.push(
      pick(
        [
          `${both}.`,
          `Things are shifting: ${both}.`,
          `Watch the board, ${both}.`,
        ],
        n,
      ),
    );
  }

  const gapNow = state.score.red - state.score.blue;
  if (
    update.fromTurn !== update.turn &&
    (update.gained.red || update.gained.blue)
  ) {
    const r = gainText(red, update.gained.red);
    const b = gainText(blue, update.gained.blue);
    const gapWas = Math.abs(update.gapThen);
    const gapIs = Math.abs(gapNow);
    facts.push(
      pick(
        [
          `${r} while ${b}.`,
          `Over this stretch ${r}, and ${b}. The gap went from ${gapWas} to ${gapIs}.`,
          `Since the last call: ${r}, ${b}.`,
        ],
        n,
      ),
    );
  }
  return facts;
}

/** A story from the running stats, for a stretch with nothing new. */
function story(update: LiveUpdate, state: LiveState): string {
  const { red, blue } = state;
  const name = (side: Side) => (side === "red" ? red : blue);
  const options: string[] = [];
  if (state.stalled)
    options.push(
      `${name(state.stalled.side)} has not added a square in ${state.stalled.turns} turns.`,
    );
  const { momentum } = state;
  if (momentum.red !== momentum.blue) {
    const up: Side = momentum.red > momentum.blue ? "red" : "blue";
    options.push(
      `${name(up)} has the momentum, ${momentum[up]} to ${momentum[up === "red" ? "blue" : "red"]} lately.`,
    );
  }
  if (state.longestLead)
    options.push(
      `${name(state.longestLead.side)} has held the lead for ${state.longestLead.turns} turns at its longest.`,
    );
  if (state.biggestSwing)
    options.push(
      `The biggest swing so far was ${state.biggestSwing.amount} squares for ${name(state.biggestSwing.side)}.`,
    );
  if (state.leadChanges > 0)
    options.push(
      `The lead has changed hands ${state.leadChanges} time${state.leadChanges > 1 ? "s" : ""} so far.`,
    );
  const left = Math.max(0, state.lastTurn - state.turn);
  options.push(
    pick(
      [
        `${state.painted}% of the open board is painted, with ${left} turns to go.`,
        `${left} turns to go, and ${state.painted}% of the board is painted.`,
      ],
      update.line,
    ),
  );
  return pick(options, update.line);
}

/** The result as the commentator may say it, only in final and postgame. */
function result(state: LiveState, past: boolean, line: number): string {
  const { red, blue } = state;
  const winner = state.result?.winner;
  if (winner === "red" || winner === "blue") {
    const w = winner === "red" ? red : blue;
    const l = winner === "red" ? blue : red;
    return past
      ? pick([`${w} beat ${l}.`, `${w} took the game from ${l}.`], line)
      : pick(
          [
            `The game is over, and ${w} wins against ${l}!`,
            `That is the game! ${w} wins, and ${l} falls short.`,
          ],
          line,
        );
  }
  if (winner === "draw")
    return `The game is over, and it ends level between ${red} and ${blue}.`;
  return `The game is over. ${red} against ${blue}, and that is all.`;
}

/**
 * One short update about `update`, in plain English, starting with its
 * energy tag. Uses only `update` and `state` (what has happened so far).
 */
export function describeUpdate(update: LiveUpdate, state: LiveState): string {
  const tag = ENERGY_TAGS[update.energy];
  const { red, blue } = state;
  const n = update.line;
  let parts: string[] = [];

  if (update.kind === "pregame") {
    parts = pregame(update, state);
  } else if (update.kind === "final") {
    parts = [result(state, false, n)];
  } else if (update.kind === "postgame") {
    const facts: string[] = [];
    if (state.leadChanges > 0)
      facts.push(
        `The lead changed hands ${state.leadChanges} time${state.leadChanges > 1 ? "s" : ""}.`,
      );
    if (state.biggestSwing)
      facts.push(
        `The biggest swing was ${state.biggestSwing.amount} squares for ${
          state.biggestSwing.side === "red" ? red : blue
        }.`,
      );
    if (state.longestLead)
      facts.push(
        `${
          state.longestLead.side === "red" ? red : blue
        } held the longest lead, ${state.longestLead.turns} turns.`,
      );
    facts.push(`${state.painted}% of the open board got painted.`);
    parts = [
      pick(["And that is the broadcast.", "What a game to call."], n),
      result(state, true, n),
      pick(facts, n),
    ];
  } else {
    const facts = news(update, state);
    const opener =
      update.kind === "start"
        ? pick(
            [
              `The game is on! ${red} has red, ${blue} has blue.`,
              `Here we go, ${red} in red against ${blue} in blue.`,
            ],
            n,
          )
        : "";
    if (opener) parts.push(opener);
    if (facts.length === 0 && update.kind !== "start")
      parts.push(story(update, state));
    else parts.push(...facts.slice(0, update.kind === "start" ? 1 : 2));
  }

  if (update.showScore) parts.push(scoreSentence(state, n));

  // Stay short: drop the second fact, then the score, until it fits.
  const join = () => [tag, ...parts].join(" ");
  while (words(join()) > MAX_WORDS && parts.length > 1) {
    parts.splice(parts.length - 2 >= 1 ? parts.length - 2 : 1, 1);
  }

  let text = join();
  // Always name both players.
  if (!text.includes(red) || !text.includes(blue))
    text = `${text} It is ${red} against ${blue}.`;
  return text;
}
