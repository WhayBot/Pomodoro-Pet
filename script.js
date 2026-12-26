const modes = {
    focus: { durasi: 25 * 60, labelTombol: "Mulai Fokus", pesanJalan: "Fokus ya... Semangat!", dapatXp: true },
    break: { durasi: 5 * 60, labelTombol: "Mulai Istirahat", pesanJalan: "Waktunya Istirahat~", dapatXp: false },
    demo: { durasi: 10, labelTombol: "Mulai Demo", pesanJalan: "Mode demo jalan...", dapatXp: true }
};

let currentMode = "focus";
let sisa = modes[currentMode].durasi;
let intervalId = null;

const state = loadData();

const timerEl = document.getElementById('timer');
const tombolStart = document.getElementById('start');
const tombolBatal = document.getElementById('cancel');
const petEl = document.getElementById('pet');
const petStatusEl = document.getElementById('pet-status');
const messageEl = document.getElementById('message');

const petNameInput = document.getElementById('pet-name-input');
const saveNameBtn = document.getElementById('save-name');
const feedPetBtn = document.getElementById('feed-pet');
const xpBarFill = document.getElementById('xp-bar-fill');
const xpNextText = document.getElementById('xp-next-text');
const statsSessionsEl = document.getElementById('stat-sessions');
const statStreakEl = document.getElementById('stat-streak');
const toggleSoundBtn = document.getElementById('toggle-sound');
const strictModeCheckbox = document.getElementById('strict-mode');
const resetProgressBtn = document.getElementById('reset-progress');

const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task');

const modeButtons = {
    focus: document.getElementById('mode-focus'),
    break: document.getElementById('mode-break'),
    demo: document.getElementById('mode-demo')
};

const callbacks = {
    setMessage: (msg) => { messageEl.textContent = msg; },
    onchange: (msg) => {
        const badgeBaru = checkAndUnlockBadges(state);
        saveData(state);
        renderAll();
        if (badgeBaru.length > 0) {
            messageEl.textContent = `${msg} | Badge baru: ${badgeBaru.join(", ")}!`;
        } else if (msg) {
            messageEl.textContent = msg;
        }
    }
};

function formatWaktu(detik) {
    const menit = Math.floor(detik / 60);
    const sisaDetik = detik % 60;
    return `${String(menit).padStart(2, "0")}:${String(sisaDetik).padStart(2, "0")}`
}

function getTahapPet(totalXp) {
    if (totalXp >= 100) return { emoji: "🐔👑", nama: "RajaYam", min: 100, next: null, nextNama: null };
    if (totalXp >= 50) return { emoji: "🐥", nama: "Anak Ayam", min: 50, next: 100, nextNama: "RajaYam" };
    if (totalXp >= 20) return { emoji: "🐣", nama: "Bayi", min: 20, next: 50, nextNama: "Anak Ayam" };
    return { emoji: "🥚", nama: "Telur", min: 0, next: 20, nextNama: "Bayi" };
}

function updatePet() {
    const tahap = getTahapPet(state.xp);
    petEl.textContent = tahap.emoji;
    petStatusEl.textContent = `${state.namaPet} (${tahap.nama}) • ${state.xp} XP`;

    if (tahap.next === null) {
        xpBarFill.style.width = "100%";
        xpNextText.textContent = "Evolusi Maksimal!!";
    } else {
        const progress = ((state.xp - tahap.min) / (tahap.next - tahap.min)) * 100;
        xpBarFill.style.width = `${progress}%`;
        xpNextText.textContent = `${tahap.next - state.xp} XP lagi menuju ${tahap.nextNama}`;
    }
}

function updateStats() {
    statsSessionsEl.textContent = `Total Sesi: ${state.totalSesi}`;
    statStreakEl.textContent = `Streak: ${state.streak} hari`;
    toggleSoundBtn.textContent = state.soundEnabled ? "Suara: ON" : "Suara: OFF";
    strictModeCheckbox.checked = state.strictMode;
}

function renderAll() {
    updatePet();
    updateStats();
    renderShop(state, callbacks);
    renderTasks(state, callbacks);
    renderHistory(state);
    renderQuestsAndBadges(state, callbacks);
}

function updateStreak() {
    const hariIni = new Date().toISOString().split("T")[0];
    if (state.lastStudyDate == hariIni) return;

    const kemarinDate = new Date();
    kemarinDate.setDate(kemarinDate.getDate() - 1);
    const kemarin = kemarinDate.toISOString().split("T")[0];

    state.streak = state.lastStudyDate === kemarin ? state.streak + 1 : 1;
    state.lastStudyDate = hariIni;
}

function resetTimer() {
    clearInterval(intervalId);
    intervalId = null;
    sisa = modes[currentMode].durasi;
    timerEl.textContent = formatWaktu(sisa);
    tombolStart.textContent = modes[currentMode].labelTombol;
    tombolStart.disabled = false;
    tombolBatal.disabled = true;
}

function gantiMode(modeBaru) {
    currentMode = modeBaru;
    Object.keys(modeButtons).forEach((key) => {
        modeButtons[key].classList.toggle("active", key === modeBaru);
    });
    updatePet();
    messageEl.textContent = modeBaru === "break" ? "Siap istirahat!" : "Siap belajar!";
    resetTimer();
}

Object.keys(modeButtons).forEach((modeKey) => {
    modeButtons[modeKey].onclick = () => gantiMode(modeKey);
});

saveNameBtn.onclick = () => {
    const inputBersih = petNameInput.value.trim();
    if (inputBersih) {
        state.namaPet = inputBersih;
        petNameInput.value = "";
        messageEl.textContent = `Nama diganti jadi ${state.namaPet}!`;
    }
};

feedPetBtn.onclick = () => beriMakanPet(state, callbacks);

addTaskBtn.onclick = () => {
    addTaskBtn(state, taskInput.value, callbacks);
    taskInput.value = "";
};

toggleSoundBtn.onclick = () => {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) mainkanSuaraDing(true);
    callbacks.onChange(state.soundEnabled ? "Suara diaktifkan." : "Suara dimatikan.");
};

strictModeCheckbox.onchange = () => {
    state.strictMode = strictModeCheckbox.checked;
    callbacks.onChange(state.strictMode ? "Mode Fokus Ketat aktif!" : "Mode Fokus Ketat mati.");
};

resetProgressBtn.onclick = () => {
    if (!confirm("Yakin mau reset semua progres (XP, Koin, Item, Tugas, Riwayat)?")) return;
    state = getDefaultState();
    saveData(state);
    resetTimer();
    renderAll();
    messageEl.textContent = "Semua progres direset. Mulai dari Telur lagi!";
};

document.addEventListener("visibilitychange", () => {
    if (document.hidden && intervalId !== null && state.strictMode && modes[currentMode].dapatXp) {
        state.mood = Math.max(0, state.mood - 5);
        saveData(state);
        messageEl.textContent = "Jangan pindah tab dulu ya! Mood pet jadi turun nih.";
        updatePet();
    }
});

tombolStart.onclick = () => {
    tombolStart.disabled = true;
    tombolBatal.disabled = false;
    updatePet();
    messageEl.textContent = modes[currentMode].pesanJalan;

    intervalId = setInterval(() => {
        sisa--;
        timerEl.textContent = formatWaktu(sisa);

        if (sisa <= 0) {
            mainkanSuaraDing(state.soundEnabled);
            const modeObj = modes[currentMode];
            addHistory(state, modeObj.nama, modeObj.durasi);

            if (modeObj.dapatXp) {
                state.xp += 10;
                state.coins += 10;
                state.food += 1;
                state.totalSesi += 1;
                state.totalSessions += 1;
                state.hunger = Math.max(0, state.hunger - 10);
                state.mood = Math.min(100, state.mood + 10);
                updateStreak();
                callbacks.onChange("Sesi selesai! +10 XP, +10 KoinMakanan!, +1 Makanan!");
            } else {
                callbacks.onChange("Istirahat selesai! Siap fokus lagi?");
            }
            resetTimer();
        }
    }, 1000);
};

tombolBatal.onclick = () => {
    const modeSaatIni = currentMode;
    resetTimer();
    if (modes[modeSaatIni].dapatXp) {
        state.mood = Math.max(0, state.mood - 15);
        state.todayCancels += 1;
        saveData(state);
        renderAll();
        petEl.textContent = "😒";
        messageEl.textContent = "Yah, kok dibatalin sih. Mood pet turun!";
    } else {
        messageEl.textContent = "Istirahat dibatalkan.";
    }
};

timerEl.textContent = formatWaktu(sisa);
renderAll();
//awikwok bgt luwh banhj skor TKA hanyalah angkat