const modes = {
    focus: { durasi: 25 * 60, labelTombol: "Mulai Fokus", pesanJalan: "Fokus ya... Semangat!", dapatXp: true },
    break: { durasi: 5 * 60, labelTombol: "Mulai Istirahat", pesanJalan: "Waktunya Istirahat~", dapatXp: false },
    demo: { durasi: 10, labelTombol: "Mulai Demo", pesanJalan: "Mode demo jalan...", dapatXp: true }
};

let currentMode = "focus";
let sisa = modes[currentMode].durasi;
let intervalId = null;
let xp = Number(localStorage.getItem("pomodoroPetXp")) || 0;

const timerEl = document.getElementById('timer');
const tombolStart = document.getElementById('start');
const tombolBatal = document.getElementById('cancel');
const petEl = document.getElementById('pet');
const petStatusEl = document.getElementById('pet-status');
const messageEl = document.getElementById('message');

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
    if (totalXp >= 100) return { emoji: "🐔👑", nama: "RajaYam" };
    if (totalXp >= 50) return { emoji: "🐥", nama: "Anak Ayam" };
    if (totalXp >= 20) return { emoji: "🐣", nama: "Bayi" };
    return { emoji: "🥚", nama: "Telur" };
}

function updatePet() {
    const tahap = getTahapPet(xp);
    petEl.textContent = tahap.emoji;
    petStatusEl.textContent = `${tahap.nama} • ${xp} XP`;
}

function simpanProgres() {
    localStorage.setItem("pomodoroPetXp", xp);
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

tombolStart.onclick = () => {
    tombolStart.disabled = true;
    tombolBatal.disabled = false;
    updatePet();
    messageEl.textContent = modes[currentMode].pesanJalan;

    intervalId = setInterval(() => {
        sisa--;
        timerEl.textContent = formatWaktu(sisa);

        if (sisa <= 0) {
            if (modes[currentMode].dapatXp) {
                xp += 10;
                simpanProgres();
                updatePet();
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

timerEl.textContent = formatWaktu(sisa);
updatePet();
//awikwok bgt luwh banhj skor TKA hanyalah angka    