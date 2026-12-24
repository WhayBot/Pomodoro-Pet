const STORAGE_KEY = "pomodoroPetStateV2";

function getDefaultState() {
    return {
        xp: 0,
        namaPet: "Si Telur",
        totalSesi: 0,
        streak: 0,
        lastStudyDate: "",
        soundEnabled: true,

        coins: 0,
        food: 1,
        hunger: 80,
        mood: 80,
        ownedItems: [],
        equippedAccessory: "",
        equippedTheme: "",

        todayDate: new Date().toISOString().split("T")[0],
        todaySessions: 0,
        todayCancels: 0,
        totalFed: 0,
        claimedQuests: [],
        unlockedBadges: [],

        tasks: [],
        history: [],

        strictMode: false
    };
}

function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return getDefaultState();

    const parsed = JSON.parse(saved);
    const merged = { ...getDefaultState(), ...parsed };

    const hariIni = new Date().toISOString().split("T")[0];
    if (merged.todayDate !== hariIni) {
        merged.todayDate = hariIni;
        merged.todaySessions = 0;
        merged.todayCancels = 0;
        merged.claimedQuests = [];
    }

    return merged;
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}