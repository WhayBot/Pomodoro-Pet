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
const $ = (s) => document.querySelector(s);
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
const FIRE = [0, 7, 14, 28, 56, 112],
    STAGES = [0, 30, 90, 210];
const studied = () => state.history.filter((h) => h.mode !== "Break" && h.mode !== "Istirahat");
const daysAgo = (i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return getLocalDateKey(d);
};

function chart() {
    const h = studied(),
        v = [...Array(11)].map((_, i) => h.filter((x) => x.tanggal === daysAgo(10 - i)).length);
    const max = Math.max(4, ...v),
        x = (i) => 110 + i * 63,
        y = (n) => 440 - (n / max) * 380;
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
            at(130, img(`pet/${pic}${acc ? acc.code : "0"}`, "", "width:840px;height:715px")) +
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
            (activeBoost(state)
                ? at(
                    850,
                    `${activeBoost(state).nama.toUpperCase()} · ${activeBoost(state).menit} MIN`,
                    "font-size:28px;line-height:44px;padding:0 24px;border-radius:24px;background:#000;color:#fff",
                )
                : "") +
            at(1110, mode === "focus" ? "" : MODES[mode][0].toUpperCase(), "font-size:30px")
        );
    },
    streak() {
        const s = state.streak,
            n = s && s % 7 === 0 ? 7 : s % 7,
            today = state.lastStudyDate === getLocalDateKey();
        const lvl = FIRE.filter((v) => s >= v).length,
            next = FIRE[lvl];
        const dots = [1, 2, 3, 4, 5, 6, 7]
            .map((d) =>
                img(
                    "streak/" +
                    (d === 7
                        ? "FlagEvo"
                        : d === n && today
                            ? "TodayFinish"
                            : d <= n
                                ? "Finish"
                                : "NotYet"),
                    "",
                    "width:79px;height:79px",
                ),
            )
            .join("");
        return `<div class="page">${img("streak/fire" + lvl, "", "width:648px;height:648px;margin-top:180px")}<div style="font:256px/1.1 Passero">${s}</div><div style="display:flex;gap:32px;margin:30px 0 55px">${dots}</div><h2>${next ? `${next - s} DAY${next - s > 1 ? "S" : ""} UNTIL YOUR FIRE EVOLVES!` : "YOUR FIRE IS FULLY EVOLVED!"}</h2></div>`;
    },
    other() {
        const week = [0, 1, 2, 3, 4, 5, 6].map(daysAgo),
            stat = (l, n) =>
                `<div style="width:400px;font-size:30px">${l}<div style="font:48px Passero">${n}</div></div>`;
        const hub = (go, label, icon, top) =>
            `<button data-go="${go}" style="width:340px;margin-top:${top}px;font-size:36px">${label}${img("other/" + icon, "", "width:214px;height:194px;margin:16px auto")}</button>`;
        return `<div class="page">${img("other/Stopwatch", "", "width:536px;height:582px;margin-top:80px")}<h2 style="font-size:40px;margin-top:30px">SESSIONS TODAY</h2><div style="display:flex;align-items:center">${stat("LAST 7 DAYS", studied().filter((h) => week.includes(h.tanggal)).length)}<div style="width:200px;font:96px Passero">${state.todaySessions}</div>${stat("ALL TIME", state.totalSesi)}</div><div style="display:flex;align-items:flex-start;margin-top:150px">${hub("session", "SESSION HISTORY", "SessionHistory", 80)}${hub("achievements", "ACHIEVEMENTS", "Achievement", 0)}${hub("history", "TASK HISTORY", "TaskHistory", 80)}</div></div>`;
    },
    shop() {
        const grid = (t, type) =>
            `<h2>-•- ${t} -•-</h2><div class="grid">${SHOP_ITEMS.filter((i) => i.tipe === type)
                .map((i) => {
                    const owned = state.ownedItems.includes(i.id),
                        on = state.equippedAccessory === i.id;
                    return `<button class="box card" data-act="buy:${i.id}" title="${i.nama}">${img("icons/" + i.icon, "ico")}${i.info ? `<small style="font-size:22px">${i.info}</small>` : ""}<span class="price">${owned ? (on ? "REMOVE" : "WEAR") : i.harga + img("shop/Koin")}</span></button>`;
                })
                .join("")}</div>`;
        return `<div class="page">${head("SHOP", "shop/Shop")}${grid("FOOD", "food")}${grid("ACCESSORIES", "accessory")}${grid("BOOSTERS", "boost")}</div>`;
    },
    tasks() {
        const list = DAILY_QUESTS.map((q, i) => {
            const got = state.claimedQuests.includes(q.id);
            return row(
                `TASK ${i + 1}`,
                got ? "CLAIMED" : q.cek(state) ? "DONE! TAP THE COIN" : "IN PROGRESS",
                q.judul,
                "+" + q.rewardKoin,
                "claim:" + q.id,
            );
        }).join("");
        return `<div class="page">${head("TASK LIST", "task/Tasks")}${list}</div>`;
    },
    history() {
        const l = [...state.taskHistory].sort(
            (a, b) => (oldest ? 1 : -1) * (a.timestamp - b.timestamp),
        );
        return `<div class="page">${head("TASK HISTORY", "taskhistory/TaskHistory")}<button class="box" data-act="sort" style="align-self:flex-start;margin:-60px 0 10px 75px;padding:8px 24px;font-size:24px">SORT BY: ${oldest ? "OLDEST" : "FINISH DATE"}</button>${l.map((t, i) => row(`TASK ${t.num || (oldest ? i + 1 : l.length - i)}`, `DONE ${date(t.tanggal)} - ${t.waktu}`, t.text, t.rewardKoin ? "+" + t.rewardKoin : "+" + (t.rewardXp || 5) + " XP", "", "taskhistory/Koin")).join("") || "<h2>NO FINISHED TASKS YET</h2>"}</div>`;
    },
    session() {
        const week = [0, 1, 2, 3, 4, 5, 6].map(daysAgo),
            n = (l, v, c) =>
                `<div style="width:320px;font-size:36px">${l}<div style="font-size:96px;color:${c}">${v}</div></div>`;
        return `<div class="page">${head("SESSION HISTORY", "sessionhistory/SessionHistory")}<h2>STUDY SESSION CHART</h2>${chart()}<h2 style="margin-top:40px">TOTAL SESSIONS</h2><div style="display:flex">${n("7 DAYS", studied().filter((h) => week.includes(h.tanggal)).length, "#19105a")}${n("TODAY", state.todaySessions, "#006400")}${n("ALL", state.totalSesi, "#7a0008")}</div></div>`;
    },
    achievements() {
        return `<div class="page">${head("ACHIEVEMENTS", "achievement/Achievement")}<div class="grid">${BADGES.map(
            (b) => {
                const on = state.unlockedBadges.includes(b.id);
                return `<div class="badge ${on ? "" : "locked"}"><div class="box card"><img class="ico" src="${b.img}" alt=""></div><b>${b.nama.split(" (")[0]}</b><small>${on ? "EARNED ON<br>" + date(state.badgeDates[b.id]) : "LOCKED<br>" + b.nama.split("(")[1].replace(")", "")}</small></div>`;
            },
        ).join("")}</div></div>`;
    },
    settings() {
        const field = (id, ph, label, act, color) =>
            `<div class="field"><input class="box" id="${id}" maxlength="${id === "name" ? 11 : 15}" placeholder="${ph}"><button class="box btn" data-act="${act}" style="background:${color};color:#fff">${label}</button></div>`;
        return `<div class="page">${head("SETTINGS", "settings/Settings")}<h2>RENAME PET</h2>${field("name", "ENTER PET NAME... (11 MAX)", "SAVE", "rename", "#1ab40b")}<h2>DEFAULT SOUND</h2><div class="tri">${[
            ["on", "ON"],
            ["system", "SYSTEM"],
            ["off", "OFF"],
        ]
            .map(
                ([k, l]) =>
                    `<button class="box btn ${state.soundMode === k ? "on" : ""}" data-act="sound:${k}" style="color:#fff">${l}</button>`,
            )
            .join(
                "",
            )}</div><h2>DELETE PROGRESS</h2>${field("confirm", "TYPE YOUR PET'S NAME", "YES", "reset", "#ff0404")}<h2>REPORT BUGS AND ISSUES?</h2><a class="box" href="mailto:meiswhybot@gmail.com" style="width:912px;height:102px;margin-top:8px;background:#9091eb;color:#fff;font-size:36px;line-height:96px;text-decoration:none">meiswhybot@gmail.com</a></div>`;
    },
};

function render() {
    $("#coin").textContent = state.coins;
    $("#food").textContent = state.hunger;
    $("#view").innerHTML = VIEWS[view]();
}
function go(v) {
    view = v;
    render();
    $("#view").scrollTop = 0;
}
function stop() {
    clearInterval(timer);
    timer = null;
    left = MODES[mode][1];
}
function setSound(k) {
    state.soundMode = k;
    state.soundEnabled = k !== "off";
}
function finish() {
    const [nama, dur, xp] = MODES[mode];
    stop();
    mainkanSuaraDing(state.soundEnabled);
    ensureTodayState(state);
    addHistory(state, nama, dur);
    if (!xp) return callbacks.onChange("Break over! Ready to focus?");
    const gx = 10 * multiplier(state, "xp"),
        gc = 10 * multiplier(state, "coin");
    state.grumpy = false;
    state.xp += gx;
    state.coins += gc;
    state.totalSesi++;
    state.todaySessions++;
    state.hunger = Math.max(0, state.hunger - 10);
    state.mood = Math.min(100, state.mood + 10);
    if (state.lastStudyDate !== getLocalDateKey()) {
        state.streak = state.lastStudyDate === daysAgo(1) ? state.streak + 1 : 1;
        state.lastStudyDate = getLocalDateKey();
    }
    callbacks.onChange(`Session done! +${gx} XP, +${gc} coins.`);
}
const ACT = {
    start() {
        if (timer) return;
        end = Date.now() + left * 1000;
        timer = setInterval(() => {
            left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
            if ($("#clock")) $("#clock").textContent = clock();
            if (!left) finish();
        }, 250);
        render();
    },
    stop() {
        const xp = MODES[mode][2];
        stop();
        if (xp) {
            state.grumpy = true;
            state.mood = Math.max(0, state.mood - 15);
            state.todayCancels++;
        }
        callbacks.onChange(xp ? "Session cancelled. Your pet is annoyed!" : "Break cancelled.");
    },
    mode() {
        if (timer) return toast("Cancel the timer to change mode.");
        const k = Object.keys(MODES);
        mode = k[(k.indexOf(mode) + 1) % 3];
        stop();
        render();
        toast(MODES[mode][0] + " mode");
    },
    mute() {
        setSound(state.soundEnabled ? "off" : "on");
        callbacks.onChange(state.soundEnabled ? "Sound on." : "Sound off.");
    },
    sound(k) {
        setSound(k);
        callbacks.onChange(
            k === "system" ? "Sound follows device volume." : "Sound setting saved.",
        );
    },
    buy(id) {
        const i = SHOP_ITEMS.find((s) => s.id === id),
            key = "equippedAccessory";
        if (state.ownedItems.includes(id)) {
            state[key] = state[key] === id ? "" : id;
            return callbacks.onChange(i.nama + (state[key] ? " equipped!" : " removed."));
        }
        if (i.tipe === "food" && state.hunger >= 100) return toast("Your pet is full!");
        if (state.coins < i.harga) return toast("Not enough coins!");
        const aktif = i.tipe === "boost" && activeBoost(state);
        const tanya = aktif
            ? `${aktif.nama} is still active (${aktif.menit} min left). Cancel it and buy ${i.nama} for ${i.harga} coins? The remaining time is lost, with no refund.`
            : `Buy ${i.nama} for ${i.harga} coins?`;
        if (!confirm(tanya)) return;
        state.coins -= i.harga;
        if (i.tipe === "food") {
            state.hunger = Math.min(100, state.hunger + i.isi);
            state.mood = Math.min(100, state.mood + 10);
            state.totalFed++;
            state.todayFed = (state.todayFed || 0) + 1;
            state.grumpy = false;
        } else if (i.tipe === "boost") {
            // only one booster at a time: replace, never add
            const sampai = Date.now() + i.menit * 60000;
            state.boost = Object.fromEntries(i.stat.map((k) => [k, sampai]));
        } else {
            state.ownedItems.push(id);
            state[key] = id;
        }
        mainkanSuaraKoin(state.soundEnabled);
        callbacks.onChange("You bought " + i.nama + "!");
    },
    claim(id) {
        const q = DAILY_QUESTS.find((x) => x.id === id);
        if (state.claimedQuests.includes(id)) return;
        if (!q.cek(state)) return toast("Task not finished yet.");
        state.claimedQuests.push(id);
        const gain = q.rewardKoin * multiplier(state, "coin");
        state.coins += gain;
        state.taskHistory.unshift({
            text: q.judul,
            tanggal: getLocalDateKey(),
            waktu: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
            timestamp: Date.now(),
            rewardKoin: gain,
        });
        state.taskHistory.length = Math.min(50, state.taskHistory.length);
        mainkanSuaraKoin(state.soundEnabled);
        callbacks.onChange(`Task claimed! +${gain} coins.`);
    },
    sort() {
        oldest = !oldest;
        render();
    },
    rename() {
        const v = $("#name").value.trim();
        if (v) {
            state.namaPet = v;
            callbacks.onChange("Name changed!");
        }
    },
    reset() {
        if ($("#confirm").value.trim().toLowerCase() !== state.namaPet.toLowerCase())
            return toast("Pet name does not match.");
        stop();
        state = getDefaultState();
        state.soundMode = "on";
        callbacks.onChange("All progress deleted.");
    },
};
let sx = 0,
    sy = 0,
    swiped = false;
addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    sy = e.clientY;
    swiped = false;
});
const slide = (d) => {
    const order = ["streak", "main", "other"],
        i = order.indexOf(view);
    if (i >= 0) {
        if (order[i + d]) go(order[i + d]);
    } else if (d < 0) go(["session", "history", "achievements"].includes(view) ? "other" : "main");
};
addEventListener("pointerup", (e) => {
    const dx = e.clientX - sx;
    if (
        Math.abs(dx) > 60 &&
        Math.abs(dx) > 2 * Math.abs(e.clientY - sy) &&
        !e.target.closest("input")
    ) {
        swiped = true;
        slide(dx < 0 ? 1 : -1);
    }
});
addEventListener("keydown", (e) => {
    if (e.target.tagName !== "INPUT") {
        if (e.key === "ArrowRight") slide(1);
        if (e.key === "ArrowLeft") slide(-1);
    }
});
addEventListener("click", (e) => {
    if (swiped) return;
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.go) return go(b.dataset.go === view ? "main" : b.dataset.go);
    if (b.id === "coin-btn") return go("shop");
    if (b.id === "food-btn") {
        go("shop");
        return toast("Buy food here to feed your pet.");
    }
    const [a, arg] = (b.dataset.act || "").split(":");
    if (ACT[a]) ACT[a](arg);
});
const fit = () =>
($("#app").style.transform =
    `translate(-50%,-50%) scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`);
setInterval(() => {
    if (view === "main" && state.boost) render();
}, 30000);
addEventListener("resize", fit);
fit();
render();
