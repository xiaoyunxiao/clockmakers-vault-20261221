# clockmakers-vault-20261221

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/xiaoyunxiao/clockmakers-vault-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/xiaoyunxiao/clockmakers-vault-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Vault** — a complete point-and-click escape room in one
moonlit frame. You wake locked in a clockmaker's study with three locks
between you and dawn: a cabinet padlock whose code is the hour the
grandfather clock stopped, a rotary-dial safe that remembers the moon, the
wave and the star (their numbers hide on book spines), and a door keypad
whose year only glows under a UV torch — plus an iron key, a crank handle,
three hidden gears, a notebook that records every clue, progressive hints,
a timer, a score, and generated WebAudio sound. Mouse and keyboard
(Esc / H / 0–9), no network, no assets: the room is hand-drawn SVG.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## How the escape works

1. Read the torn note in the desk drawer.
2. The clock stopped at 7:25 → cabinet padlock `725` → crank handle.
3. Wind the clock → it strikes, secret drawer opens → UV torch.
4. Torch on the painting → glowing year `1843`.
5. Book spines 🌙4 🌊9 ⭐2 → safe dial `492` → iron key.
6. Door keypad `1843`, then turn the iron key → dawn.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
