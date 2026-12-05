import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Comments, parseComments } from "@/components/comments";
import {
  ADD_ONS,
  DEFAULT_EMOJIS,
  PLAN,
  PREMIUM_STICKERS,
} from "@/lib/cast/plans";
import PricingPage from "@/app/pricing/page";

beforeEach(() => window.localStorage.clear());

describe("plans", () => {
  it("has the 5 free emojis and the 5 premium stickers", () => {
    expect(DEFAULT_EMOJIS.map((e) => e.label)).toEqual([
      "Fire",
      "Clapping",
      "Laugh",
      "Thumbs down",
      "Skull",
    ]);
    expect(PREMIUM_STICKERS.map((s) => s.label)).toEqual([
      "Go Red Team",
      "Go Blue Team",
      "Crimson Canary",
      "Blue Rangers",
      "Good game!",
    ]);
  });

  it("uses the prices from ECONOMICS.md", () => {
    expect(PLAN.price).toBe(12.99);
    expect(ADD_ONS.map((a) => a.price)).toEqual([1.99, 3.99]);
  });
});

describe("pricing page", () => {
  it("shows the plan, the add-ons and their prices", () => {
    render(<PricingPage />);
    expect(screen.getByText("$12.99")).toBeInTheDocument();
    expect(screen.getByText("$1.99")).toBeInTheDocument();
    expect(screen.getByText("$3.99")).toBeInTheDocument();
    expect(
      screen.getByText("Crimson Canaries profile frame"),
    ).toBeInTheDocument();
  });
});

describe("Comments", () => {
  it("posts a comment and keeps it for the same game", () => {
    const { unmount } = render(<Comments gameId="g1" />);
    expect(screen.getByText(/No comments yet/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your comment"), {
      target: { value: "What a swing!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(screen.getByTestId("comments")).toHaveTextContent("What a swing!");
    unmount();

    render(<Comments gameId="g1" />);
    expect(screen.getByTestId("comments")).toHaveTextContent("What a swing!");
  });

  it("keeps each game's comments apart", () => {
    const { unmount } = render(<Comments gameId="g1" />);
    fireEvent.change(screen.getByLabelText("Your comment"), {
      target: { value: "Only on game one" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));
    unmount();
    render(<Comments gameId="g2" />);
    expect(screen.getByText(/No comments yet/)).toBeInTheDocument();
  });

  it("does not post an empty comment", () => {
    render(<Comments gameId="g1" />);
    fireEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(screen.getByText(/No comments yet/)).toBeInTheDocument();
  });

  it("adds a free emoji to the comment", () => {
    render(<Comments gameId="g1" />);
    fireEvent.click(screen.getByRole("button", { name: "Add Fire" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Skull" }));
    expect(screen.getByLabelText("Your comment")).toHaveValue("🔥💀");
    fireEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(screen.getByTestId("comments")).toHaveTextContent("🔥💀");
  });

  it("shows the premium stickers locked", () => {
    render(<Comments gameId="g1" />);
    for (const sticker of PREMIUM_STICKERS) {
      expect(
        screen.getByRole("button", {
          name: `${sticker.label} (premium, locked)`,
        }),
      ).toBeDisabled();
    }
  });

  it("ignores saved data that is not a list of comments", () => {
    expect(parseComments("not json")).toEqual([]);
    expect(parseComments('{"a":1}')).toEqual([]);
    expect(parseComments('[{"id":"x"},{"id":"1","text":"hi","at":5}]')).toEqual(
      [{ id: "1", text: "hi", at: 5 }],
    );
  });
});
