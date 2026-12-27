const STORAGE_KEY = "pomodoroPetStateV2";

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDefaultState() {
    return {
        xp: 0,
        namaPet: "Eggy",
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
        themeMode: "light", // "light" | "system" | "dark"

        todayDate: getLocalDateKey(),
        todaySessions: 0,
        todayCancels: 0,
        totalFed: 0,
        todayFed: 0,
        claimedQuests: [],
        unlockedBadges: [],
        badgeDates: {},

        tasks: [],
        taskHistory: [],
        history: [],

        strictMode: false,
    };
}

function ensureTodayState(state) {
    const hariIni = getLocalDateKey();
    if (state.todayDate !== hariIni) {
        state.todayDate = hariIni;
        state.todaySessions = 0;
        state.todayCancels = 0;
        state.claimedQuests = [];
        state.todayFed = 0;
    }
    return state;
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return getDefaultState();

        const parsed = JSON.parse(saved);
        if (!parsed || typeof parsed !== "object") return getDefaultState();

        const merged = { ...getDefaultState(), ...parsed };
        if (typeof merged.namaPet !== "string" || !merged.namaPet.trim()) {
            merged.namaPet = "Eggy";
        }
        merged.ownedItems = Array.isArray(merged.ownedItems) ? merged.ownedItems : [];
        merged.claimedQuests = Array.isArray(merged.claimedQuests) ? merged.claimedQuests : [];
        merged.unlockedBadges = Array.isArray(merged.unlockedBadges) ? merged.unlockedBadges : [];
        merged.tasks = Array.isArray(merged.tasks) ? merged.tasks : [];
        merged.taskHistory = Array.isArray(merged.taskHistory) ? merged.taskHistory : [];
        merged.history = Array.isArray(merged.history) ? merged.history : [];
        merged.badgeDates =
            merged.badgeDates && typeof merged.badgeDates === "object" ? merged.badgeDates : {};

        return ensureTodayState(merged);
    } catch {
        return getDefaultState();
    }
}

function saveData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        //nope
    }
}
