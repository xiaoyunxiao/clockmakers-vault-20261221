// The whole study in one SVG frame: clock, bookshelf, painting,
// padlocked cabinet, dial safe, desk, and the keypad door.
import { BOOKS } from "./data.js";

function hotspot(id, label, x, y, w, h, inner) {
  return `<g class="hotspot" data-hotspot="${id}" tabindex="0" role="button" aria-label="${label}">
    ${inner}
    <rect class="halo" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
    <g class="tag"><rect x="${x + w / 2 - 78}" y="${y - 30}" width="156" height="26" rx="13" fill="#17100a" stroke="#d9a441"/>
    <text x="${x + w / 2}" y="${y - 12}" text-anchor="middle" font-size="15" fill="#ffe9b8" font-family="Georgia,serif">${label}</text></g>
  </g>`;
}

function bookSpines() {
  let x = 222;
  return BOOKS.map((b) => {
    const w = 30;
    const s = `<g><rect x="${x}" y="${300 - b.height}" width="${w}" height="${b.height}" rx="3" fill="${b.color}" stroke="#120b05"/>
      <text x="${x + w / 2}" y="${330 - b.height}" text-anchor="middle" font-size="16">${b.symbol}</text>
      <text x="${x + w / 2}" y="288" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffe9b8">${b.number}</text></g>`;
    x += w + 5;
    return s;
  }).join("");
}

function shelfRow(y, colors) {
  let x = 222;
  return colors.map((c) => {
    const h = 78 + ((x * 7) % 26);
    const s = `<rect x="${x}" y="${y - h}" width="24" height="${h}" rx="3" fill="${c}" stroke="#120b05"/>`;
    x += 29;
    return s;
  }).join("");
}

export function roomSVG(state) {
  const clockHands = state.cranked
    ? `<line x1="108" y1="150" x2="108" y2="104" stroke="#2b1c0d" stroke-width="6" stroke-linecap="round"/>
       <line x1="108" y1="150" x2="146" y2="150" stroke="#2b1c0d" stroke-width="4" stroke-linecap="round"/>`
    : `<line x1="108" y1="150" x2="86" y2="178" stroke="#2b1c0d" stroke-width="6" stroke-linecap="round"/>
       <line x1="108" y1="150" x2="140" y2="168" stroke="#2b1c0d" stroke-width="4" stroke-linecap="round"/>`;
  const cabinetInner = state.cabinetOpen
    ? `<rect x="478" y="392" width="124" height="128" fill="#120b05"/>
       <rect x="478" y="392" width="52" height="128" fill="#5a3c1a" stroke="#2b1c0d" transform="skewY(4)"/>
       <text x="566" y="466" font-size="34" text-anchor="middle">${state.items.includes("crank") || state.cranked ? "" : "🗝️"}</text>
       <text x="540" y="382" font-size="15" fill="#7fd4c1" text-anchor="middle">cabinet open ✓</text>`
    : `<rect x="478" y="392" width="124" height="128" fill="#6e4a20" stroke="#2b1c0d" stroke-width="3"/>
       <line x1="540" y1="392" x2="540" y2="520" stroke="#2b1c0d" stroke-width="3"/>
       <rect x="512" y="438" width="56" height="46" rx="8" fill="#3a3a42" stroke="#d9a441" stroke-width="3"/>
       <path d="M522 438 v-14 a18 18 0 0 1 36 0 v14" fill="none" stroke="#c9c9d4" stroke-width="7"/>
       <text x="540" y="470" font-size="21" font-weight="bold" fill="#ffe9b8" text-anchor="middle">7·2·5?</text>`;
  const safeInner = state.safeOpen
    ? `<rect x="700" y="430" width="140" height="140" rx="12" fill="#101014" stroke="#8a652c" stroke-width="4"/>
       <rect x="700" y="430" width="46" height="140" rx="10" fill="#3c3c46" stroke="#8a652c"/>
       <text x="786" y="512" font-size="36" text-anchor="middle">${state.items.includes("ironKey") ? "" : "🔑"}</text>
       <text x="770" y="420" font-size="15" fill="#7fd4c1" text-anchor="middle">safe open ✓</text>`
    : `<rect x="700" y="430" width="140" height="140" rx="12" fill="#2e2e36" stroke="#8a652c" stroke-width="4"/>
       <circle cx="770" cy="492" r="42" fill="#1b1b21" stroke="#d9a441" stroke-width="4"/>
       <circle cx="770" cy="492" r="15" fill="#d9a441"/>
       ${[0,1,2,3,4,5,6,7,8,9].map((n) => {
         const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
         return `<text x="${770 + Math.cos(a) * 31}" y="${497 + Math.sin(a) * 31}" font-size="13" fill="#e8d9b8" text-anchor="middle">${n}</text>`;
       }).join("")}
       <text x="770" y="556" font-size="14" fill="#c9b48a" text-anchor="middle">🌙 🌊 ⭐</text>`;
  const doorCode = state.keypadDone ? "1843 ✓" : "▢▢▢▢";
  return `<svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid meet" role="img"
    aria-label="A moonlit clockmaker's study with a grandfather clock, bookshelf, painting, padlocked cabinet, safe and a keypad door">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4d3823"/><stop offset="1" stop-color="#33220f"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3d1e"/><stop offset="1" stop-color="#2e1d0c"/></linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffca6a" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffca6a" stop-opacity="0"/></radialGradient>
    <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd98a"/><stop offset=".6" stop-color="#ff9d6b"/><stop offset="1" stop-color="#7fb2d9"/></linearGradient>
  </defs>

  <rect width="1200" height="580" fill="url(#wall)"/>
  ${[0,1,2,3,4,5].map((i) => `<rect x="${i * 205 + 12}" y="26" width="180" height="500" fill="none" stroke="#2b1c0d" stroke-width="3" opacity=".55"/>`).join("")}
  <rect y="540" width="1200" height="42" fill="#241608"/>
  <polygon points="0,582 1200,582 1200,760 0,760" fill="url(#floor)"/>
  ${[0,1,2,3,4,5,6,7].map((i) => `<line x1="${i * 170 - 60}" y1="760" x2="${i * 150 + 60}" y2="582" stroke="#1d1206" stroke-width="3" opacity=".7"/>`).join("")}

  ${hotspot("window", "Window", 392, 58, 150, 212, `
    <rect x="402" y="68" width="130" height="192" rx="60" fill="#16283f" stroke="#2b1c0d" stroke-width="8"/>
    <circle cx="492" cy="116" r="24" fill="#f5ecd2"/><circle cx="482" cy="108" r="20" fill="#16283f" opacity=".35"/>
    ${[[428,96],[452,150],[512,190],[436,214],[500,238]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffe9b8" class="pulse"/>`).join("")}
    <line x1="467" y1="68" x2="467" y2="260" stroke="#2b1c0d" stroke-width="6"/>
    <path d="M402 68 q-26 96 0 192 l26 0 q-14-96 0-192 z" fill="#6e2430"/>
    <path d="M532 68 q26 96 0 192 l-26 0 q14-96 0-192 z" fill="#6e2430"/>`)}

  ${hotspot("clock", "Grandfather clock", 34, 52, 150, 520, `
    <rect x="46" y="64" width="124" height="496" rx="10" fill="#4a2f14" stroke="#1d1206" stroke-width="4"/>
    <path d="M46 96 a62 44 0 0 1 124 0 z" fill="#5d3c1a" stroke="#1d1206" stroke-width="3"/>
    <circle cx="108" cy="150" r="52" fill="#efe0ba" stroke="#d9a441" stroke-width="5"/>
    ${[12,3,6,9].map((n) => {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      return `<text x="${108 + Math.cos(a) * 38}" y="${156 + Math.sin(a) * 38}" font-size="16" font-weight="bold" fill="#2b1c0d" text-anchor="middle">${n}</text>`;
    }).join("")}
    ${clockHands}<circle cx="108" cy="150" r="6" fill="#2b1c0d"/>
    <text x="108" y="228" font-size="15" fill="#ffe9b8" text-anchor="middle" font-style="italic">${state.cranked ? "it strikes again!" : "stopped at 7:25"}</text>
    <rect x="66" y="244" width="84" height="216" fill="#1d1206" stroke="#d9a441" stroke-width="2"/>
    <g class="swing"><line x1="108" y1="252" x2="108" y2="396" stroke="#d9a441" stroke-width="4"/>
    <circle cx="108" cy="412" r="24" fill="#d9a441" stroke="#8a652c" stroke-width="3"/></g>
    <rect x="62" y="478" width="92" height="58" fill="${state.cranked ? "#120b05" : "#5d3c1a"}" stroke="#d9a441" stroke-width="2"/>
    <text x="108" y="514" font-size="24" text-anchor="middle">${state.cranked && !state.items.includes("torch") ? "🔦" : "⚙"}</text>`)}

  ${hotspot("books", "Bookshelf", 202, 108, 192, 420, `
    <rect x="212" y="118" width="172" height="404" fill="#3a2510" stroke="#1d1206" stroke-width="4"/>
    ${shelfRow(190, ["#5b3a5e","#24506b","#7a3226","#2e5b3a","#6b5a1e","#4b3566"])}
    <rect x="212" y="190" width="172" height="9" fill="#241608"/>
    ${bookSpines()}
    <rect x="212" y="300" width="172" height="9" fill="#241608"/>
    ${shelfRow(410, ["#7a3226","#2e5b3a","#24506b","#6b5a1e","#5b3a5e","#4b3566"])}
    <rect x="212" y="410" width="172" height="9" fill="#241608"/>
    <text x="298" y="462" font-size="15" fill="#c9b48a" text-anchor="middle" font-style="italic">five spines bear numbers</text>
    <rect x="240" y="478" width="116" height="30" rx="5" fill="#6e2430"/>
    <text x="298" y="499" font-size="14" fill="#ffe9b8" text-anchor="middle">ATLAS OF HOURS</text>`)}

  ${hotspot("painting", "Painting", 566, 66, 238, 196, `
    <rect x="576" y="76" width="218" height="176" fill="#101d33" stroke="#d9a441" stroke-width="9"/>
    <path d="M610 210 L660 140 L712 178 L762 108" fill="none" stroke="#7fd4c1" stroke-width="2" stroke-dasharray="5 5"/>
    ${[[610,210],[660,140],[712,178],[762,108],[640,104],[730,222],[600,150]].map(([x,y]) =>
      `<text x="${x}" y="${y}" font-size="19" fill="#ffe9b8" text-anchor="middle">✦</text>`).join("")}
    <circle cx="628" cy="222" r="13" fill="#f5ecd2"/>
    <g class="uv-digits"><rect x="600" y="196" width="170" height="52" rx="10" fill="#101d33" opacity=".82"/><text x="685" y="236" font-size="44" font-weight="bold" fill="#b18cff"
      text-anchor="middle" style="text-shadow:0 0 12px #b18cff">1 8 4 3</text></g>
    <text x="685" y="272" font-size="14" fill="#c9b48a" text-anchor="middle" font-style="italic">“The Year the River Froze”</text>`)}

  ${hotspot("cabinet", "Padlocked cabinet", 466, 368, 148, 168, `
    <rect x="466" y="368" width="148" height="168" rx="8" fill="#54381a" stroke="#1d1206" stroke-width="4"/>
    ${cabinetInner}`)}

  ${hotspot("safe", "Dial safe", 688, 404, 164, 182, safeInner)}

  ${hotspot("desk", "Desk", 250, 548, 330, 150, `
    <polygon points="262,560 568,560 596,606 234,606" fill="#6e4a20" stroke="#2b1c0d" stroke-width="3"/>
    <rect x="262" y="606" width="306" height="66" fill="#4a2f14" stroke="#2b1c0d" stroke-width="3"/>
    <rect x="356" y="618" width="118" height="42" fill="#5d3c1a" stroke="#d9a441" stroke-width="2"/>
    <circle cx="415" cy="639" r="7" fill="#d9a441"/>
    <rect x="300" y="532" width="74" height="26" fill="#efe0ba" transform="rotate(-5 337 545)"/>
    <rect x="452" y="536" width="64" height="22" fill="#e2cfa0" transform="rotate(4 484 547)"/>
    <text x="415" y="596" font-size="15" fill="#ffe9b8" text-anchor="middle">✉ drawer</text>`)}

  ${hotspot("lamp", "Oil lamp", 606, 452, 86, 132, `
    <circle cx="649" cy="500" r="86" fill="url(#lampGlow)" class="flicker"/>
    <path d="M649 462 q16 26 0 44 q-16-18 0-44" fill="#ffca6a" class="flicker"/>
    <rect x="632" y="506" width="34" height="40" rx="8" fill="#8a652c"/>
    <rect x="622" y="546" width="54" height="12" rx="5" fill="#5d3c1a"/>`)}

  ${hotspot("plant", "Fern", 852, 470, 96, 150, `
    ${[-38,-18,0,20,40].map((dx) => `<path d="M900 548 q${dx} -64 ${dx * 1.7} -86" fill="none" stroke="#3f7d4e" stroke-width="7" stroke-linecap="round"/>`).join("")}
    <path d="M864 548 h72 l-10 62 h-52 z" fill="#8a4a2c" stroke="#2b1c0d" stroke-width="3"/>
    <text x="900" y="592" font-size="17" text-anchor="middle">${state.gearsFound.includes("plant") ? "" : "⚙"}</text>`)}

  ${hotspot("rug", "Rug", 620, 636, 300, 92, `
    <polygon points="648,646 892,646 934,724 606,724" fill="#6e2430" stroke="#d9a441" stroke-width="3"/>
    <polygon points="682,660 858,660 886,712 654,712" fill="none" stroke="#d9a441" stroke-width="2"/>
    <text x="770" y="694" font-size="20" text-anchor="middle" fill="#ffe9b8">${state.gearsFound.includes("rug") ? "✦ ✦ ✦" : "✦ ⚙ ✦"}</text>`)}

  <g class="dawn"><rect x="972" y="96" width="168" height="486" fill="url(#dawnSky)"/>
    <circle cx="1056" cy="470" r="42" fill="#fff3c4"/>
    <polygon points="972,582 1020,500 1072,548 1112,506 1140,582" fill="#4a3a55"/></g>
  ${hotspot("door", "Vault door", 958, 82, 196, 512, `
    <rect x="958" y="82" width="196" height="512" fill="#241608"/>
    <g class="door-leaf">
      <rect x="972" y="96" width="168" height="486" rx="8" fill="#3d2c17" stroke="#d9a441" stroke-width="4"/>
      ${[150,300,450].map((y) => `<rect x="992" y="${y}" width="128" height="110" fill="none" stroke="#241608" stroke-width="5"/>`).join("")}
      <circle cx="1112" cy="368" r="15" fill="#d9a441" stroke="#8a652c" stroke-width="3"/>
      <text x="1056" y="140" font-size="17" fill="#ffe9b8" text-anchor="middle" letter-spacing="3">EXIT</text>
    </g>
    <rect x="884" y="250" width="66" height="104" rx="9" fill="#18211f" stroke="#3f6b62" stroke-width="3"/>
    <text x="917" y="282" font-size="14" fill="#8ff5d2" text-anchor="middle" font-family="monospace">${doorCode}</text>
    ${[0,1,2].map((r) => [0,1,2].map((c) =>
      `<circle cx="${900 + c * 17}" cy="${302 + r * 17}" r="5.5" fill="#2e4a44" stroke="#7fd4c1"/>`).join("")).join("")}
    <text x="917" y="372" font-size="13" fill="#c9b48a" text-anchor="middle">keypad</text>`)}

  ${Array.from({ length: 26 }, (_, i) =>
    `<circle class="dust" cx="${(i * 173) % 1180 + 10}" cy="${120 + (i * 97) % 520}" r="${1.4 + (i % 3) * 0.7}"
      fill="#ffe9b8" opacity="${0.16 + (i % 4) * 0.08}" style="animation-delay:${(i % 7) * 1.3}s"/>`).join("")}
  <rect width="1200" height="760" fill="none" stroke="#0d0805" stroke-width="26" opacity=".55"/>
  </svg>`;
}
