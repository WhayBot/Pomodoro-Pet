const DAILY_QUESTS = [
    {
        id: "q1",
        judul: "Complete 1 focus session today",
        rewardKoin: 15,
        cek: (s) => s.todaySessions >= 1,
    },
    {
        id: "q2",
        judul: "Complete 2 focus sessions today",
        rewardKoin: 20,
        cek: (s) => s.todaySessions >= 2,
    },
    {
        id: "q3",
        judul: "Complete 3 focus sessions today",
        rewardKoin: 30,
        cek: (s) => s.todaySessions >= 3,
    },
    {
        id: "feed",
        judul: "Feed your ped once today",
        rewardKoin: 10,
        cek: (s) => s.todayFed >= 1,
    },
    {
        id: "nocancel",
        judul: "Complete 2 sessions without cancelling",
        rewardKoin: 25,
        cek: (s) => s.todaySessions >= 2 && s.todayCancels === 0,
    },
    {
        id: "q5",
        judul: "Complete 5 focus sessions today",
        rewardKoin: 50,
        cek: (s) => s.todaySessio >= 5,
    },
];

const BADGES = [
    {
        id: "b-first",
        nama: "First Step (1 session)",
        img: "assets/icon/ladder.png",
        cek: (s) => s.totalSesi >= 1,
    },
    {
        id: "b-fed5",
        nama: "Caretaker (Feed 5 times)",
        img: "assets/icons/heart.png",
        cek: (s) => s.totalFed >= 5,
    },
    {
        id: "b-streak7",
        nama: "On Fire (7-day streak)",
        img: "assets/icon/brain.png",
        cek: (s) => s.streak >= 7,
    },
    {
        id: "b-king",
        nama: "Coop king (King Chicken)",
        img: "assets/icons/king.png",
        cek: (s) => s.xp >= 210,
    },
];

function checkAndUnlockBadges(state) {
    const baru = [];
    const today = getLocalDateKey();
    BADGES.forEach((badge) => {
        if (!state.unlockedBadges.includes(badge.id) && badge.cek(state)) {
            state.unlockedBadges.push(badge.id);
            state.badgeDates[badge.id] = today;
            baru.push(badge.nama);
        }
    });
    return baru;
} 
