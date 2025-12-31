console.log("App start");

if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            const reg = await navigator.serviceWorker.register("./sw.js");
            console.log("SW зареєстровано:", reg.scope);
        } catch (e) {
            console.log("SW помилка:", e);
        }
    });
}

// офлайн-банер
window.addEventListener("online", () => {
    const el = document.getElementById("offline");
    if (el) el.style.display = "none";
});

window.addEventListener("offline", () => {
    const el = document.getElementById("offline");
    if (el) el.style.display = "block";
});
