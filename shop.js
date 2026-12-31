const SHOP_ITEMS = [
    {
        id: "food-jagung",
        nama: "Corn Feed",
        info: "+25 hunger",
        harga: 10,
        tipe: "food",
        isi: 25,
        icon: "corn",
    },
    {
        id: "food-premium",
        nama: "Premium Feed",
        info: "+60 hunger",
        harga: 22,
        tipe: "food",
        isi: 60,
        icon: "premium",
    },
    {
        id: "acc-topi",
        nama: "Graduation Cap",
        harga: 30,
        tipe: "accessory",
        code: "c",
        icon: "cap",
    },
    {
        id: "acc-kacamata",
        nama: "Sunglasses",
        harga: 25,
        tipe: "accessory",
        code: "g",
        icon: "glasses",
    },
    { id: "acc-syal", nama: "Red Scarf", harga: 20, tipe: "accessory", code: "s", icon: "scarf" },
    {
        id: "boost-xp",
        nama: "2x XP",
        info: "XP x2 · 1h",
        harga: 40,
        tipe: "boost",
        stat: ["xp"],
        menit: 60,
        icon: "boost-xp",
    },
    {
        id: "boost-coin",
        nama: "2x Coins",
        info: "Coins x2 · 1h",
        harga: 40,
        tipe: "boost",
        stat: ["coin"],
        menit: 60,
        icon: "boost-coin",
    },
    {
        id: "boost-both",
        nama: "2x Both",
        info: "Both x2 · 30m",
        harga: 75,
        tipe: "boost",
        stat: ["xp", "coin"],
        menit: 30,
        icon: "boost-both",
    },
];
const boostLeft = (state, k) =>
    Math.max(0, Math.ceil((((state.boost || {})[k] || 0) - Date.now()) / 60000));
const activeBoost = (state) => {
    const on = ["xp", "coin"].filter((k) => boostLeft(state, k));
    if (!on.length) return null;
    return {
        nama: on.length > 1 ? "2x Both" : on[0] === "xp" ? "2x XP" : "2x Coins",
        menit: Math.max(...on.map((k) => boostLeft(state, k))),
    };
};
const multiplier = (state, k) => (boostLeft(state, k) ? 2 : 1);
