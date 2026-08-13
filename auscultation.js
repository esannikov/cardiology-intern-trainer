(() => {
  "use strict";

  const cases = window.AUSCULTATION_CASES || [];
  const groupOrder = window.AUSCULTATION_GROUP_ORDER || [];
  const clinicalSources = window.AUSCULTATION_CLINICAL_SOURCES || {};
  const ukrainianCollator = new Intl.Collator("uk", { numeric: true, sensitivity: "base" });
  const siteLabels = {
    aortic: "Аортальна точка",
    pulmonic: "Точка легеневої артерії",
    erb: "Точка Ерба · III–IV міжребер’я зліва",
    tricuspid: "Трикуспідальна точка",
    mitral: "Мітральна точка / верхівка"
  };
  const els = Object.fromEntries([
    "atlasView", "examView", "conditionList", "conditionSelect", "readyCount",
    "caseGroup", "sourceStatus", "caseShort", "caseTitle", "caseTiming",
    "recordingSelect", "waveform", "timeReadout", "playButton", "playIcon",
    "playLabel", "scrubber", "audioNotice", "repeatButton", "audioPlayer",
    "caseHallmark", "recognitionCues", "caseConfirm", "caseDifferentiate",
    "recognitionDetails", "caseTechnique", "casePitfall", "caseSources",
    "cyclePattern", "activeSiteLabel", "casePosition", "caseRadiation",
    "caseManeuver", "examStart", "examQuestion", "examResult",
    "startExamButton", "examProgress", "examScore", "examVisual", "examWaveform",
    "examSite", "examPlayButton", "examAnswers", "examFeedback", "nextExamButton",
    "examAudio", "examFinalScore", "examFinalMessage", "restartExamButton", "resetExamButton"
  ].map(id => [id, document.getElementById(id)]));

  const waveCache = new Map();
  const availability = new Map();
  const atlasState = { caseIndex: 0, recordingIndex: 0, wave: null };
  const examState = { mode: "guided", items: [], index: 0, score: 0, answered: false, wave: null, clipEnd: null };

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  function stableShuffle(items, seed = Date.now()) {
    let value = seed >>> 0;
    return items.map(item => {
      value = Math.imul(value ^ (value >>> 15), 1 | value);
      value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
      return { item, order: ((value ^ (value >>> 14)) >>> 0) / 4294967296 };
    }).sort((a, b) => a.order - b.order).map(entry => entry.item);
  }

  function caseHasBuiltInAudio(item) {
    return item.recordings.some(recording => !recording.optional);
  }

  async function probeOptionalAudio() {
    const optional = cases.flatMap(item => item.recordings.filter(recording => recording.optional));
    await Promise.all(optional.map(async recording => {
      try {
        const response = await fetch(recording.src, { method: "HEAD", cache: "no-store" });
        availability.set(recording.src, response.ok);
      } catch {
        availability.set(recording.src, false);
      }
    }));
    renderConditionNavigation();
    renderCase(atlasState.caseIndex, false);
  }

  function recordingAvailable(recording) {
    return !recording.optional || availability.get(recording.src) === true;
  }

  function availableRecordings(item) {
    return item.recordings.filter(recordingAvailable);
  }

  function groupedNavigationEntries() {
    const declaredGroups = new Set(groupOrder);
    const fallbackGroups = [...new Set(cases.map(item => item.group))]
      .filter(group => !declaredGroups.has(group))
      .sort(ukrainianCollator.compare);

    return [...groupOrder, ...fallbackGroups].map(group => ({
      group,
      entries: cases
        .map((item, index) => ({ item, index }))
        .filter(entry => entry.item.group === group)
        .sort((a, b) => ukrainianCollator.compare(a.item.title, b.item.title))
    })).filter(section => section.entries.length > 0);
  }

  function renderConditionNavigation() {
    els.conditionList.replaceChildren();
    els.conditionSelect.replaceChildren();
    groupedNavigationEntries().forEach(section => {
      const group = document.createElement("p");
      group.className = "condition-group";
      group.textContent = section.group;
      els.conditionList.append(group);

      const optionGroup = document.createElement("optgroup");
      optionGroup.label = section.group;
      section.entries.forEach(({ item, index }) => {
        const hasAudio = availableRecordings(item).length > 0;
        const navigationShort = item.navigationShort ?? item.short;
        const button = document.createElement("button");
        button.type = "button";
        button.className = `condition-button${navigationShort ? "" : " is-title-only"}${index === atlasState.caseIndex ? " is-active" : ""}`;
        button.dataset.caseIndex = String(index);
        button.setAttribute("aria-pressed", String(index === atlasState.caseIndex));
        button.innerHTML = `${navigationShort ? `<span class="condition-code">${navigationShort}</span>` : ""}<span class="condition-name">${item.title}</span><span class="availability-dot${hasAudio ? "" : " pending"}" title="${hasAudio ? "Аудіо доступне" : "ACC-файл ще не імпортовано"}"></span>`;
        button.addEventListener("click", () => renderCase(index));
        els.conditionList.append(button);

        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `${navigationShort ? `${navigationShort} — ` : ""}${item.title}${hasAudio ? "" : " · очікує файл"}`;
        option.selected = index === atlasState.caseIndex;
        optionGroup.append(option);
      });
      els.conditionSelect.append(optionGroup);
    });
    const readyCases = cases.filter(item => availableRecordings(item).length > 0).length;
    const readyTracks = cases.reduce((sum, item) => sum + availableRecordings(item).length, 0);
    els.readyCount.textContent = `${readyTracks} записів / ${readyCases} патернів`;
  }

  function syncConditionSelection() {
    els.conditionList.querySelectorAll(".condition-button").forEach(button => {
      const active = Number(button.dataset.caseIndex) === atlasState.caseIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    els.conditionSelect.value = String(atlasState.caseIndex);
  }

  function stopAudio(audio) {
    audio.pause();
    audio.currentTime = 0;
  }

  function renderCase(index, scroll = true) {
    stopAudio(els.audioPlayer);
    atlasState.caseIndex = index;
    atlasState.recordingIndex = 0;
    atlasState.wave = null;
    const item = cases[index];
    els.caseGroup.textContent = item.group;
    els.caseShort.textContent = item.short;
    els.caseTitle.textContent = item.title;
    els.caseTiming.textContent = item.timing;
    els.caseHallmark.textContent = item.hallmark;
    els.recognitionCues.replaceChildren(...item.listenFor.map(cue => {
      const listItem = document.createElement("li");
      listItem.textContent = cue;
      return listItem;
    }));
    els.caseConfirm.textContent = item.confirm;
    els.caseDifferentiate.textContent = item.differentiate;
    els.caseTechnique.textContent = item.technique;
    els.casePitfall.textContent = item.pitfall;
    els.caseSources.replaceChildren(...item.sourceKeys.map(key => {
      const source = clinicalSources[key];
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = source.label;
      return link;
    }));
    els.recognitionDetails.open = false;
    els.cyclePattern.textContent = item.cycle;
    els.activeSiteLabel.textContent = siteLabels[item.site];
    els.casePosition.textContent = item.position;
    els.caseRadiation.textContent = item.radiation;
    els.caseManeuver.textContent = item.maneuver;
    document.querySelectorAll(".site-point").forEach(point => point.classList.toggle("is-active", point.dataset.site === item.site));

    els.recordingSelect.replaceChildren();
    const recordings = item.recordings;
    recordings.forEach((recording, recordingIndex) => {
      const enabled = recordingAvailable(recording);
      const option = document.createElement("option");
      option.value = String(recordingIndex);
      option.disabled = !enabled;
      option.textContent = `${recording.source} · ${recording.label}${enabled ? "" : " · файл не імпортовано"}`;
      els.recordingSelect.append(option);
    });
    const firstAvailableIndex = recordings.findIndex(recordingAvailable);
    if (firstAvailableIndex >= 0) {
      els.recordingSelect.value = String(firstAvailableIndex);
      selectRecording(firstAvailableIndex);
      els.sourceStatus.textContent = item.accTrack && recordings.some(recording => recording.source === "ACC Heart Songs" && recordingAvailable(recording)) ? "BMD + ACC ДОСТУПНІ" : "АУДІО ГОТОВЕ";
      els.sourceStatus.classList.remove("pending");
    } else {
      els.audioPlayer.removeAttribute("src");
      els.sourceStatus.textContent = "ОЧІКУЄ ACC-ФАЙЛ";
      els.sourceStatus.classList.add("pending");
      els.playButton.disabled = true;
      els.scrubber.disabled = true;
      els.audioNotice.textContent = "Картка готова; потрібен імпорт ліцензованого ACC-треку.";
      drawPlaceholder(els.waveform, "ACC AUDIO / ФАЙЛ ЩЕ НЕ ІМПОРТОВАНО");
    }
    syncConditionSelection();
    if (scroll && window.innerWidth < 761) document.querySelector(".sound-console").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectRecording(recordingIndex) {
    const item = cases[atlasState.caseIndex];
    const recording = item.recordings[recordingIndex];
    if (!recording || !recordingAvailable(recording)) return;
    stopAudio(els.audioPlayer);
    atlasState.recordingIndex = recordingIndex;
    atlasState.wave = null;
    els.audioPlayer.src = recording.src;
    els.playButton.disabled = false;
    els.scrubber.disabled = false;
    els.playIcon.textContent = "▶";
    els.playLabel.textContent = "Слухати";
    els.audioNotice.textContent = `${recording.source} · ${recording.label}`;
    els.timeReadout.textContent = "00:00 / 00:00";
    loadWaveform(recording.src, els.waveform).then(wave => {
      atlasState.wave = wave;
      drawWave(els.waveform, wave, 0);
    }).catch(() => drawPlaceholder(els.waveform, "ФОРМА ХВИЛІ НЕДОСТУПНА · АУДІО МОЖНА СЛУХАТИ"));
  }

  async function loadWaveform(src, canvas) {
    if (waveCache.has(src)) return waveCache.get(src);
    drawPlaceholder(canvas, "ДЕКОДУВАННЯ АУДІОСИГНАЛУ…");
    const response = await fetch(src);
    if (!response.ok) throw new Error(`Audio ${response.status}`);
    const buffer = await response.arrayBuffer();
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const decoded = await context.decodeAudioData(buffer.slice(0));
    const channel = decoded.getChannelData(0);
    const width = Math.min(1600, Math.max(600, canvas.width));
    const block = Math.max(1, Math.floor(channel.length / width));
    const points = [];
    for (let x = 0; x < width; x += 1) {
      let min = 1;
      let max = -1;
      const start = x * block;
      const end = Math.min(channel.length, start + block);
      for (let i = start; i < end; i += 1) {
        const sample = channel[i];
        if (sample < min) min = sample;
        if (sample > max) max = sample;
      }
      points.push([min, max]);
    }
    await context.close();
    waveCache.set(src, points);
    return points;
  }

  function canvasContext(canvas) {
    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawPlaceholder(canvas, label) {
    const { ctx, width, height } = canvasContext(canvas);
    ctx.strokeStyle = "rgba(162,78,49,.18)";
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.fillStyle = "#6b6d65";
    ctx.font = "600 18px IBM Plex Sans Local, IBM Plex Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, width / 2, height / 2 - 16);
  }

  function drawWave(canvas, points, progress = 0) {
    if (!points?.length) return;
    const { ctx, width, height } = canvasContext(canvas);
    const middle = height / 2;
    const amplitude = height * .43;
    const step = width / points.length;
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = "#a24e31";
    ctx.shadowColor = "rgba(162,78,49,.18)";
    ctx.shadowBlur = 2;
    ctx.beginPath();
    points.forEach(([min, max], index) => {
      const x = index * step;
      ctx.moveTo(x, middle + min * amplitude);
      ctx.lineTo(x, middle + max * amplitude);
    });
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (progress > 0) {
      const x = Math.min(width, Math.max(0, width * progress));
      ctx.fillStyle = "rgba(83,96,68,.11)";
      ctx.fillRect(0, 0, x, height);
      ctx.strokeStyle = "#536044";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }

  function updateAtlasPlayback() {
    const audio = els.audioPlayer;
    const progress = audio.duration ? audio.currentTime / audio.duration : 0;
    els.scrubber.value = String(Math.round(progress * 1000));
    els.timeReadout.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    if (atlasState.wave) drawWave(els.waveform, atlasState.wave, progress);
  }

  function toggleAtlasAudio() {
    if (!els.audioPlayer.src) return;
    if (els.audioPlayer.paused) els.audioPlayer.play().catch(() => { els.audioNotice.textContent = "Браузер не дозволив відтворення. Натисніть ще раз."; });
    else els.audioPlayer.pause();
  }

  function availableExamItems() {
    return cases.flatMap(item => availableRecordings(item).map(recording => ({ case: item, recording })));
  }

  function buildExam() {
    const items = availableExamItems();
    const byCase = new Map();
    stableShuffle(items).forEach(item => { if (!byCase.has(item.case.id)) byCase.set(item.case.id, item); });
    examState.items = stableShuffle([...byCase.values()]).slice(0, Math.min(10, byCase.size));
    examState.index = 0;
    examState.score = 0;
    examState.answered = false;
    els.examStart.hidden = true;
    els.examResult.hidden = true;
    els.examQuestion.hidden = false;
    els.examQuestion.classList.toggle("is-blind", examState.mode === "blind");
    renderExamQuestion();
  }

  function renderExamQuestion() {
    stopAudio(els.examAudio);
    examState.answered = false;
    examState.wave = null;
    examState.clipEnd = null;
    const item = examState.items[examState.index];
    if (!item) return showExamResult();
    els.examProgress.textContent = `ВИПАДОК ${String(examState.index + 1).padStart(2, "0")} / ${String(examState.items.length).padStart(2, "0")}`;
    els.examScore.textContent = String(examState.score);
    els.examSite.textContent = examState.mode === "blind" ? "Локалізацію приховано · режим «лише звук»" : siteLabels[item.case.site];
    els.examFeedback.hidden = true;
    els.examFeedback.className = "exam-feedback";
    els.nextExamButton.disabled = true;
    els.nextExamButton.innerHTML = examState.index === examState.items.length - 1 ? "Завершити екзамен <span aria-hidden=\"true\">→</span>" : "Наступний випадок <span aria-hidden=\"true\">→</span>";
    els.examAudio.src = item.recording.src;
    els.examAnswers.replaceChildren();
    const distractors = stableShuffle(cases.filter(entry => entry.id !== item.case.id)).slice(0, 2);
    stableShuffle([item.case, ...distractors]).forEach((answerCase, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "exam-answer";
      button.dataset.id = answerCase.id;
      button.innerHTML = `<span>${index + 1}</span><span>${answerCase.title}</span>`;
      button.addEventListener("click", () => answerExam(answerCase.id));
      els.examAnswers.append(button);
    });
    if (examState.mode === "guided") {
      loadWaveform(item.recording.src, els.examWaveform).then(wave => {
        examState.wave = wave;
        drawWave(els.examWaveform, wave, 0);
      }).catch(() => drawPlaceholder(els.examWaveform, "ФОРМА ХВИЛІ НЕДОСТУПНА"));
    } else {
      drawPlaceholder(els.examWaveform, "WAVEFORM HIDDEN");
    }
  }

  function playExamAudio() {
    const audio = els.examAudio;
    if (!audio.src) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    const start = audio.duration > 30 ? 8 : 0;
    if (audio.currentTime === 0 || audio.currentTime >= (examState.clipEnd || Infinity)) audio.currentTime = start;
    examState.clipEnd = Math.min(audio.duration || 20, audio.currentTime + 14);
    audio.play().catch(() => {});
  }

  function answerExam(id) {
    if (examState.answered) return;
    examState.answered = true;
    const item = examState.items[examState.index];
    const correct = id === item.case.id;
    if (correct) examState.score += 1;
    els.examScore.textContent = String(examState.score);
    [...els.examAnswers.children].forEach(button => {
      button.disabled = true;
      if (button.dataset.id === item.case.id) button.classList.add("correct");
      else if (button.dataset.id === id) button.classList.add("incorrect");
    });
    els.examFeedback.hidden = false;
    els.examFeedback.classList.toggle("bad", !correct);
    els.examFeedback.innerHTML = `<strong>${correct ? "Правильно" : `Правильна відповідь: ${item.case.title}`}</strong><br>${item.case.hallmark}<span class="feedback-listen"><b>Слуховий ключ:</b> ${item.case.listenFor[0]}</span>`;
    els.nextExamButton.disabled = false;
  }

  function advanceExam() {
    if (!examState.answered) return;
    if (examState.index >= examState.items.length - 1) return showExamResult();
    examState.index += 1;
    renderExamQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showExamResult() {
    stopAudio(els.examAudio);
    els.examQuestion.hidden = true;
    els.examResult.hidden = false;
    els.examFinalScore.textContent = String(examState.score);
    const percent = examState.items.length ? Math.round(examState.score / examState.items.length * 100) : 0;
    els.examFinalMessage.textContent = percent >= 80
      ? `Точність ${percent}%. Слуховий шаблон сформований добре; повторіть складні комбіновані патерни.`
      : `Точність ${percent}%. Поверніться до атласу, прослухайте помилкові патерни й повторіть екзамен.`;
  }

  function resetExam() {
    stopAudio(els.examAudio);
    examState.items = [];
    examState.index = 0;
    examState.score = 0;
    examState.answered = false;
    els.examQuestion.hidden = true;
    els.examResult.hidden = true;
    els.examStart.hidden = false;
  }

  document.querySelectorAll(".module-tab").forEach(tab => tab.addEventListener("click", () => {
    const view = tab.dataset.view;
    document.querySelectorAll(".module-tab").forEach(item => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    els.atlasView.hidden = view !== "atlas";
    els.examView.hidden = view !== "exam";
    if (view === "atlas") stopAudio(els.examAudio);
    else stopAudio(els.audioPlayer);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }));

  document.querySelectorAll(".mode-card").forEach(card => card.addEventListener("click", () => {
    examState.mode = card.dataset.mode;
    document.querySelectorAll(".mode-card").forEach(item => {
      const selected = item === card;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
  }));

  els.conditionSelect.addEventListener("change", () => renderCase(Number(els.conditionSelect.value)));
  els.recordingSelect.addEventListener("change", () => selectRecording(Number(els.recordingSelect.value)));
  els.playButton.addEventListener("click", toggleAtlasAudio);
  els.repeatButton.addEventListener("click", () => {
    const pressed = els.repeatButton.getAttribute("aria-pressed") !== "true";
    els.repeatButton.setAttribute("aria-pressed", String(pressed));
    els.audioPlayer.loop = pressed;
  });
  els.scrubber.addEventListener("input", () => {
    if (els.audioPlayer.duration) els.audioPlayer.currentTime = Number(els.scrubber.value) / 1000 * els.audioPlayer.duration;
  });
  els.audioPlayer.addEventListener("play", () => { els.playIcon.textContent = "❚❚"; els.playLabel.textContent = "Пауза"; });
  els.audioPlayer.addEventListener("pause", () => { els.playIcon.textContent = "▶"; els.playLabel.textContent = "Слухати"; });
  els.audioPlayer.addEventListener("loadedmetadata", updateAtlasPlayback);
  els.audioPlayer.addEventListener("timeupdate", updateAtlasPlayback);
  els.audioPlayer.addEventListener("error", () => {
    els.playButton.disabled = true;
    els.audioNotice.textContent = "Файл запису недоступний. Оберіть інше джерело.";
  });
  els.startExamButton.addEventListener("click", buildExam);
  els.examPlayButton.addEventListener("click", playExamAudio);
  els.nextExamButton.addEventListener("click", advanceExam);
  els.restartExamButton.addEventListener("click", buildExam);
  els.resetExamButton.addEventListener("click", resetExam);
  els.examAudio.addEventListener("timeupdate", () => {
    if (examState.clipEnd && els.examAudio.currentTime >= examState.clipEnd) els.examAudio.pause();
    if (examState.wave && els.examAudio.duration) drawWave(els.examWaveform, examState.wave, els.examAudio.currentTime / els.examAudio.duration);
  });
  document.addEventListener("keydown", event => {
    if (!els.examQuestion.hidden && !examState.answered && ["1", "2", "3"].includes(event.key)) els.examAnswers.children[Number(event.key) - 1]?.click();
    else if (!els.examQuestion.hidden && examState.answered && event.key === "Enter") advanceExam();
  });

  window.__auscultationTrainer = { cases, atlasState, examState, renderCase, buildExam, resetExam, availableExamItems };
  renderConditionNavigation();
  renderCase(0, false);
  probeOptionalAudio();
})();
