import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "auscultation-data.js"), "utf8"), context);

const cases = context.window.AUSCULTATION_CASES;
const ids = new Set(cases.map(item => item.id));
const audioPaths = cases.flatMap(item => item.recordings.map(recording => recording.src));
const accCases = cases.filter(item => item.accTrack);
const html = fs.readFileSync(path.join(root, "auscultation.html"), "utf8");
const app = fs.readFileSync(path.join(root, "auscultation.js"), "utf8");
const failures = [];

if (cases.length !== 23) failures.push(`Очікувалося 23 картки, отримано ${cases.length}.`);
if (ids.size !== cases.length) failures.push("ID карток не унікальні.");
if (accCases.length !== 21) failures.push(`Очікувався 21 ACC-патерн, отримано ${accCases.length}.`);

for (const item of cases) {
  for (const field of ["title", "short", "group", "timing", "hallmark", "site", "position", "radiation", "maneuver", "cycle"]) {
    if (!item[field]) failures.push(`${item.id}: відсутнє поле ${field}.`);
  }
  if (!item.recordings.length) failures.push(`${item.id}: немає аудіозапису.`);
}

for (const relative of audioPaths) {
  if (!fs.existsSync(path.join(root, relative))) failures.push(`Відсутній аудіофайл: ${relative}`);
}

for (const id of [
  "atlasView", "examView", "conditionList", "conditionSelect", "waveform", "audioPlayer",
  "examStart", "examQuestion", "examResult", "examAnswers", "resetExamButton"
]) {
  if (!html.includes(`id="${id}"`)) failures.push(`Відсутній HTML-елемент #${id}.`);
}

if (!app.includes("slice(0, Math.min(10, byCase.size))")) failures.push("Екзамен не обмежено десятьма випадками.");
if (!app.includes("[item.case, ...distractors]")) failures.push("Не знайдено контракт трьох варіантів відповіді.");
if (!app.includes("function resetExam()")) failures.push("Не знайдено скидання результату.");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`PASS: ${cases.length} карток, ${accCases.length} ACC-патерн, ${audioPaths.length} аудіофайлів.`);
