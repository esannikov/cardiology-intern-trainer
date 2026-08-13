import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "auscultation-data.js"), "utf8"), context);

const cases = context.window.AUSCULTATION_CASES;
const groupOrder = context.window.AUSCULTATION_GROUP_ORDER;
const clinicalSources = context.window.AUSCULTATION_CLINICAL_SOURCES;
const ids = new Set(cases.map(item => item.id));
const audioPaths = cases.flatMap(item => item.recordings.map(recording => recording.src));
const accCases = cases.filter(item => item.accTrack);
const html = fs.readFileSync(path.join(root, "auscultation.html"), "utf8");
const app = fs.readFileSync(path.join(root, "auscultation.js"), "utf8");
const css = fs.readFileSync(path.join(root, "auscultation.css"), "utf8");
const failures = [];
const validSites = new Set(["aortic", "pulmonic", "erb", "tricuspid", "mitral"]);

if (cases.length !== 23) failures.push(`Очікувалося 23 картки, отримано ${cases.length}.`);
if (ids.size !== cases.length) failures.push("ID карток не унікальні.");
if (accCases.length !== 21) failures.push(`Очікувався 21 ACC-патерн, отримано ${accCases.length}.`);
if (cases.find(item => item.id === "innocent")?.navigationShort !== "") failures.push("У меню функціонального шуму не прибрано дублюючий короткий підпис.");
if (cases.find(item => item.id === "ar")?.site !== "erb") failures.push("AR має бути позначена в точці Ерба / вздовж лівого краю грудини.");
if (cases.find(item => item.id === "ar-variations")?.site !== "erb") failures.push("Варіанти AR мають бути позначені в точці Ерба / вздовж лівого краю грудини.");

const caseGroups = [...new Set(cases.map(item => item.group))];
if (!Array.isArray(groupOrder)) failures.push("Не задано порядок секцій навігації.");
else {
  if (new Set(groupOrder).size !== groupOrder.length) failures.push("Порядок секцій містить дублікати.");
  for (const group of caseGroups) {
    if (!groupOrder.includes(group)) failures.push(`Секція не включена до навігації: ${group}.`);
  }
  for (const group of groupOrder) {
    if (!caseGroups.includes(group)) failures.push(`Порожня секція в порядку навігації: ${group}.`);
  }
}

for (const item of cases) {
  for (const field of ["title", "short", "group", "timing", "hallmark", "site", "position", "radiation", "maneuver", "cycle"]) {
    if (!item[field]) failures.push(`${item.id}: відсутнє поле ${field}.`);
  }
  if (!validSites.has(item.site)) failures.push(`${item.id}: невідома точка аускультації ${item.site}.`);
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
if (!app.includes("function groupedNavigationEntries()")) failures.push("Навігацію не згруповано за секціями.");
if (!app.includes("optionGroup.label = section.group")) failures.push("Мобільний список не має згрупованих optgroup.");
if (!app.includes("function syncConditionSelection()")) failures.push("Активна вада не синхронізується без перебудови меню.");
if (!app.includes('erb: "Точка Ерба · III–IV міжребер’я зліва"')) failures.push("Не задано точний підпис точки Ерба.");
if (!html.includes('data-site="aortic"><circle cx="109" cy="78"')) failures.push("Аортальна точка має бути праворуч у пацієнта (ліворуч на фронтальній схемі).");
if (!html.includes('data-site="pulmonic"><circle cx="151" cy="78"')) failures.push("Легенева точка має бути ліворуч у пацієнта (праворуч на фронтальній схемі).");
if (!html.includes('data-site="erb"><circle cx="151" cy="103"')) failures.push("На схемі відсутня точка Ерба.");

for (const designContract of [
  '--paper: #fbf5e9',
  '--olive: #536044',
  '--rust: #a24e31',
  '--shadow-float:',
  'CRRT ICU paper system',
  'grid-template-rows: auto minmax(0, 1fr)',
  'overscroll-behavior-y: contain',
  '-webkit-overflow-scrolling: touch',
  'font-family: "IBM Plex Sans Local"',
  'font-family: "Manrope Local"'
]) {
  if (!css.includes(designContract)) failures.push(`Відсутній дизайн-контракт: ${designContract}`);
}
if (!html.includes('<meta name="theme-color" content="#fbf5e9">')) failures.push("Theme color не відповідає CRRT paper system.");
if (html.includes('M1 17h9l3-9')) failures.push("ECG-знак не видалено з аускультаційного бренду.");

for (const font of [
  "assets/fonts/ibm-plex-sans-cyrillic.woff2",
  "assets/fonts/ibm-plex-sans-latin.woff2",
  "assets/fonts/manrope-cyrillic.woff2",
  "assets/fonts/manrope-latin.woff2"
]) {
  if (!fs.existsSync(path.join(root, font))) failures.push(`Відсутній локальний шрифт: ${font}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`PASS: ${cases.length} карток, ${accCases.length} ACC-патерн, ${audioPaths.length} аудіофайлів.`);
