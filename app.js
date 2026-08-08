(() => {
  "use strict";

  const bank = window.QUESTION_BANK || [];
  const state = { index: 0, score: 0, answered: false, selected: null, log: [] };
  const els = Object.fromEntries([
    "progressMetric", "scoreMetric", "progressBar", "questionView", "resultView",
    "sourceBadge", "topicLabel", "questionEyebrow", "questionText", "answers",
    "feedback", "feedbackIcon", "feedbackTitle", "feedbackNote", "nextButton",
    "railCorrect", "railAnswered", "railAccuracy", "sessionLog", "finalScore",
    "finalMessage", "resetButton", "headerResetButton"
  ].map(id => [id, document.getElementById(id)]));

  function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i += 1) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
    return value >>> 0;
  }

  function shuffledOptions(question) {
    return question.options
      .map((value, originalIndex) => ({ value, originalIndex, order: hash(`${question.id}-${value}`) }))
      .sort((a, b) => a.order - b.order || a.originalIndex - b.originalIndex);
  }

  function renderQuestion() {
    const question = bank[state.index];
    state.answered = false;
    state.selected = null;
    els.progressMetric.textContent = `${state.index + 1} / ${bank.length}`;
    els.scoreMetric.textContent = String(state.score);
    els.progressBar.style.transform = `scaleX(${state.index / bank.length})`;
    els.sourceBadge.textContent = question.source;
    els.sourceBadge.classList.toggle("added", question.source === "Додано");
    els.topicLabel.textContent = question.topic;
    els.questionEyebrow.textContent = `ПИТАННЯ ${String(question.id).padStart(3, "0")}`;
    els.questionText.textContent = question.question;
    els.feedback.hidden = true;
    els.feedback.className = "feedback";
    els.nextButton.disabled = true;
    els.nextButton.innerHTML = state.index === bank.length - 1 ? "Завершити тест <span aria-hidden=\"true\">→</span>" : "Наступне питання <span aria-hidden=\"true\">→</span>";
    els.answers.replaceChildren();

    shuffledOptions(question).forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer-button";
      button.type = "button";
      button.dataset.value = option.value;
      button.setAttribute("aria-label", `Варіант ${index + 1}: ${option.value}`);
      const key = document.createElement("span");
      key.className = "answer-key";
      key.textContent = String(index + 1);
      const label = document.createElement("span");
      label.className = "answer-label";
      label.textContent = option.value;
      button.append(key, label);
      button.addEventListener("click", () => answer(option.value));
      els.answers.append(button);
    });
    updateRail();
  }

  function answer(value) {
    if (state.answered) return;
    const question = bank[state.index];
    const isCorrect = value === question.correct;
    state.answered = true;
    state.selected = value;
    if (isCorrect) state.score += 1;
    state.log.unshift({ id: question.id, topic: question.topic, correct: isCorrect });
    state.log = state.log.slice(0, 6);

    [...els.answers.children].forEach(button => {
      button.disabled = true;
      const buttonValue = button.dataset.value;
      if (buttonValue === question.correct) button.classList.add("correct");
      else if (buttonValue === value) button.classList.add("incorrect");
      else button.classList.add("muted");
    });

    els.feedback.hidden = false;
    els.feedback.classList.toggle("incorrect", !isCorrect);
    els.feedbackIcon.textContent = isCorrect ? "✓" : "×";
    els.feedbackTitle.textContent = isCorrect ? "Правильно" : `Правильна відповідь: ${question.correct}`;
    els.feedbackNote.textContent = question.note;
    els.nextButton.disabled = false;
    els.scoreMetric.textContent = String(state.score);
    updateResetAvailability();
    updateRail();
  }

  function updateResetAvailability() {
    els.headerResetButton.disabled = state.index === 0 && !state.answered && state.score === 0 && state.log.length === 0;
  }

  function updateRail() {
    const answeredCount = state.index + (state.answered ? 1 : 0);
    els.railCorrect.textContent = String(state.score);
    els.railAnswered.textContent = String(answeredCount);
    els.railAccuracy.textContent = answeredCount ? `${Math.round((state.score / answeredCount) * 100)}%` : "—";
    els.sessionLog.replaceChildren();
    if (!state.log.length) {
      const empty = document.createElement("li");
      empty.className = "empty-log";
      empty.textContent = "Журнал заповниться після першої відповіді.";
      els.sessionLog.append(empty);
      return;
    }
    state.log.forEach(entry => {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "log-number";
      number.textContent = `#${String(entry.id).padStart(3, "0")}`;
      const topic = document.createElement("span");
      topic.className = "log-topic";
      topic.textContent = entry.topic;
      const status = document.createElement("span");
      status.className = `log-state ${entry.correct ? "good" : "bad"}`;
      status.textContent = entry.correct ? "✓" : "×";
      item.append(number, topic, status);
      els.sessionLog.append(item);
    });
  }

  function advance() {
    if (!state.answered) return;
    if (state.index >= bank.length - 1) {
      showResult();
      return;
    }
    state.index += 1;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showResult() {
    const percent = Math.round((state.score / bank.length) * 100);
    els.questionView.hidden = true;
    els.resultView.hidden = false;
    els.finalScore.textContent = String(state.score);
    els.finalMessage.textContent = percent >= 85
      ? `Точність ${percent}%. Відмінний результат — переходьте до повторення окремих клінічних тем.`
      : percent >= 70
        ? `Точність ${percent}%. Добра база; варто повторити питання, де були помилки.`
        : `Точність ${percent}%. Пройдіть шпаргалку й повторіть тренажер ще раз.`;
    els.progressMetric.textContent = `${bank.length} / ${bank.length}`;
    els.progressBar.style.transform = "scaleX(1)";
    updateResetAvailability();
    els.resetButton.focus();
  }

  function reset() {
    state.index = 0;
    state.score = 0;
    state.answered = false;
    state.selected = null;
    state.log = [];
    els.questionView.hidden = false;
    els.resultView.hidden = true;
    renderQuestion();
    updateResetAvailability();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function requestReset() {
    const hasProgress = state.index > 0 || state.answered || state.score > 0 || state.log.length > 0;
    if (!hasProgress) return;
    if (window.confirm("Скинути поточний результат і повернутися до першого питання?")) reset();
  }

  els.nextButton.addEventListener("click", advance);
  els.resetButton.addEventListener("click", reset);
  els.headerResetButton.addEventListener("click", requestReset);
  document.addEventListener("keydown", event => {
    if (!els.resultView.hidden && (event.key === "Enter" || event.key === " ")) return;
    if (!state.answered && ["1", "2", "3"].includes(event.key)) {
      els.answers.children[Number(event.key) - 1]?.click();
    } else if (state.answered && event.key === "Enter") {
      advance();
    }
  });

  window.__cardioTrainer = { state, bank, answer, advance, reset, requestReset, shuffledOptions };

  if (bank.length !== 160) {
    document.body.innerHTML = `<main style="padding:2rem;color:#ef5350;font-family:monospace">Помилка банку: очікувалося 160 питань, знайдено ${bank.length}.</main>`;
    throw new Error(`Expected 160 questions, got ${bank.length}`);
  }
  renderQuestion();
})();
