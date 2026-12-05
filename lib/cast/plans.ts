// The Color Wars Cast plan, its add-ons and the comment emojis. This is a
// proposal shown on the pricing page (see ECONOMICS.md): the app takes no
// payments, so premium items are previews only.

/** The subscription. The price comes from ECONOMICS.md, section 3. */
export const PLAN = {
  name: "Cast Pass",
  price: 12.99,
  period: "month",
  perks: [
    "The live AI commentator on every replay, out loud and in captions",
    "All 45 bundled games",
    "The comment section on every match",
    "5 free emojis in the comments",
  ],
};

/** Extras a subscriber can pay for, like Discord Nitro. */
export const ADD_ONS = [
  {
    id: "frame-crimson-canaries",
    name: "Crimson Canaries profile frame",
    description:
      "Show support for your team color with a profile picture frame.",
    price: 1.99,
    unit: "frame",
  },
  {
    id: "premium-emoji-pack",
    name: "Premium sticker pack",
    description: "10 premium emojis and stickers for the comment section.",
    price: 3.99,
    unit: "pack of 10",
  },
];

/** Free emojis, for everyone. */
export const DEFAULT_EMOJIS = [
  { id: "fire", label: "Fire", symbol: "🔥" },
  { id: "clap", label: "Clapping", symbol: "👏" },
  { id: "laugh", label: "Laugh", symbol: "😂" },
  { id: "thumbs-down", label: "Thumbs down", symbol: "👎" },
  { id: "skull", label: "Skull", symbol: "💀" },
];

/** Premium stickers: shown locked, since nothing can be bought yet. */
export const PREMIUM_STICKERS = [
  { id: "go-red", label: "Go Red Team", tone: "red" },
  { id: "go-blue", label: "Go Blue Team", tone: "blue" },
  { id: "crimson-canary", label: "Crimson Canary", tone: "red" },
  { id: "blue-rangers", label: "Blue Rangers", tone: "blue" },
  { id: "good-game", label: "Good game!", tone: "neutral" },
] as const;

export const usd = (n: number) => `$${n.toFixed(2)}`;
