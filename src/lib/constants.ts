export const CHAT_PERSONALITIES = [
  { id: "toxic", label: "Toxic", emoji: "😤" },
  { id: "helpful", label: "Helpful", emoji: "🤓" },
  { id: "meme", label: "Meme Lord", emoji: "🤪" },
  { id: "backseat", label: "Backseat Gamer", emoji: "🎮" },
  { id: "hype", label: "Hype Man", emoji: "🔥" },
  { id: "lurker", label: "Lurker", emoji: "👀" },
  { id: "spammer", label: "Spammer", emoji: "💬" },
  { id: "analyst", label: "Analyst", emoji: "📊" },
] as const;

export const DEFAULT_FREQUENCY = 5; // seconds between messages
export const MIN_FREQUENCY = 1;
export const MAX_FREQUENCY = 30;

export const KEYBOARD_SHORTCUTS = {
  CAPTURE_SCREEN: "ctrl+k",
  TOGGLE_GENERATION: "Space",
  TOGGLE_SETTINGS: "ctrl+/",
  CLEAR_CHAT: "ctrl+shift+l",
} as const;
