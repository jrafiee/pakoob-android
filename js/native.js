/* =========================================================
   Native Android bridge (Capacitor)

   Does nothing in a normal browser / PWA. Inside the Android app it:
   - handles the hardware Back button (closes sheets, goes home, double-back exits)
   - sets the status bar colour
   - replaces "download a file" (blob + <a download> does not work in a
     WebView) with: write to cache + Android share sheet (Save to Files / Drive / send)
   - hides the PWA install button

   Plugins are used through window.Capacitor.Plugins (no bundler needed).
   Load AFTER gpx-reader.js, BEFORE pwa.js.
   ========================================================= */

(function () {

    "use strict";

    const cap = window.Capacitor;

    const isNative = !!(
        cap &&
        typeof cap.isNativePlatform === "function" &&
        cap.isNativePlatform()
    );

    window.IS_NATIVE_APP = isNative;

    if (!isNative) {
        return;
    }

    const P = cap.Plugins || {};

    document.documentElement.classList.add("is-native");

    const style = document.createElement("style");

    style.textContent =
        "html.is-native, html.is-native body { overscroll-behavior: none; }" +
        "html.is-native .header-install-slot," +
        "html.is-native .guide-install-slot { display: none !important; }" +
        ".native-toast { position: fixed; left: 50%; bottom: calc(80px + env(safe-area-inset-bottom, 0px));" +
        " transform: translateX(-50%); z-index: 5000; padding: 8px 16px; border-radius: 999px;" +
        " background: rgba(7, 32, 44, .94); color: #fff; font-size: 13px; pointer-events: none; }";

    document.head.appendChild(style);


    /* ---------- status bar ---------- */

    try {
        if (P.StatusBar) {
            P.StatusBar.setOverlaysWebView({ overlay: false });
            P.StatusBar.setBackgroundColor({ color: "#07202c" });
            P.StatusBar.setStyle({ style: "DARK" });   // light icons on the dark bar
        }
    } catch (e) { /* ignore */ }


    /* ---------- toast ---------- */

    let toastTimer = null;

    function toast(text) {

        let el = document.querySelector(".native-toast");

        if (!el) {
            el = document.createElement("div");
            el.className = "native-toast";
            el.setAttribute("role", "status");
            document.body.appendChild(el);
        }

        el.textContent = text;
        el.hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => { el.hidden = true; }, 2000);
    }


    /* ---------- hardware Back button ---------- */

    let lastBack = 0;

    function onBackButton() {

        // offline-download dialog
        const modal = document.getElementById("offline-modal");

        if (modal && !modal.hidden) {
            const close = modal.querySelector(".offline-modal-close");

            if (close) { close.click(); }

            return;
        }

        // pocket mode: only a double tap leaves it
        const pocket = document.getElementById("pocket-screen");

        if (pocket && !pocket.hidden) {
            return;
        }

        // route sheet
        if (typeof isWorkspaceOpen !== "undefined" && isWorkspaceOpen) {
            closeRouteWorkspace();
            return;
        }

        // any other section -> home
        if (typeof activeSection !== "undefined" && activeSection !== "home") {
            setActiveSection("home");
            return;
        }

        // home: press twice to exit
        const now = Date.now();

        if (now - lastBack < 2000) {
            if (P.App && P.App.exitApp) { P.App.exitApp(); }
            return;
        }

        lastBack = now;

        toast("برای خروج، دوباره Back را بزنید");
    }

    try {
        if (P.App && P.App.addListener) {
            P.App.addListener("backButton", onBackButton);
        }
    } catch (e) { /* ignore */ }


    /* ---------- file download = save / share ---------- */

    function blobToBase64(blob) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () =>
                resolve(String(reader.result).split(",")[1] || "");

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);
        });
    }

    window.triggerBlobDownload = async function (blob, fileName) {

        if (!P.Filesystem || !P.Share) {
            toast("ذخیرهٔ فایل در این نسخه در دسترس نیست.");
            return;
        }

        try {

            const written = await P.Filesystem.writeFile({
                path: fileName,
                data: await blobToBase64(blob),
                directory: "CACHE"
            });

            await P.Share.share({
                title: fileName,
                url: written.uri,
                dialogTitle: "ذخیره یا ارسال فایل"
            });

        } catch (error) {

            // the user closed the share sheet
            if (/cancel/i.test(String((error && error.message) || error))) {
                return;
            }

            console.error("Native save failed:", error);

            toast("ذخیرهٔ فایل ممکن نشد.");
        }
    };

})();
