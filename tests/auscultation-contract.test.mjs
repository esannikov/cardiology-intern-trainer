import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "auscultation-data.js"), "utf8"), context);

const cases = context.window.AUSCULTATION_CASES;
const clinicalSources = context.window.AUSCULTATION_CLINICAL_SOURCES;
const ids = new Set(cases.map(item => item.id));
const audioPaths = cases.flatMap(item => item.recordings.map(recording => recording.src));
const accCases = cases.filter(item => item.accTrack);
const html = fs.readFileSync(path.join(root, "auscultation.html"), "utf8");
const app = fs.readFileSync(path.join(root, "auscultation.js"), "utf8");
const css = fs.readFileSync(path.join(root, "auscultation.css"), "utf8");
const failures = [];

if (cases.length !== 23) failures.push(`Очікувалося 23 картки, отримано ${cases.length}.`);
if (ids.size !== cases.length) failures.push("ID карток не унікальні.");
if (accCases.length !== 21) failures.push(`Очікувався 21 ACC-патерн, отримано ${accCases.length}.`);

for (const item of cases) {
  for (const field of ["title", "short", "group", "timing", "hallmark", "site", "position", "radiation", "maneuver", "cycle"]) {
    if (!item[field]) failures.push(`${item.id}: відсутнє поле ${field}.`);
  }
  for (const field of ["confirm", "differentiate", "technique", "pitfall"]) {
    if (!item[field] || item[field].length < 40) failures.push(`${item.id}: поле ${field} відсутнє або надто коротке.`);
  }
  if (!Array.isArray(item.listenFor) || item.listenFor.length !== 3) failures.push(`${item.id}: потрібно рівно три слухові орієнтири.`);
  if (!Array.isArray(item.sourceKeys) || item.sourceKeys.length === 0) failures.push(`${item.id}: немає клінічних джерел.`);
  for (const sourceKey of item.sourceKeys || []) {
    if (!clinicalSources[sourceKey]?.url) failures.push(`${item.id}: невідоме джерело ${sourceKey}.`);
  }
  if (!item.recordings.length) failures.push(`${item.id}: немає аудіозапису.`);
}

for (const relative of audioPaths) {
  if (!fs.existsSync(path.join(root, relative))) failures.push(`Відсутній аудіофайл: ${relative}`);
}

for (const id of [
  "atlasView", "examView", "conditionList", "conditionSelect", "waveform", "audioPlayer",
  "recognitionCues", "caseConfirm", "caseDifferentiate", "recognitionDetails", "caseTechnique",
  "casePitfall", "caseSources", "examStart", "examQuestion", "examResult", "examAnswers", "resetExamButton"
]) {
  if (!html.includes(`id="${id}"`)) failures.push(`Відсутній HTML-елемент #${id}.`);
}

if (!app.includes("slice(0, Math.min(10, byCase.size))")) failures.push("Екзамен не обмежено десятьма випадками.");
if (!app.includes("[item.case, ...distractors]")) failures.push("Не знайдено контракт трьох варіантів відповіді.");
if (!app.includes("function resetExam()")) failures.push("Не знайдено скидання результату.");

for (const designContract of [
  '--bg: #edf1f4',
  '--shadow-float:',
  'background: #173348',
  'font-family: "Commissioner"',
  'font-family: "Literata"'
]) {
  if (!css.includes(designContract)) failures.push(`Відсутній дизайн-контракт: ${designContract}`);
}
if (!html.includes('<meta name="theme-color" content="#edf1f4">')) failures.push("Theme color не відповідає Clinical Atelier.");

for (const font of [
  "assets/fonts/commissioner-cyrillic.woff2",
  "assets/fonts/commissioner-latin.woff2",
  "assets/fonts/literata-cyrillic.woff2",
  "assets/fonts/literata-latin.woff2"
]) {
  if (!fs.existsSync(path.join(root, font))) failures.push(`Відсутній локальний шрифт: ${font}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`PASS: ${cases.length} карток, ${accCases.length} ACC-патерн, ${audioPaths.length} аудіофайлів.`);
