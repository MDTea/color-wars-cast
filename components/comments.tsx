"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { DEFAULT_EMOJIS, PREMIUM_STICKERS } from "@/lib/cast/plans";

export type Comment = { id: string; text: string; at: number };

const MAX_LENGTH = 280;
const key = (gameId: string) => `cwc-comments:${gameId}`;
const CHANGED = "cwc-comments-changed";

/** The saved comments for a game, as raw text. localStorage can be blocked. */
function readRaw(gameId: string): string {
  try {
    return window.localStorage.getItem(key(gameId)) ?? "[]";
  } catch {
    return "[]";
  }
}

/** Parses saved comments, ignoring anything that is not a comment. */
export function parseComments(raw: string): Comment[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (c): c is Comment =>
        typeof c?.id === "string" &&
        typeof c?.text === "string" &&
        typeof c?.at === "number",
    );
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/**
 * A comment section for one game. Comments are saved in this browser only:
 * nobody else sees them. The 5 free emojis add to your comment; the premium
 * stickers are locked previews, since the app takes no payments.
 */
export function Comments({ gameId }: { gameId: string }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(gameId),
    () => "[]",
  );
  const comments = useMemo(() => parseComments(raw), [raw]);
  const [draft, setDraft] = useState("");

  function post() {
    const text = draft.trim();
    if (!text) return;
    const next: Comment[] = [
      ...comments,
      { id: crypto.randomUUID(), text, at: Date.now() },
    ];
    try {
      window.localStorage.setItem(key(gameId), JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGED));
    } catch {
      // Storage is blocked: the comment is not saved, and nothing breaks.
    }
    setDraft("");
  }

  return (
    <section
      aria-label="Comments"
      className="flex flex-col gap-3 rounded-xl border bg-card/60 p-4"
    >
      <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        Comments
      </h2>

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No comments yet. Say something about this game.
        </p>
      ) : (
        <ul
          data-testid="comments"
          className="flex max-h-64 flex-col gap-2 overflow-y-auto text-sm"
        >
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg bg-muted/50 px-3 py-2">
              <span className="font-semibold">You</span>{" "}
              <span className="break-words">{c.text}</span>
            </li>
          ))}
        </ul>
      )}

      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          post();
        }}
      >
        <label htmlFor="comment-text" className="sr-only">
          Your comment
        </label>
        <input
          id="comment-text"
          value={draft}
          maxLength={MAX_LENGTH}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a comment…"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-1">
          {DEFAULT_EMOJIS.map((emoji) => (
            <Button
              key={emoji.id}
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Add ${emoji.label}`}
              onClick={() =>
                setDraft((d) => (d + emoji.symbol).slice(0, MAX_LENGTH))
              }
            >
              {emoji.symbol}
            </Button>
          ))}
          <Button type="submit" size="sm" className="ml-auto">
            Post
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          Premium stickers (locked).{" "}
          <Link href="/pricing" className="underline">
            See the plan
          </Link>
        </p>
        <div className="flex flex-wrap gap-1">
          {PREMIUM_STICKERS.map((sticker) => (
            <Button
              key={sticker.id}
              type="button"
              variant="outline"
              size="sm"
              disabled
              aria-label={`${sticker.label} (premium, locked)`}
            >
              🔒 {sticker.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Comments are saved in this browser only.
      </p>
    </section>
  );
}
