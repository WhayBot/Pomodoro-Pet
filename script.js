const durasi = 10;
const timer = document.getElementById("timer")
const tombol = document.getElementById('start')

tombol.onclick = () => {
    let sisa = durasi;
    tombol.disabled = true;
    timer.textContent = '00:10';
    const jalan = setInterval(() => {
        sisa--;
        timer.textContent = '00:' + String(sisa).padStart(2, '0');
        if (sisa === 0) {
            clearInterval(jalan);
            tombol.disabled = false;
        }
    }, 1000);
};