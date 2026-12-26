const MODES = {
    focus: ["Focus", 1500, true],
    break: ["Break", 300, false],
    demo: ["Demo", 10, true],
};
let state = loadData(),
    view = "main",
    mode = "focus",
    left = 1500,
    timer = null,
    end = 0,
    oldest = false;
state.strictMode = false;
state.equippedTheme = "";
state.ownedItems = state.ownedItems.filter((i) => i !== "theme-gelap");
state.tasks = [];
if (state.namaPet === "Si Telur") state.namaPet = "Eggy";
state.soundMode = state.soundMode || (state.soundEnabled ? "on" : "off");
const $ = (S) => document.querySelector(s);
const esc = (t) =>
    String(t).replace(
        /[&<>"]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const clock = () =>
    `${String((left / 60) | 0).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
const date = (k) => (k ? `${k.slice(5, 7)}/${k.slice(8, 10)}/${k.slice(2, 4)}` : "");
const img = (src, cls = "", style = "") =>
    `<img src="assets/${src}.png" class="${cls}" style="${style}" alt="">`;
const at = (top, html, style = "") =>
    `<div class="abs" style="top:${top}px;${style}">${html}</div>`;
const head = (title, icon, act = "") =>
    `<h1>${title}</h1><button data-act="${act}" aria-label="${title}">${img(icon, "hero")}</button>`;
let toastId;
function toast(m) {
    const t = $("#toast");
    t.textContent = m;
    t.classList.add("show");
    clearTimeout(toastId);
    toastId = setTimeout(() => t.classList.remove("show"), 3000);
}
const callbacks = {
    setMessage: toast,
    onChange: (m) => {
        ensureTodayState(state);
        const b = checkAndUnlockBadges(state);
        saveData(state);
        render();
        toast(b.length ? `${m} New badge: ${b.join(", ")}!` : m);
    },
};
const row = (title, sub, text, label, act, coin = "task/Koin") =>
    `<div class="row"><h2>${title}</h2><p>${sub}</p><div class="box text">${esc(text)}</div><button class="box reward" data-act="${act}">${img(coin)}${label}</button></div>`;
const FIRE = [0, 7, 14, 28, 56, 11],
    STAGES = [0, 30, 90, 210];
const studied = () => state.history.filter((h) => h.mode !== "Break" && h.mode !== "Istirahat");
const daysAgo = (i) => {
    const d = new Date();
    d.setData(d.getDate() - i);
    return getLocalDataKey(d);
};

function chart() {
    const h = studied(),
        v = [...Array(11)].map((_, i) => h.filter((x) => x.tanggal === daysAgo(10 - i)).length);
    const max = Math.max(4, ...v),
        x = (i) => 110 + i * 63,
        y = (n) => 440 - (n / max) * 300;
    return `<svg width="820" height="500" viewBox="0 0 820 500" fill="currentColor" font-size="36" text-anchor="middle"><path d="M62 30V445H800" fill="none" stroke="currentColor" stroke-width="10"/>${[1, 2, 3, 4].map((i) => `<text x="30" y="${y((max * i) / 4) + 12}">${Math.round((max * i) / 4)}</text>`).join("")}<text x="30" y="490">0</text><polyline points="${v.map((n, i) => x(i) + "," + y(n))}" fill="none" stroke="currentColor" stroke-width="6"/>${v.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="14"/><text x="${x(i)}" y="490">${i + 1}</text>`).join("")}</svg>`;
}

const VIEWS = {
    main() {
        const x = state.xp,
            n = STAGES.filter((v) => x >= v).length - 1,
            min = STAGES[n],
            next = STAGES[n + 1];
        const pct = next ? ((x - min) / (next - min)) * 100 : 100,
            acc = SHOP_ITEMS.find((i) => i.id === state.equippedAccessory);
        const bad = n && (state.grumpy || state.mood < 50),
            pic = [
                [2, 2],
                [3, 4],
                [5, 6],
                [7, 8],
            ][n][bad ? 1 : 0];
        return (
            at(40, esc(state.namaPet.toUpperCase()), "font-size:128px") +
            at(140, img(`pet/${pic}${acc ? acc.code : "0"}, "", "width:840px;height:760px`)) +
            at(
                904,
                `<div style="display:flex;align-items:center;gap:24px;font-size:48px"><span>${x}</span><div style="width:590px;height:67px;border:4px solid #000;border-radius:40px;background:linear-gradient(90deg,#08b438 ${pct}%,#fff ${pct}%)"></div><span>${next || "MAX"}</span></div>`,
            ) +
            at(
                980,
                `<button data-act="mode" id="clock" title="Tap to change mode" style="font:128px Passion">${clock()}</button>`,
            ) +
            at(
                1140,
                `<div style="display:flex;gap:24px"><button data-act="stop" ${timer ? "" : "disabled style='opacity:.45'"} aria-label="Cancel">${img("main/Stop", "", "width:133px;height:284px")}</button><button data-act="start" aria-label="Start" ${timer ? "disabled style='opacity:.6'" : ""}>${img("main/Start", "", "width:341px;height:284px")}</button><button data-act="mute" aria-label="Sound" style="${state.soundEnabled ? "" : "opacity:.45"}">${img("main/Sound", "", "width:133px;height:284px")}</button></div>`,
            ) +
            at(
                875,
                ["xp", "coin"]
                    .filter((k) => boostLeft(state, k))
                    .map((k) => `2x ${k === "xp" ? "XP" : "COINS"}: ${boostLeft(state, k)} MIN`)
                    .join(" | "),
                "font-size:28px",
            ) +
            at(1110, mode === "focus" ? "" : MODES[mode][0].toUpperCase(), "font-size:30px")
        );
    },
    streak() {

    }
}