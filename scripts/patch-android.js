// Run once after `npx cap add android`: adds the permissions the app needs.
const fs = require("fs");
const path = require("path");

const file = path.join("android", "app", "src", "main", "AndroidManifest.xml");
let xml = fs.readFileSync(file, "utf8");

const add = [
  '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
  '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
  '<uses-permission android:name="android.permission.VIBRATE" />',
  '<uses-permission android:name="android.permission.WAKE_LOCK" />',
  '<uses-feature android:name="android.hardware.location.gps" android:required="false" />'
];

add.forEach(line => {
  const key = line.match(/android:name="([^"]+)"/)[1];
  if (!xml.includes(key)) {
    xml = xml.replace("</manifest>", "    " + line + "\n</manifest>");
  }
});

fs.writeFileSync(file, xml);
console.log("AndroidManifest.xml patched");
