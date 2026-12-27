function addHistory(state, modeLabel, durasiDetik) {
    const waktu = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const menit = Math.round(durasiDetik / 60);
    const labelDurasi = durasiDetik < 60 ? `${durasiDetik} sec` : `${menit} min`;

    state.history.unshift({
        tanggal: getLocalDateKey(),
        waktu,
        mode: modeLabel,
        durasi: labelDurasi,
        detik: durasiDetik,
    });

    if (state.history.length > 50) state.history.pop();
}
