function renderTasks(state, callbacks) {
    const taskList = document.getElementById("task-list");
    taskList.innerHTML = "";

    if (state.tasks.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "Belum ada tugas hari ini.";
        taskList.appendChild(empty);
        return;
    }

    state.tasks.forEach((task, index) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.onchange = () => {
            task.done = checkbox.checked;
            if (task.done && !task.rewarded) {
                task.rewarded = true;
                state.xp += 5;
                callbacks.onChange(`Tugas selesai! Bonus +5 XP.`);
            } else {
                callbacks.onChange("Status tugas diperbarui.")
            }
        };

        const span = document.createElement("span");
        span.textContent = ` ${task.text} `;
        if (task.done) span.style.textDecoration = "line-through";

        const delBtn = document.createElement("button");
        delBtn.textContent = "Hapus";
        delBtn.onclick = () => {
            state.tasks.splice(index, 1);
            callbacks.onChange("Tugas dihapus.");
        };

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(delBtn);
        taskList.appendChild(li);
    });
}

function addTask(state, modeLabel, callbacks) {
    const bersih = text.trim();
    if (!bersih) return;
    state.tasks.push({ text: bersih, done: false, rewarded: false });
    callbacks.onChange("Tugas ditambahkan!");
}

function addHistory(state, modeLabel, durasiDetik) {
    const waktu = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    const menit = Math.round(durasiDetik / 60);
    const labelDurasi = durasiDetik < 60 ? `${durasiDetik} dtk` : `${menit} mnt`;

    state.history.unshift({
        tanggal: state.todayDate,
        waktu,
        mode: modeLabel,
        durasi: labelDurasi
    })

    if (state.history.length > 20) state.history.pop();
}

function renderHistory(state) {
    const historyList = document.getElementById("history-list");
    historyList.innerHTML = "";

    if (state.history.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "Belum ada riwayat sesi.";
        historyList.appendChild(empty);
        return;
    }

    state.history.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `[${item.tanggal} ${item.waktu} ${item.mode} ${item.durasi}]`;
        historyList.appendChild(li);
    });
} 