const durasi = 10;
const timerEl = document.getElementById('timer');
const tombolStart = document.getElementById('start');
const tombolBatal = document.getElementById('cancel');

let sisa = durasi;
let intervalId = null;

function formatWaktu(detik) {
    const menit = Math.floor(detik / 60);
    const sisaDetik = detik % 60;
    return `${String(menit).padStart(2, "0")}:${String(sisaDetik).padStart(2, "0")}`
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

    intervalId = setInterval(() => {
        sisa--;
        timerEl.textContent = formatWaktu(sisa);

        if (sisa <= 0) {
            resetTimer();
        }
    }, 1000)
};

tombolBatal.onclick = () => {
    resetTimer();
};

timerEl.textContent = formatWaktu(sisa); 
