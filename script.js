const durasi = 10;
const timerEl = document.getElementById('timer');
const tombolStart = document.getElementById('start');
const tombolBatal = document.getElementById('cancel');
const petEl = document.getElementById('pet');
const petStatusEl = document.getElementById('pet-status');
const messageEl = document.getElementById('message');

let sisa = durasi;
let intervalId = null;
let xp = Number(localStorage.getItem("pomodoroPetXp")) || 0;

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
    sisa = durasi;
    timerEl.textContent = formatWaktu(sisa);
    tombolStart.disabled = false;
    tombolBatal.disabled = true;
}

tombolStart.onclick = () => {
    tombolStart.disabled = true;
    tombolBatal.disabled = false;
    updatePet();
    messageEl.textContent = "Fokus ya... Semangat!";

    intervalId = setInterval(() => {
        sisa--;
        timerEl.textContent = formatWaktu(sisa);

        if (sisa <= 0) {
            xp += 10;
            simpanProgres();
            updatePet();
            messageEl.textContent = "Sesi selesai! +10 XP!!"
            resetTimer();
        }
    }, 1000);
};

tombolBatal.onclick = () => {
    resetTimer();
    petEl.textContent = "😒";
    messageEl.textContent = "Yah, kok dibatalin sih";
};

timerEl.textContent = formatWaktu(sisa);
updatePet();
//awikwok