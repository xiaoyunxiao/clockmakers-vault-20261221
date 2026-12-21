// Modal puzzle widgets: padlock wheels, rotary safe dial, door keypad,
// plus the readable clue panels (note, book spines, painting).
import { BOOKS } from "./data.js";
import { sfx } from "./audio.js";

const $ = (sel, root = document) => root.querySelector(sel);

export function openModal(title, bodyHTML) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = bodyHTML;
  $("#modal-backdrop").hidden = false;
  $("#modal-close").focus();
}
export function closeModal() { $("#modal-backdrop").hidden = true; }
export function modalOpen() { return !$("#modal-backdrop").hidden; }

function shakeModal() {
  const m = $("#modal");
  m.classList.remove("shake");
  void m.offsetWidth;
  m.classList.add("shake");
}

export function showNote(onTake) {
  openModal("A torn note", `
    <div class="note">
      <p>“I set every lock to the hour I stopped trusting time.
      The safe remembers the <b>moon</b>, the <b>wave</b>, the <b>star</b> —
      in that order. And the year the river froze still glows,
      for eyes that bring their own light.”</p>
      <p class="sig">— E. Vane, clockmaker</p>
    </div>
    <button class="big-btn" id="take-note" type="button">Take the note</button>`);
  $("#take-note").addEventListener("click", onTake);
}

export function showBooks(onGear) {
  const spines = BOOKS.map((b) => `
    <div class="book" style="background:${b.color};height:${b.height + 40}px">
      <span class="sym">${b.symbol}</span><span>${b.title}</span><span class="no">${b.number}</span>
    </div>`).join("");
  openModal("The numbered shelf", `
    <p class="sub">Five volumes stand apart, each spine stamped with a symbol and a number.
    One of them — <i>Embers</i> — is hollow.</p>
    <div class="books">${spines}</div>
    <p class="sub">🌙 Moon <b>4</b> · 🌊 Wave <b>9</b> · ⭐ Star <b>2</b> · 🔥 Embers <b>7</b> · 🌿 Gardens <b>5</b></p>
    <button class="big-btn" id="books-ok" type="button">Note it down</button>
    ${onGear ? `<button class="ghost-btn" id="books-gear" type="button">Open the hollow book</button>` : ""}`);
  $("#books-ok").addEventListener("click", closeModal);
  if (onGear) $("#books-gear").addEventListener("click", onGear);
}

export function showPainting(uvOn) {
  openModal("“The Year the River Froze”", uvOn ? `
    <p class="sub">Under the UV torch, four digits blaze across the canvas:</p>
    <p style="font-size:64px;margin:6px 0 16px;color:#b18cff;font-weight:bold;letter-spacing:14px">1843</p>
    <p class="sub">The year the river froze. A door code, surely.</p>
    <button class="big-btn" id="paint-ok" type="button">Memorise 1843</button>` : `
    <p class="sub">A constellation chart in oils. Someone has scrubbed at the corner —
    as if a date was painted over. In ordinary light, nothing shows.</p>
    <p style="font-size:44px;margin:8px 0">✦ 🌙 ✦</p>
    <button class="big-btn" id="paint-ok" type="button">Step back</button>`);
  $("#paint-ok").addEventListener("click", closeModal);
}

export function padlockPuzzle(onSolve) {
  const digits = [0, 0, 0];
  openModal("Cabinet padlock", `
    <div class="shackle">🔒</div>
    <p class="sub">Three brass wheels. “The hour I stopped trusting time…”</p>
    <div class="wheels">${digits.map((d, i) => `
      <div class="wheel">
        <button type="button" data-up="${i}" aria-label="Wheel ${i + 1} up">▲</button>
        <div class="digit" id="wheel-${i}">${d}</div>
        <button type="button" data-down="${i}" aria-label="Wheel ${i + 1} down">▼</button>
      </div>`).join("")}
    </div>
    <button class="big-btn" id="pad-try" type="button">Pull the shackle</button>`);
  const render = () => digits.forEach((d, i) => { $(`#wheel-${i}`).textContent = d; });
  document.querySelectorAll("[data-up]").forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.up; digits[i] = (digits[i] + 1) % 10; sfx.dial(); render();
  }));
  document.querySelectorAll("[data-down]").forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.down; digits[i] = (digits[i] + 9) % 10; sfx.dial(); render();
  }));
  $("#pad-try").addEventListener("click", () => onSolve(digits.join(""), shakeModal));
  return digits;
}

export function safeDialPuzzle(onSolve) {
  const entered = [];
  let rotation = 0;
  const nums = Array.from({ length: 10 }, (_, n) => {
    const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
    return `<span class="num" style="transform:translate(${Math.cos(a) * 88 - 8}px,${Math.sin(a) * 88 - 12}px)">${n}</span>`;
  }).join("");
  openModal("The dial safe", `
    <p class="sub">“The safe remembers the moon, the wave, the star — in that order.”
    Click a number on the dial, or press keys 0–9.</p>
    <div class="dial-wrap">
      <div class="dial-pointer">▼</div>
      <div id="dial" role="button" aria-label="Safe dial. Click a number.">${nums}<div class="hub">⚙</div></div>
      <div class="seq" id="safe-seq"><span></span><span></span><span></span></div>
      <div>
        <button class="big-btn" id="safe-try" type="button">Turn the handle</button>
        <button class="ghost-btn" id="safe-clear" type="button">Clear</button>
      </div>
    </div>`);
  const renderSeq = () => {
    document.querySelectorAll("#safe-seq span").forEach((s, i) => {
      s.textContent = entered[i] ?? "";
      s.classList.toggle("filled", entered[i] !== undefined);
    });
  };
  const press = (n) => {
    if (entered.length >= 3) return;
    entered.push(String(n));
    rotation = -n * 36;
    $("#dial").style.transform = `rotate(${rotation}deg)`;
    sfx.dial();
    renderSeq();
  };
  $("#dial").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    press(Math.round(angle / (Math.PI * 2) * 10) % 10);
  });
  $("#safe-clear").addEventListener("click", () => { entered.length = 0; renderSeq(); sfx.click(); });
  $("#safe-try").addEventListener("click", () => onSolve(entered.join(""), shakeModal, () => {
    entered.length = 0; renderSeq();
  }));
  return press;
}

export function keypadPuzzle(onSolve) {
  let entered = "";
  openModal("Door keypad", `
    <p class="sub">Four digits. “The year the river froze still glows…”</p>
    <div class="keypad-display" id="kp-display">····</div>
    <div class="keypad">
      ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join("")}
      <button type="button" data-key="C">C</button>
      <button type="button" data-key="0">0</button>
      <button type="button" data-key="⏎" aria-label="Enter">⏎</button>
    </div>`);
  const render = () => {
    $("#kp-display").textContent = (entered + "····").slice(0, 4).split("").join(" ");
  };
  const press = (k) => {
    if (k === "C") entered = "";
    else if (k === "⏎") { onSolve(entered, shakeModal, () => { entered = ""; render(); }); return; }
    else if (entered.length < 4) entered += k;
    sfx.keypad();
    render();
  };
  document.querySelectorAll("[data-key]").forEach((b) =>
    b.addEventListener("click", () => press(b.dataset.key)));
  render();
  return press;
}

export function showWin(stats, onRestart) {
  openModal("🌅 You escaped!", `
    <p class="sub">The iron key turns, the vault door swings wide, and dawn
    pours over the rooftops. Behind you, the grandfather clock strikes
    the hour — trusting time again.</p>
    <div class="win-stats">
      <div class="stat"><span>Time</span><strong>${stats.time}</strong></div>
      <div class="stat"><span>Gears</span><strong>${stats.gears} / 3</strong></div>
      <div class="stat"><span>Hints</span><strong>${stats.hints}</strong></div>
      <div class="stat"><span>Score</span><strong>${stats.score}</strong></div>
    </div>
    <p class="sub">${stats.rank}</p>
    <button class="big-btn" id="win-again" type="button">Play again</button>`);
  $("#win-again").addEventListener("click", onRestart);
}
