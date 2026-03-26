const API_CONFIG = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4.1-mini',
  apiKey: 'REPLACE_WITH_API_KEY'
};

async function triggerSolveOnActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) return;

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.dispatchEvent(new CustomEvent('MCQ_DOT_SOLVE_TRIGGER'));
    }
  });
}

chrome.action.onClicked.addListener(async () => {
  await triggerSolveOnActiveTab();
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'solve-mcq') return;
  await triggerSolveOnActiveTab();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'MCQ_SOLVE_REQUEST') return;

  (async () => {
    if (!API_CONFIG.apiKey || API_CONFIG.apiKey.includes('REPLACE_WITH_API_KEY')) {
      sendResponse({ ok: false });
      return;
    }

    const { question, options } = message.payload || {};
    if (!question || !Array.isArray(options) || options.length !== 4) {
      sendResponse({ ok: false });
      return;
    }

    const prompt = `You are an MCQ answering engine. Return only one uppercase letter: A, B, C, or D.\n\nQuestion: ${question}\nA) ${options[0]}\nB) ${options[1]}\nC) ${options[2]}\nD) ${options[3]}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2800);

    try {
      const res = await fetch(API_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_CONFIG.apiKey}`
        },
        body: JSON.stringify({
          model: API_CONFIG.model,
          temperature: 0,
          max_tokens: 1,
          messages: [
            { role: 'system', content: 'Return only one letter: A, B, C, or D.' },
            { role: 'user', content: prompt }
          ]
        }),
        signal: controller.signal
      });

      if (!res.ok) {
        sendResponse({ ok: false });
        return;
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim()?.toUpperCase() || '';
      const answer = /^[ABCD]$/.test(text) ? text : null;

      sendResponse({ ok: Boolean(answer), answer });
    } catch {
      sendResponse({ ok: false });
    } finally {
      clearTimeout(timeout);
    }
  })();

  return true;
});
