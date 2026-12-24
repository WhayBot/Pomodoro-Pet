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
const xpBarFill = document.getElementById('xp-bar-fill');
const xpNextText = document.getElementById('xp-next-text');
const statsSessionsEl = document.getElementById('stat-sessions');
const statStreakEl = document.getElementById('stat-streak');
const toggleSoundBtn = document.getElementById('toggle-sound');
const resetProgressBtn = document.getElementById('reset-progress');

const modeButtons = {
    focus: document.getElementById('mode-focus'),
    break: document.getElementById('mode-break'),
    demo: document.getElementById('mode-demo')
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
}

function updateStreak() {
    const hariIni = new Date().toISOString().split("T")[0];
    if (state.lastStudyDate == hariIni) return;

    const kemarinDate = new Date();
    kemarinDate.setDate(kemarinDate.getDate() - 1);
    const kemarin = kemarinDate.toISOString().split("T")[0];

    if (state.lastStudyDate == kemarin) {
        state.streak += 1;
    } else {
        state.streak = 1;
    }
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
        saveData(state);
        updatePet();
        petNameInput.value = "";
        messageEl.textContent = `Nama diganti jadi ${state.namaPet}!`;
    }
};

toggleSoundBtn.onclick = () => {
    state.soundEnabled = !state.soundEnabled;
    saveData(state);
    updateStats();
    if (state.soundEnabled) mainkanSuaraDing(true);
};

resetProgressBtn.onclick = () => {
    const yakin = confirm("Yakin mau reset XP, nama pet, total sesi, dan streak?");
    if (!yakin) return;
    state.xp = 0;
    state.namaPet = "Si Telur";
    state.totalSesi = 0;
    state.streak = 0;
    state.lastStudyDate = "";
    saveData(state);
    updatePet();
    updateStats();
    resetTimer();
    messageEl.textContent = "Progres direset. Mulai dari Telur lagi!";
}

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
            if (modes[currentMode].dapatXp) {
                state.xp += 10;
                state.totalSesi += 1;
                updateStreak();
                saveData(state);
                updatePet();
                updateStats();
                messageEl.textContent = "Sesi selesai! +10 XP!!";
            } else {
                messageEl.textContent = "Istirahat selesai! Siap fokus lagi?";
            }
            resetTimer();
        }
    }, 1000);
};

tombolBatal.onclick = () => {
    const modeSaatIni = currentMode;
    resetTimer();
    if (modes[modeSaatIni].dapatXp) {
        petEl.textContent = "😒";
        messageEl.textContent = "Yah, kok dibatalin sih";
    } else {
        messageEl.textContent = "Istirahat dibatalkan.";
    }
};

petNameInput.value = "";
timerEl.textContent = formatWaktu(sisa);
updatePet();
updateStats();
//awikwok bgt luwh banhj skor TKA hanyalah angkat