const DOT_CLASS = 'mcq-dot-solver-dot';

const COLORS = {
  correct: '#22c55e',
  wrongOrder: ['#ef4444', '#3b82f6', '#ec4899']
};

const QUESTION_SELECTORS = ['.quizquestion', '.question', 'h1', 'h2'];
const OPTION_SELECTORS = ['.quizanswer', 'label', 'li', 'button'];

function normalizeText(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function isVisible(el) {
  if (!el || !(el instanceof HTMLElement)) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function getVisibleText(el) {
  return normalizeText(el?.innerText || el?.textContent || '');
}

function uniqueByText(elements) {
  const seen = new Set();
  const result = [];
  for (const el of elements) {
    const t = getVisibleText(el);
    if (!t || seen.has(t)) continue;
    seen.add(t);
    result.push(el);
  }
  return result;
}

function findQuestionElement() {
  const candidates = QUESTION_SELECTORS
    .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
    .filter((el) => isVisible(el));

  const ranked = candidates
    .map((el) => ({ el, text: getVisibleText(el) }))
    .filter(({ text }) => text.length > 10)
    .sort((a, b) => b.text.length - a.text.length);

  return ranked[0]?.el || null;
}

function findOptionElements(questionEl) {
  const scope = questionEl?.closest('form, section, article, main, div') || document.body;

  const scoped = OPTION_SELECTORS
    .flatMap((selector) => Array.from(scope.querySelectorAll(selector)))
    .filter((el) => isVisible(el));

  let options = uniqueByText(scoped).filter((el) => {
    const text = getVisibleText(el);
    return text.length >= 1 && text.length <= 400;
  });

  if (options.length < 4) {
    const global = OPTION_SELECTORS
      .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
      .filter((el) => isVisible(el));

    options = uniqueByText(global).filter((el) => {
      const text = getVisibleText(el);
      return text.length >= 1 && text.length <= 400;
    });
  }

  return options.slice(0, 4);
}

function removeOldDots(root = document) {
  root.querySelectorAll(`.${DOT_CLASS}`).forEach((dot) => dot.remove());
}

function colorForOption(optionIdx, correctIdx) {
  if (optionIdx === correctIdx) return COLORS.correct;

  const wrongsBefore = Array.from({ length: optionIdx }, (_, i) => i).filter((i) => i !== correctIdx).length;
  return COLORS.wrongOrder[Math.min(wrongsBefore, COLORS.wrongOrder.length - 1)];
}

function addDot(optionEl, color) {
  const dot = document.createElement('span');
  dot.className = DOT_CLASS;
  dot.style.display = 'inline-block';
  dot.style.width = '10px';
  dot.style.height = '10px';
  dot.style.borderRadius = '50%';
  dot.style.backgroundColor = color;
  dot.style.marginRight = '7px';
  dot.style.verticalAlign = 'middle';
  dot.style.flex = '0 0 auto';

  const computed = window.getComputedStyle(optionEl);
  if (computed.display === 'flex' || computed.display === 'inline-flex') {
    optionEl.insertBefore(dot, optionEl.firstChild);
  } else {
    optionEl.prepend(dot);
  }
}

async function solveAndInject() {
  const questionEl = findQuestionElement();
  if (!questionEl) return;

  const optionEls = findOptionElements(questionEl);
  if (optionEls.length !== 4) return;

  const question = getVisibleText(questionEl);
  const options = optionEls.map((el) => getVisibleText(el));
  if (!question || options.some((x) => !x)) return;

  const response = await chrome.runtime.sendMessage({
    type: 'MCQ_SOLVE_REQUEST',
    payload: { question, options }
  });

  if (!response?.ok || !response.answer) return;

  const correctIdx = 'ABCD'.indexOf(response.answer);
  if (correctIdx < 0) return;

  removeOldDots();
  optionEls.forEach((el, idx) => {
    addDot(el, colorForOption(idx, correctIdx));
  });
}

window.addEventListener('MCQ_DOT_SOLVE_TRIGGER', () => {
  solveAndInject().catch(() => {});
});

const observer = new MutationObserver(() => {
  // Keeps extension resilient on SPA pages; no-op by design.
});
observer.observe(document.documentElement, { childList: true, subtree: true });
