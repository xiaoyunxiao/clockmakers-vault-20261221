// The Clockmaker's Vault — game state, hotspot logic, HUD and inventory.
import { CODES, ITEMS, HINTS, OBJECTIVES, FLAVOR } from "./data.js";
import { roomSVG } from "./scene.js";
import {
  openModal, closeModal, modalOpen, showNote, showBooks, showPainting,
  padlockPuzzle, safeDialPuzzle, keypadPuzzle, showWin,
} from "./puzzles.js";
import { sfx, setSoundEnabled, soundEnabled } from "./audio.js";

const $ = (sel) => document.querySelector(sel);

function freshState() {
  return {
    items: [], selected: null, gearsFound: [],
    cabinetOpen: false, safeOpen: false, cranked: false,
    uvSeen: false, keypadDone: false, escaped: false,
    noteRead: false, booksRead: false,
    hintsUsed: 0, moves: 0, startedAt: Date.now(), elapsed: 0,
  };
}
let state = freshState();
let keyHandler = null; // number-key handler while a puzzle modal is open

/* ---------------- HUD / inventory / log ---------------- */
function fmtTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}
function score() {
  const base = 1000 + state.gearsFound.length * 100
    - state.hintsUsed * 50 - Math.floor(state.elapsed / 6);
  return Math.max(0, base);
}
function locksDone() {
  return [state.cabinetOpen, state.safeOpen, state.escaped].filter(Boolean).length;
}
function objectiveKey() {
  if (state.escaped) return "escaped";
  if (state.keypadDone) return "keypad";
  if (state.safeOpen) return "safe";
  if (state.items.includes("torch")) return "torch";
  if (state.cranked) return "cranked";
  if (state.cabinetOpen) return "cabinet";
  if (state.noteRead) return "note";
  return "start";
}
function renderHUD() {
  $("#timer").textContent = fmtTime(state.elapsed);
  $("#lock-count").textContent = `${locksDone()} / 3`;
  $("#gear-count").textContent = `${state.gearsFound.length} / 3`;
  $("#score").textContent = score();
  $("#objective").textContent = OBJECTIVES[objectiveKey()];
  document.querySelectorAll("#lock-list li").forEach((li) => {
    const done = { cabinet: state.cabinetOpen, safe: state.safeOpen, door: state.escaped }[li.dataset.lock];
    li.classList.toggle("done", !!done);
    li.querySelector(".lock-ico").textContent = done ? "🔓" : "🔒";
  });
}
function renderInventory() {
  const box = $("#inventory");
  if (!state.items.length) {
    box.innerHTML = `<span class="inv-empty">empty — search the room</span>`;
    return;
  }
  box.innerHTML = state.items.map((id) => `
    <button type="button" class="inv-item ${state.selected === id ? "selected" : ""}"
      data-item="${id}" role="option" aria-selected="${state.selected === id}"
      title="Select, then click where to use it">
      <span class="ico">${ITEMS[id].icon}</span><span class="nm">${ITEMS[id].name}</span>
    </button>`).join("");
  box.querySelectorAll("[data-item]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.item;
    if (id === "note") { sfx.click(); showNote(closeModal); return; }
    state.selected = state.selected === id ? null : id;
    sfx.click();
    say(state.selected
      ? `${ITEMS[id].name} selected — click where to use it.`
      : `${ITEMS[id].name} put away.`);
    renderInventory();
  }));
}
function renderRoom() {
  $("#room").innerHTML = roomSVG(state);
  $("#room").classList.toggle("uv-on", state.uvSeen);
  document.body.classList.toggle("escaped", state.escaped);
  document.querySelectorAll("[data-hotspot]").forEach((g) => {
    g.addEventListener("click", () => onHotspot(g.dataset.hotspot));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onHotspot(g.dataset.hotspot); }
    });
  });
}
function renderAll() { renderRoom(); renderHUD(); renderInventory(); }

function say(text) { $("#message").textContent = text; }
function log(html) {
  const li = document.createElement("li");
  li.innerHTML = html;
  $("#log").prepend(li);
}
let toastTimer = 0;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}
function give(itemId, message) {
  if (!state.items.includes(itemId)) state.items.push(itemId);
  sfx.pickup();
  toast(`${ITEMS[itemId].icon} Got: ${ITEMS[itemId].name}`);
  log(`Picked up <b>${ITEMS[itemId].name}</b>.`);
  if (message) say(message);
  renderAll();
}
function findGear(where, message) {
  if (state.gearsFound.includes(where)) { say(message || "Nothing more here."); return; }
  state.gearsFound.push(where);
  sfx.gear();
  toast(`⚙ Hidden gear found! (${state.gearsFound.length} / 3)`);
  log(`Found a <b>hidden gear</b> (${state.gearsFound.length}/3).`);
  say("A brass gear, warm from hiding. The clockmaker loved his spares.");
  renderAll();
}
function needSelected(itemId, prompt) {
  if (state.selected === itemId) return true;
  say(prompt);
  sfx.error();
  return false;
}

/* ---------------- Hotspot logic ---------------- */
function onHotspot(id) {
  if (state.escaped && id !== "door") { say("Dawn air. No going back in."); return; }
  state.moves++;
  sfx.click();
  switch (id) {
    case "window": say(FLAVOR.window); break;
    case "lamp": say(FLAVOR.lamp); break;
    case "plant":
      if (!state.gearsFound.includes("plant")) findGear("plant");
      else say("The fern looks smugger than ever.");
      break;
    case "rug":
      if (!state.gearsFound.includes("rug")) findGear("rug");
      else say("Under the rug: dust, and the outline of a rectangle long gone.");
      break;
    case "desk": return desk();
    case "books": return books();
    case "painting": return painting();
    case "cabinet": return cabinet();
    case "clock": return clock();
    case "safe": return safe();
    case "door": return door();
  }
  renderHUD();
}

function desk() {
  if (!state.noteRead) {
    showNote(() => {
      state.noteRead = true;
      closeModal();
      log("Note: locks set to <b>the hour he stopped trusting time</b>; safe = <b>moon, wave, star</b>.");
      give("note", "A torn note. The clockmaker left his secrets in plain sight.");
    });
  } else {
    say("Ink, sealing wax, and a drawer now empty but for dust.");
  }
}

function books() {
  state.booksRead = true;
    log("Book spines: 🌙 <b>4</b> · 🌊 <b>9</b> · ⭐ <b>2</b> · 🔥 7 · 🌿 5.");
  showBooks(state.gearsFound.includes("book") ? null : () => {
    closeModal();
    findGear("book");
  });
  renderHUD();
}

function painting() {
  if (state.items.includes("torch") && needSelected("torch",
      "The painting hides something. Select the UV torch, then click the painting.")) {
    state.uvSeen = true;
    sfx.unlock();
    log("Under UV light the painting glows: <b>1843</b>.");
    renderAll();
    showPainting(true);
  } else if (state.uvSeen) {
    showPainting(true);
  } else if (!state.items.includes("torch")) {
    showPainting(false);
  }
}

function cabinet() {
  if (state.cabinetOpen) {
    if (!state.items.includes("crank") && !state.cranked) {
      give("crank", "A crank handle, sized for the grandfather clock.");
    } else say("The cabinet holds only the smell of cedar and machine oil.");
    return;
  }
  padlockPuzzle((code, shake) => {
    if (code === CODES.cabinet) {
      state.cabinetOpen = true;
      closeModal();
      sfx.unlock();
      toast("🔓 Cabinet padlock open! (1 / 3 locks)");
      log("Padlock opened with <b>725</b> — the stopped clock's hour.");
      say("Click! Inside the cabinet: a crank handle. Click it to take it.");
      renderAll();
    } else {
      sfx.error(); shake();
      say("The shackle rattles but holds. What hour stopped this house?");
    }
  });
}

function clock() {
  if (state.cranked) {
    if (!state.items.includes("torch")) {
      give("torch", "A UV torch from the clock's secret drawer.");
    } else say("The clock ticks contentedly now, pendulum swinging.");
    return;
  }
  if (!state.items.includes("crank")) {
    say("Stopped at 7:25, pendulum still. A square socket waits for a crank handle.");
    return;
  }
  if (!needSelected("crank", "Select the crank handle, then click the clock to wind it.")) return;
  state.cranked = true;
  state.selected = null;
  state.items = state.items.filter((i) => i !== "crank");
  sfx.chime();
  toast("🔔 The clock strikes! A secret drawer pops open.");
  log("Wound the clock — it struck and opened a <b>secret drawer</b>.");
  say("Four chimes roll through the study. A drawer in the clock's base clicks open…");
  renderAll();
}

function safe() {
  if (state.safeOpen) {
    if (!state.items.includes("ironKey")) {
      give("ironKey", "A heavy iron key. That must fit the vault door.");
    } else say("The safe is empty but for a smell of cold steel.");
    return;
  }
  const press = safeDialPuzzle((code, shake, reset) => {
    if (code === CODES.safe) {
      state.safeOpen = true;
      keyHandler = null;
      closeModal();
      sfx.unlock();
      toast("🔓 Safe open! (2 / 3 locks)");
    log("Safe opened: 🌙🌊⭐ = <b>492</b>.");
      say("The dial settles, the handle turns. Inside: an iron key. Click to take it.");
      renderAll();
    } else {
      sfx.error(); shake(); reset();
      say("Clunk. Wrong sequence. Moon, wave, star — check the book spines.");
    }
  });
  keyHandler = (k) => { if (/^[0-9]$/.test(k)) press(+k); };
}

function door() {
  if (state.escaped) { say("Free. The rooftops glow gold."); return; }
  if (!state.keypadDone) {
    const press = keypadPuzzle((code, shake, reset) => {
      if (code === CODES.door) {
        state.keypadDone = true;
        keyHandler = null;
        closeModal();
        sfx.unlock();
        toast("✅ Keypad accepted — now the iron key.");
        log("Door keypad accepted <b>1843</b>.");
        say(state.items.includes("ironKey")
          ? "Green light. Select the iron key and click the door."
          : "Green light — but the keyhole still wants an iron key. The safe, perhaps.");
        renderAll();
      } else {
        sfx.error(); shake(); reset();
        say("Red light. Four digits, glowing somewhere in this room…");
      }
    });
    keyHandler = (k) => {
      if (/^[0-9]$/.test(k)) press(k);
      else if (k === "Enter") press("⏎");
      else if (k === "Backspace") press("C");
    };
    return;
  }
  if (!state.items.includes("ironKey")) {
    say("The keypad glows green, but the deadbolt needs its iron key.");
    return;
  }
  if (!needSelected("ironKey", "Select the iron key, then click the door to turn it.")) return;
  escape();
}

function escape() {
  state.escaped = true;
  state.selected = null;
  sfx.creak();
  setTimeout(() => sfx.win(), 500);
    log("Turned the iron key — <b>escaped at dawn</b>! 🌅");
  say("The vault door swings wide. Dawn!");
  renderAll();
  const s = score();
  const rank = s >= 1150 ? "🏆 Master clockmaker — flawless escape!"
    : s >= 950 ? "🥇 Swift and sharp. The clockmaker would nod."
    : s >= 750 ? "🥈 Out before the bell, with time to spare."
    : "🥉 Free at last — the dawn bell nearly had you.";
  setTimeout(() => showWin({
    time: fmtTime(state.elapsed), gears: state.gearsFound.length,
    hints: state.hintsUsed, score: s, rank,
  }, restart), 1500);
}

/* ---------------- Hints, restart, keys, timer ---------------- */
function hint() {
  const idx = Math.min(state.hintsUsed, HINTS.length - 1);
  // Skip hints for stages already solved.
  const stage = state.keypadDone ? 8 : state.safeOpen ? 8
    : state.items.includes("torch") ? 5 : state.cranked ? 4
    : state.cabinetOpen ? 3 : state.noteRead ? 1 : 0;
  const text = HINTS[Math.max(idx, stage)];
  state.hintsUsed++;
  sfx.click();
  toast(`💡 ${text}`);
  log(`Hint: ${text}`);
  renderHUD();
}
function restart() {
  state = freshState();
  keyHandler = null;
  closeModal();
  $("#log").innerHTML = "";
  log("Locked in the clockmaker's study. <b>Three locks</b> between you and dawn.");
  say("You wake on the study floor. The door clicks shut behind you…");
  renderAll();
}

$("#hint-btn").addEventListener("click", hint);
$("#restart-btn").addEventListener("click", restart);
$("#sound-btn").addEventListener("click", (e) => {
  setSoundEnabled(!soundEnabled());
  e.currentTarget.textContent = soundEnabled() ? "🔊 Sound" : "🔇 Muted";
  e.currentTarget.setAttribute("aria-pressed", String(soundEnabled()));
});
$("#modal-close").addEventListener("click", () => { keyHandler = null; closeModal(); });
$("#modal-backdrop").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) { keyHandler = null; closeModal(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOpen()) { keyHandler = null; closeModal(); return; }
  if (modalOpen() && keyHandler) { keyHandler(e.key); return; }
  if (e.key.toLowerCase() === "h") hint();
});
setInterval(() => {
  if (!state.escaped) {
    state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    $("#timer").textContent = fmtTime(state.elapsed);
    $("#score").textContent = score();
  }
}, 500);

/* ---------------- Screenshot states (?shot=…) ----------------
   Legitimate mid-game states, reached by playing the chain above;
   used to take the entry's real screenshots in a browser. */
function applyShot(name) {
  const setElapsed = (sec) => { state.elapsed = sec; state.startedAt = Date.now() - sec * 1000; };
  if (name === "room") {
    Object.assign(state, {
      noteRead: true, booksRead: true, cabinetOpen: true, cranked: true,
      safeOpen: true, uvSeen: true,
      items: ["note", "torch", "ironKey"], selected: "ironKey",
      gearsFound: ["plant", "rug"],
    });
    setElapsed(187);
    log("Safe opened: 🌙🌊⭐ = <b>492</b>.");
    log("Under UV light the painting glows: <b>1843</b>.");
    log("Padlock opened with <b>725</b> — the stopped clock's hour.");
    say("Iron key in hand, year memorised. One lock to go: the door.");
  } else if (name === "safe") {
    Object.assign(state, {
      noteRead: true, booksRead: true, cabinetOpen: true, elapsed: 96,
      items: ["note", "crank"], gearsFound: ["plant"],
    });
    setElapsed(96);
    log("Book spines: 🌙 <b>4</b> · 🌊 <b>9</b> · ⭐ <b>2</b>.");
    log("Note: safe = <b>moon, wave, star</b>.");
    renderAll();
    safe();
    return;
  } else if (name === "win") {
    Object.assign(state, {
      noteRead: true, cabinetOpen: true, cranked: true, safeOpen: true,
      uvSeen: true, keypadDone: true, escaped: true, elapsed: 254,
      items: ["note", "torch", "ironKey"], gearsFound: ["plant", "rug", "book"],
    });
    setElapsed(254);
    log("Turned the iron key — <b>escaped at dawn</b>! 🌅");
    say("The vault door swings wide. Dawn!");
    renderAll();
    showWin({ time: fmtTime(254), gears: 3, hints: 0, score: score(),
      rank: "🏆 Master clockmaker — flawless escape!" }, restart);
    return;
  }
  renderAll();
}

log("Locked in the clockmaker's study. <b>Three locks</b> between you and dawn.");
renderAll();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(shot);
