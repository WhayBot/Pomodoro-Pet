const DAILY_QUESTS = [
    {
        id: "q-1-sesi",
        judul: "Selesaikan 1 sesi fokus hari ini",
        rewardKoin: 15,
        cek: (s) => s.todaySessions >= 1
    },
    {
        id: "q-3-sesi",
        judul: "Selesaikan 3 sesi fokus hari ini",
        rewardKoin: 30,
        cek: (s) => s.todaySessions >= 3
    },
    {
        id: "q-no-cancel",
        judul: "Selesaikan 2 sesi tanpa batal hari ini",
        rewardKoin: 25,
        cek: (s) => s.todaySessions >= 2 && s.todayCancels === 0
    }
];

const BADGES = [
    { id: "b-first", nama: "Pemula Rajin (1 Sesi)", cek: (s) => s.totalSesi >= 1 },
    { id: "b-fed5", nama: "Majikan Teladan (Beri makan 5x)", cek: (s) => s.totalFed >= 5 },
    { id: "b-streak7", nama: "Pejuang Streak (7 Hari)", cek: (s) => s.streak >= 7 },
    { id: "b-king", nama: "Penguasa Kandang (RajaYam)", cek: (s) => s.xp >= 100 }
];

function checkAndUnlockBadges(state) {
    let baru = [];
    BADGESS.forEach(badge => {
        if (!state.unlockedBadges.includes(badge.id) && badge.cek(state)) {
            state.unlockedBadges.push(badge.id);
            baru.push(badge.nama);
        }
    });
    return baru;
}

function renderQuestsAndBadges(state, callbacks) {
    const questList = document.getElementById("quest-list");
    const badgeList = document.getElementById("badge-list");

    questList.innerHTML = "";
    DAILY_QUESTS.forEach(q => {
        const li = document.createElement("li");
        const selesai = q.cek(state);
        const sudahKlaim = state.claimedQuests.includes(q.id);

        li.textContent = `${q.judul} (+${q.rewardKoin} Koin) `;

        const btn = document.createElement("button");
        if (sudahKlaim) {
            btn.textContent = "Diklaim";
            btn.disabled = true;
        } else if (selesai) {
            btn.textContent = "Klaim!";
            btn.onclick = () => {
                state.claimedQuests.push(q.id);
                state.coins += q.rewardKoin;
                callbacks.onChange(`Misi diklaim! +${q.rewardKoin} Koin.`);
            };
        } else {
            btn.textContent = "Belum selesai";
            btn.disabled = true;
        }

        li.appendChild(btn);
        questList.appendChild(li);
    });

    badgeList.innerHTML = "";
    BADGES.forEach(b => {
        const li = document.createElement("li");
        const terbuka = state.unlockedBadges.includes(b.id);
        li.textContent = `${terbuka ? "🏅" : "🔒"} ${b.nama}`;
        badgeList.appendChild(li);
    });
}