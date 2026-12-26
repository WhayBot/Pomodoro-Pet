const SHOP_ITEMS = [
    { id: "acc-topi", nama: "Topi Wisuda", harga: 30, tipe: "accessory", simbol: "🎓" },
    { id: "acc-kacamata", nama: "Kacamata Hitam", harga: 25, tipe: "accessory", simbol: "🕶️" },
    { id: "acc-syal", nama: "Syal Merah", harga: 20, tipe: "accessory", simbol: "🧣" },
    { id: "food-jagung", nama: "Biji Jagung (+25 Lapar)", harga: 10, tipe: "food", simbol: "🌽" },
    { id: "theme-gelap", nama: "Tema Malam", harga: 50, tipe: "theme", simbol: "🌙" }
];

function renderShop(state, callbacks) {
    const shopList = document.getElementById("shop-list");
    const coinEl = document.getElementById("coin-count");
    const foodEl = document.getElementById("food-count");
    const hungerBar = document.getElementById("hunger-bar-fill");
    const moodBar = document.getElementById("mood-bar-fill");
    const hungerText = document.getElementById("hunger-text");
    const moodText = document.getElementById("mood-text");
    const petAccEl = document.getElementById("pet-accessory");

    coinEl.textContent = `Koin: ${state.coins}`;
    foodEl.textContent = `Makanan: ${state.food}`;
    hungerBar.style.width = `${state.hunger}%`;
    moodBar.style.width = `${state.mood}%`;
    hungerText.textContent = `Lapar: ${state.hunger}/100`;
    moodText.textContent = `Mood: ${state.mood}/100`;

    const equippedObj = SHOP_ITEMS.find(i => i.id === state.equippedAccessory);
    petAccEl.textContent = equippedObj ? equippedObj.simbol : "";

    if (state.equippedTheme === "theme-gelap") {
        document.body.style.backgroundColor = "#1e1e2e";
        document.body.style.color = "#f5f5f5";
    } else {
        document.body.style.backgroundColor = "";
        document.body.style.color = "";
    }

    shopList.innerHTML = "";
    SHOP_ITEMS.forEach(item => {
        const li = document.createElement("li");
        const isOwned = state.ownedItems.includes(item.id);
        const btn = document.createElement("button");

        if (item.tipe === "food") {
            btn.textContent = `Beli (${item.harga} Koin)`;
            btn.onclick = () => {
                if (state.coins < item.harga) return callbacks.setMessage("Koin belum cukup!");
                state.coins -= item.harga;
                state.food += 1;
                callbacks.onChange(`Beli 1 ${item.nama}!`);
            };
        } else if (isOwned) {
            const isEquipped = state.equippedAccessory === item.id || state.equippedTheme === item.id;
            btn.textContent = isEquipped ? "Dipakai (Lepas)" : "Pakai";
            btn.onclick = () => {
                if (item.tipe === "accessory") {
                    state.equippedAccessory = isEquipped ? "" : item.id;
                } else if (item.tipe === "theme") {
                    state.equippedTheme = isEquipped ? "" : item.id;
                }
                callbacks.onChange(isEquipped ? `${item.nama} dilepas.` : `${item.nama} dipakai!`);
            };
        } else {
            btn.textContent = `Beli (${item.harga} Koin)`;
            btn.onclick = () => {
                if (state.coins < item.harga) return callbacks.setMessage("Koin belum cukup!");
                state.coins -= item.harga;
                state.ownedItems.push(item.id);
                if (item.tipe === "accessory") state.equippedAccessory = item.id;
                if (item.tipe === "theme") state.equippedTheme = item.id;
                callbacks.onChange(`Berhasil membeli ${item.nama}`);
            };
        }

        li.textContent = `${item.simbol} ${item.nama}`;
        li.appendChild(btn);
        shopList.appendChild(li);
    });
}

function beriMakanPet(state, callbacks) {
    if (state.food <= 0) {
        callbacks.setMessage("Makanan habis! Beli dulu di Toko.");
        return;
    }
    if (state.hunger >= 100) {
        callbacks.setMessage("Pet sudah kenyang!");
        return;
    }
    state.food -= 1;
    state.hunger = Math.min(100, state.hunger + 25);
    state.mood = Math.min(100, state.mood + 10);
    state.totalFed += 1;
    callbacks.onChange("Nyam nyam! Pet jadi kenyang dan senang.");
}