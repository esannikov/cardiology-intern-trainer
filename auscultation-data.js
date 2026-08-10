window.AUSCULTATION_CASES = [
  {
    id: "normal",
    title: "Нормальні тони серця",
    short: "Норма",
    group: "Базові патерни",
    timing: "S1 і S2 без патологічного шуму",
    hallmark: "Регулярна послідовність тонів; немає стійкого систолічного чи діастолічного шуму.",
    site: "mitral",
    position: "Лівий бік або лежачи на спині",
    radiation: "Немає",
    maneuver: "Порівняйте всі чотири стандартні точки.",
    cycle: "S1 — систола — S2 — діастола",
    recordings: [
      { src: "assets/audio/bmd/N_089_sup_Mit.wav", source: "BMD-HS", label: "Мітральна точка · лежачи" },
      { src: "assets/audio/bmd/N_089_sit_Aor.wav", source: "BMD-HS", label: "Аортальна точка · сидячи" }
    ]
  },
  {
    id: "mr",
    title: "Мітральна недостатність",
    short: "MR",
    group: "Мітральні вади",
    timing: "Голосистолічний шум",
    hallmark: "Рівномірний дуючий шум від S1 до S2, найкраще над верхівкою.",
    site: "mitral",
    position: "Лежачи на лівому боці",
    radiation: "У ліву пахвову ділянку",
    maneuver: "Посилюється при стисканні кисті; оцініть також інтенсивність S1.",
    cycle: "S1 — █████ систола █████ — S2",
    accTrack: "Mitral Regurgitation",
    recordings: [
      { src: "assets/audio/bmd/MR_002_sup_Mit.wav", source: "BMD-HS", label: "Верхівка · лежачи" },
      { src: "assets/audio/bmd/MR_002_sit_Mit.wav", source: "BMD-HS", label: "Верхівка · сидячи" },
      { src: "assets/audio/acc/01-mitral-regurgitation.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "bav",
    title: "Двостулковий аортальний клапан",
    short: "BAV",
    group: "Аортальні вади",
    timing: "Систолічний клік ± шум вигнання",
    hallmark: "Ранній систолічний клік із шумом вигнання; вираженість залежить від ступеня стенозу.",
    site: "aortic",
    position: "Сидячи, нахил уперед",
    radiation: "До сонних артерій при стенозі",
    maneuver: "Порівняйте аортальну точку та праву сонну артерію.",
    cycle: "S1 — клік — ◢█◣ — S2",
    accTrack: "Bicuspid Aortic Valve",
    recordings: [
      { src: "assets/audio/acc/02-bicuspid-aortic-valve.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "ms-mr",
    title: "Мітральний стеноз і недостатність",
    short: "MS + MR",
    group: "Комбіновані вади",
    timing: "Систолічний і діастолічний компоненти",
    hallmark: "Голосистолічний шум MR поєднується з низькочастотним діастолічним гуркотом MS.",
    site: "mitral",
    position: "Лівий бік, дзвін стетоскопа без натиску",
    radiation: "MR — у пахву",
    maneuver: "Виділіть кожен компонент окремо за фазою циклу.",
    cycle: "S1 — ███ — S2 — ▂▃▂ діастола",
    accTrack: "Mitral Stenosis and Regurgitation",
    recordings: [
      { src: "assets/audio/bmd/MD_008_sup_Mit.wav", source: "BMD-HS", label: "Верхівка · лежачи" },
      { src: "assets/audio/bmd/MD_008_sit_Mit.wav", source: "BMD-HS", label: "Верхівка · сидячи" },
      { src: "assets/audio/acc/03-mitral-stenosis-regurgitation.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "as",
    title: "Аортальний стеноз",
    short: "AS",
    group: "Аортальні вади",
    timing: "Середньосистолічний crescendo–decrescendo",
    hallmark: "Грубий ромбоподібний шум вигнання з максимумом у II міжребер’ї справа.",
    site: "aortic",
    position: "Сидячи, нахил уперед",
    radiation: "До сонних артерій",
    maneuver: "Стає тихішим при Вальсальві; оцініть A2 і пульс carotis.",
    cycle: "S1 — ◢████◣ — S2",
    accTrack: "Aortic Stenosis",
    recordings: [
      { src: "assets/audio/bmd/AS_005_sup_Aor.wav", source: "BMD-HS", label: "Аортальна точка · лежачи" },
      { src: "assets/audio/bmd/AS_005_sit_Aor.wav", source: "BMD-HS", label: "Аортальна точка · сидячи" },
      { src: "assets/audio/acc/04-aortic-stenosis.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "hcm",
    title: "Гіпертрофічна кардіоміопатія",
    short: "HCM",
    group: "Динамічні шуми",
    timing: "Середньосистолічний шум вигнання",
    hallmark: "Шум уздовж лівого краю грудини без типової іррадіації в сонні артерії.",
    site: "tricuspid",
    position: "Стоячи або лежачи",
    radiation: "Обмежена",
    maneuver: "Посилюється при Вальсальві та вставанні; слабшає навпочіпки.",
    cycle: "S1 — ◢██◣ — S2",
    accTrack: "Hypertrophic Cardiomyopathy",
    recordings: [
      { src: "assets/audio/acc/05-hypertrophic-cardiomyopathy.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "as-ar",
    title: "Аортальний стеноз і недостатність",
    short: "AS + AR",
    group: "Комбіновані вади",
    timing: "Систолічний шум вигнання + ранній діастолічний шум",
    hallmark: "Ромбоподібний систолічний компонент AS і спадний діастолічний компонент AR.",
    site: "aortic",
    position: "Сидячи, нахил уперед, видих",
    radiation: "Систолічний — до сонних артерій",
    maneuver: "Слухайте аортальну точку, потім лівий край грудини.",
    cycle: "S1 — ◢██◣ — S2 — █▆▃▁",
    accTrack: "Aortic Stenosis and Regurgitation",
    recordings: [
      { src: "assets/audio/bmd/MD_007_sup_Aor.wav", source: "BMD-HS", label: "Аортальна точка · лежачи" },
      { src: "assets/audio/bmd/MD_007_sit_Aor.wav", source: "BMD-HS", label: "Аортальна точка · сидячи" },
      { src: "assets/audio/acc/06-aortic-stenosis-regurgitation.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "innocent",
    title: "Функціональний систолічний шум",
    short: "Невинний шум",
    group: "Базові патерни",
    timing: "Короткий ранньо- або середньосистолічний",
    hallmark: "М’який, локальний шум без діастолічного компонента та патологічних тонів.",
    site: "pulmonic",
    position: "Лежачи",
    radiation: "Немає",
    maneuver: "Змінюється з положенням тіла та серцевим викидом.",
    cycle: "S1 — ◢▂ — S2",
    accTrack: "Innocent Systolic Murmur",
    recordings: [
      { src: "assets/audio/acc/07-innocent-systolic-murmur.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "mvp",
    title: "Пролапс мітрального клапана",
    short: "MVP",
    group: "Мітральні вади",
    timing: "Середньосистолічний клік ± пізній систолічний шум",
    hallmark: "Клік і пізній систолічний шум над верхівкою.",
    site: "mitral",
    position: "Стоячи й лежачи",
    radiation: "Зазвичай локальна",
    maneuver: "Вальсальва наближає клік до S1; присідання віддаляє його.",
    cycle: "S1 — · — клік █ — S2",
    accTrack: "Mitral Valve Prolapse",
    recordings: [
      { src: "assets/audio/acc/08-mitral-valve-prolapse.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "mr-variations",
    title: "Варіанти мітральної недостатності",
    short: "MR · варіанти",
    group: "Мітральні вади",
    timing: "Голосистолічний або пізньосистолічний",
    hallmark: "Тривалість, тембр та іррадіація залежать від механізму регургітації.",
    site: "mitral",
    position: "Лівий бік",
    radiation: "Пахва або основа серця залежно від напрямку струменя",
    maneuver: "Порівняйте з класичним треком MR.",
    cycle: "S1 — ███ / ··██ — S2",
    accTrack: "Mitral Regurgitation Variations",
    recordings: [
      { src: "assets/audio/acc/09-mitral-regurgitation-variations.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "ar",
    title: "Аортальна недостатність",
    short: "AR",
    group: "Аортальні вади",
    timing: "Ранній діастолічний decrescendo",
    hallmark: "Високочастотний дуючий спадний шум одразу після A2.",
    site: "pulmonic",
    position: "Сидячи, нахил уперед, затримка видиху",
    radiation: "Уздовж лівого краю грудини",
    maneuver: "Стискання кисті може посилити шум.",
    cycle: "S1 — тиша — S2 — █▆▃▁",
    accTrack: "Aortic Regurgitation",
    recordings: [
      { src: "assets/audio/bmd/AR_016_sup_Pul.wav", source: "BMD-HS", label: "Лівий край грудини · лежачи" },
      { src: "assets/audio/bmd/AR_016_sit_Tri.wav", source: "BMD-HS", label: "Лівий край грудини · сидячи" },
      { src: "assets/audio/acc/10-aortic-regurgitation.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "ebstein",
    title: "Аномалія Ебштейна",
    short: "Ебштейн",
    group: "Вроджені вади дорослих",
    timing: "Широко розщеплені тони ± голосистолічний TR",
    hallmark: "Множинні компоненти S1/S2 та шум трикуспідальної регургітації біля нижнього лівого краю грудини.",
    site: "tricuspid",
    position: "Лежачи",
    radiation: "Праворуч від грудини",
    maneuver: "Шум TR посилюється на вдиху.",
    cycle: "S1·· — ███ — S2··",
    accTrack: "Ebstein's Anomaly",
    recordings: [
      { src: "assets/audio/acc/11-ebstein-anomaly.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "ar-variations",
    title: "Варіанти аортальної недостатності",
    short: "AR · варіанти",
    group: "Аортальні вади",
    timing: "Ранній діастолічний спадний",
    hallmark: "Тривалість і гучність залежать від градієнта тиску та тяжкості регургітації.",
    site: "pulmonic",
    position: "Нахил уперед на видиху",
    radiation: "Лівий край грудини або праворуч при дилатації кореня аорти",
    maneuver: "Порівняйте різні точки й тривалість шуму.",
    cycle: "S2 — █▇▅▃▁",
    accTrack: "Aortic Regurgitation Variations",
    recordings: [
      { src: "assets/audio/acc/12-aortic-regurgitation-variations.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "ms",
    title: "Мітральний стеноз",
    short: "MS",
    group: "Мітральні вади",
    timing: "Діастолічний гуркіт з пресистолічним посиленням",
    hallmark: "Гучний S1, тон відкриття і низькочастотний діастолічний шум над верхівкою.",
    site: "mitral",
    position: "Лівий бік, дзвін стетоскопа",
    radiation: "Обмежена верхівкою",
    maneuver: "Слухайте після короткого навантаження в лівому боковому положенні.",
    cycle: "S1 — тиша — S2 · OS — ▂▃▂▅",
    accTrack: "Mitral Stenosis",
    recordings: [
      { src: "assets/audio/bmd/MS_006_sup_Mit.wav", source: "BMD-HS", label: "Верхівка · лежачи" },
      { src: "assets/audio/bmd/MS_006_sit_Mit.wav", source: "BMD-HS", label: "Верхівка · сидячи" },
      { src: "assets/audio/acc/13-mitral-stenosis.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "asd",
    title: "Дефект міжпередсердної перегородки",
    short: "ASD",
    group: "Вроджені вади дорослих",
    timing: "Систолічний шум вигнання",
    hallmark: "Фіксоване широке розщеплення S2 і потіковий шум над легеневою артерією.",
    site: "pulmonic",
    position: "Лежачи або сидячи",
    radiation: "Лівий верхній край грудини",
    maneuver: "Розщеплення S2 майже не змінюється з диханням.",
    cycle: "S1 — ◢▃◣ — S2··",
    accTrack: "Atrial Septal Defect",
    recordings: [
      { src: "assets/audio/acc/14-atrial-septal-defect.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "tof",
    title: "Тетрада Фалло",
    short: "TOF",
    group: "Вроджені вади дорослих",
    timing: "Грубий систолічний шум вигнання",
    hallmark: "Шум обструкції вихідного тракту правого шлуночка з одиночним або ослабленим P2.",
    site: "pulmonic",
    position: "Лежачи",
    radiation: "Уздовж лівого краю грудини",
    maneuver: "Інтенсивність не є прямою мірою тяжкості обструкції.",
    cycle: "S1 — ◢████◣ — S2",
    accTrack: "Tetralogy of Fallot",
    recordings: [
      { src: "assets/audio/acc/15-tetralogy-of-fallot.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "s4",
    title: "Четвертий тон серця",
    short: "S4",
    group: "Додаткові тони",
    timing: "Пізня діастола, перед S1",
    hallmark: "Низькочастотний передсистолічний тон при скороченні передсердя проти ригідного шлуночка.",
    site: "mitral",
    position: "Лівий бік, дзвін стетоскопа",
    radiation: "Немає",
    maneuver: "Шукайте ритм «передсердний галоп»; при ФП S4 відсутній.",
    cycle: "S4 · S1 — S2",
    accTrack: "Fourth Heart Sound",
    recordings: [
      { src: "assets/audio/acc/16-fourth-heart-sound.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "vsd",
    title: "Дефект міжшлуночкової перегородки",
    short: "VSD",
    group: "Вроджені вади дорослих",
    timing: "Голосистолічний шум",
    hallmark: "Грубий голосистолічний шум із тремтінням біля нижнього лівого краю грудини.",
    site: "tricuspid",
    position: "Лежачи",
    radiation: "Широко по прекордію",
    maneuver: "Менший рестриктивний дефект може звучати гучніше.",
    cycle: "S1 — █████ — S2",
    accTrack: "Ventricular Septal Defect",
    recordings: [
      { src: "assets/audio/acc/17-ventricular-septal-defect.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "pda",
    title: "Відкрита артеріальна протока",
    short: "PDA",
    group: "Вроджені вади дорослих",
    timing: "Безперервний систоло-діастолічний шум",
    hallmark: "«Машинний» шум під лівою ключицею, максимальний навколо S2.",
    site: "pulmonic",
    position: "Лежачи або сидячи",
    radiation: "Ліва підключична ділянка, спина",
    maneuver: "Визначте безперервність через S2.",
    cycle: "S1 — ◢████ S2 ███▃ —",
    accTrack: "Patent Ductus Arteriosus",
    recordings: [
      { src: "assets/audio/acc/18-patent-ductus-arteriosus.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "s3",
    title: "Третій тон серця",
    short: "S3",
    group: "Додаткові тони",
    timing: "Рання діастола, одразу після S2",
    hallmark: "Низькочастотний тон швидкого наповнення шлуночка; у дорослого часто вказує на перевантаження об’ємом.",
    site: "mitral",
    position: "Лівий бік, дзвін стетоскопа",
    radiation: "Немає",
    maneuver: "Слухайте ритм «шлуночковий галоп» на видиху.",
    cycle: "S1 — S2 · S3",
    accTrack: "Third Heart Sound",
    recordings: [
      { src: "assets/audio/acc/19-third-heart-sound.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "rub",
    title: "Шум тертя перикарда",
    short: "Pericardial rub",
    group: "Перикард",
    timing: "Одно-, дво- або трифазний скребучий звук",
    hallmark: "Поверхневий високочастотний звук, що змінюється з положенням тіла й натиском стетоскопа.",
    site: "tricuspid",
    position: "Сидячи, нахил уперед",
    radiation: "Зазвичай локальна",
    maneuver: "Найкраще біля нижнього лівого краю грудини на видиху.",
    cycle: "▧ S1 ▧ S2 ▧",
    accTrack: "Pericardial Friction Rubs",
    recordings: [
      { src: "assets/audio/acc/20-pericardial-friction-rubs.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "s3-s4",
    title: "Поєднання третього і четвертого тонів",
    short: "S3 + S4",
    group: "Додаткові тони",
    timing: "S3 після S2 і S4 перед S1",
    hallmark: "Чотиричленний ритм; при тахікардії S3 і S4 можуть зливатися в сумаційний галоп.",
    site: "mitral",
    position: "Лівий бік, дзвін стетоскопа",
    radiation: "Немає",
    maneuver: "Спершу ідентифікуйте S1/S2, потім прив’яжіть додаткові тони до діастоли.",
    cycle: "S4 · S1 — S2 · S3",
    accTrack: "Combined Third and Fourth Sound",
    recordings: [
      { src: "assets/audio/acc/21-combined-third-fourth-sound.mp3", source: "ACC Heart Songs", label: "Навчальний трек ACC" }
    ]
  },
  {
    id: "multivalvular",
    title: "Багатоклапанна вада",
    short: "AS + AR + MR + MS",
    group: "Комбіновані вади",
    timing: "Кілька систолічних і діастолічних компонентів",
    hallmark: "Складний реальний запис: визначайте фазу, найгучнішу точку та іррадіацію кожного компонента.",
    site: "aortic",
    position: "Порівняння аортальної точки й верхівки",
    radiation: "Залежить від домінуючої вади",
    maneuver: "Не намагайтеся назвати все з першого прослуховування; розкладіть звук на фази.",
    cycle: "S1 — █◢██◣ — S2 — █▆▃▂",
    recordings: [
      { src: "assets/audio/bmd/MD_001_sup_Aor.wav", source: "BMD-HS", label: "Аортальна точка · лежачи" },
      { src: "assets/audio/bmd/MD_001_sit_Mit.wav", source: "BMD-HS", label: "Верхівка · сидячи" }
    ]
  }
];

window.AUSCULTATION_SOURCES = {
  bmd: {
    name: "BMD-HS Dataset",
    url: "https://github.com/sani002/BMD-HS-Dataset",
    license: "CC BY-NC-ND 4.0",
    note: "Оригінальні WAV без редагування. Відібрані записи пацієнтів віком 20+ років."
  },
  acc: {
    name: "ACC Heart Songs for Institutions",
    url: "https://learn.acc.org/Public/Catalog/Details.aspx?id=hDDYj7FmPozCg0TTYgjNaA%3D%3D",
    license: "Письмовий дозвіл для навчальної системи інтернів Інституту Амосова",
    note: "Треки підключаються з локального пакета ACC; назви та порядок збережено."
  }
};
