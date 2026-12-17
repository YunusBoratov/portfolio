// ../boshqotirma dagi o'yin fayllarini www/ ga ko'chiradi va Capacitor kutubxonasini ulaydi
const fs = require("fs");
const path = require("path");
const src = path.join(__dirname, "..", "..", "boshqotirma");
const dst = path.join(__dirname, "..", "www");
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
for (const f of ["style.css", "questions.js", "ads.js", "game.js", "icon.svg"]) {
  fs.copyFileSync(path.join(src, f), path.join(dst, f));
}
fs.copyFileSync(require.resolve("@capacitor/core/dist/capacitor.js"), path.join(dst, "capacitor.js"));
let html = fs.readFileSync(path.join(src, "index.html"), "utf8");
html = html.replace('<link rel="manifest" href="manifest.json">\n', "");
if (!html.includes('<script src="ads.js">')) throw new Error("index.html da ads.js topilmadi");
html = html.replace('<script src="ads.js">', '<script src="capacitor.js"></script>\n  <script src="ads.js">');
fs.writeFileSync(path.join(dst, "index.html"), html);
console.log("www/ tayyor");
