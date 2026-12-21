// Static puzzle data for The Clockmaker's Vault.
// Every code below is discoverable from a clue inside the room itself.

export const CODES = {
  cabinet: "725",   // the grandfather clock stopped at 7:25
  safe: "492",      // moon 4 · wave 9 · star 2, from the book spines
  door: "1843",     // the year glowing under UV light on the painting
};

export const ITEMS = {
  note:    { icon: "📜", name: "Torn note" },
  crank:   { icon: "🗝️", name: "Crank handle" },
  torch:   { icon: "🔦", name: "UV torch" },
  ironKey: { icon: "🔑", name: "Iron key" },
};

export const BOOKS = [
  { title: "Tides",    symbol: "🌊", number: 9, color: "#24506b", height: 132 },
  { title: "Moons",    symbol: "🌙", number: 4, color: "#4b3566", height: 148 },
  { title: "Embers",   symbol: "🔥", number: 7, color: "#7a3226", height: 124 },
  { title: "Stars",    symbol: "⭐", number: 2, color: "#6b5a1e", height: 142 },
  { title: "Gardens",  symbol: "🌿", number: 5, color: "#2e5b3a", height: 128 },
];

export const HINTS = [
  "Read everything. The desk drawer is unlocked — start there.",
  "“The hour I stopped trusting time” — look at the grandfather clock's hands.",
  "The cabinet padlock takes three digits. A stopped clock shows them.",
  "Something in the cabinet fits the clock. Wind it and listen.",
  "The clock's secret drawer holds a light that reveals what eyes miss.",
  "Shine the UV torch on the painting above the fireplace.",
  "A note names three symbols. Their numbers live on the book spines.",
  "Turn the safe dial: moon, then wave, then star.",
  "The door wants the glowing year first — then the iron key from the safe.",
];

export const OBJECTIVES = {
  start:   "Search the study. The door needs a code and a key.",
  note:    "A note mentions “the hour I stopped trusting time”. Find that hour.",
  cabinet: "Cabinet open. Something here belongs to the clock.",
  cranked: "The clock struck! Its secret drawer is open — take what glows.",
  torch:   "Shine the UV torch on the painting. And crack the safe: moon · wave · star.",
  safe:    "Iron key in hand. Now the door keypad — what year glows on the painting?",
  keypad:  "Keypad accepted. Turn the iron key in the door.",
  escaped: "Dawn breaks over the rooftops. You are free!",
};

export const FLAVOR = {
  window: "A full moon over sleeping rooftops. Too high to climb, too cold to try.",
  lamp: "The oil lamp sputters, painting the room in amber. Shadows keep their secrets.",
  plant: "A very smug fern. Something glints in the soil…",
  rug: "A worn rug, threadbare in a suspiciously rectangular patch.",
  fireplace: "Cold ashes and a poker. The mantel clock above it has no hands at all.",
};
