// Copies the web app into www/ (the folder Capacitor packs into the APK).
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const www = path.join(root, "www");

const ITEMS = [
  "index.html", "manifest.webmanifest", "sw.js",
  "css", "js", "data", "partials", "fonts", "icons", "images", "vendor"
];

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

ITEMS.forEach(item => {
  const from = path.join(root, item);
  if (fs.existsSync(from)) {
    fs.cpSync(from, path.join(www, item), { recursive: true });
  } else {
    console.warn("! missing:", item);
  }
});

if (!fs.existsSync(path.join(www, "vendor", "plotly"))) {
  console.warn("! vendor/ is empty: run `sh download-vendor.sh` first (the app must work offline).");
}

console.log("www/ ready");
