// test-browser-state.mjs
async function run() {
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const page = targets.find(t => t.url && t.url.includes('caesar') && t.type === 'page');
  if (!page) {
    console.error('No matching Caesar page target found.');
    return;
  }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 1;
  const pending = new Map();

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = msg.params.args.map(a => a.value !== undefined ? a.value : (a.description ?? JSON.stringify(a)));
      console.log('[BROWSER CONSOLE]', msg.params.type, ...args);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[BROWSER EXCEPTION]', msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
    } else if (msg.id && pending.has(msg.id)) {
      const { resolve } = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg.result);
    }
  };

  await send('Runtime.enable');
  await send('Log.enable');

  // Let's inspect everything in the DOM and trigger a click on Encrypt or Run
  const evalResult = await send('Runtime.evaluate', {
    expression: `(() => {
      const textarea = document.querySelector('textarea');
      const keyInput = document.querySelector('input[type="text"]');
      const runBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Compute') || b.innerText.includes('Encrypt') || b.innerText.includes('Run'));
      const outputDiv = document.querySelector('div.font-mono');
      const allText = document.body.innerText;
      return {
        url: window.location.href,
        input: textarea?.value,
        key: keyInput?.value,
        hasRunBtn: !!runBtn,
        runBtnText: runBtn?.innerText,
        output: outputDiv?.innerText,
        hasError: allText.includes('Execution Error')
      };
    })()`,
    returnByValue: true
  });

  console.log('Current state:', evalResult.result.value);

  // Now click the Run Computation button
  console.log('\n--- Triggering Run Computation button click ---');
  await send('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.innerText.includes('Run Computation'));
      if (btn) {
        console.log('Clicking button:', btn.innerText);
        btn.click();
      } else {
        console.log('No Run Computation button found');
      }
    })()`
  });

  // Wait 3 seconds
  await new Promise(r => setTimeout(r, 3000));

  const afterClick = await send('Runtime.evaluate', {
    expression: `(() => {
      const outputDiv = document.querySelector('div.font-mono');
      const allText = document.body.innerText;
      return {
        output: outputDiv?.innerText,
        hasError: allText.includes('Execution Error'),
        executionErrorSnippet: allText.includes('Execution Error') ? allText.slice(allText.indexOf('Execution Error'), allText.indexOf('Execution Error') + 200) : null
      };
    })()`,
    returnByValue: true
  });

  console.log('After click state:', afterClick.result.value);

  ws.close();
}

run().catch(console.error);
