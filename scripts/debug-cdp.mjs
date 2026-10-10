// debug-cdp.mjs
async function run() {
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const page = targets.find(t => t.url && t.url.includes('caesar') && t.type === 'page');
  if (!page) {
    console.error('No matching Caesar page found among CDP targets.');
    process.exit(1);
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

  console.log('Connected to CDP');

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

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  console.log('Reloading page...');
  await send('Page.reload');

  // Wait 5 seconds
  await new Promise(r => setTimeout(r, 5000));

  const check = await send('Runtime.evaluate', {
    expression: `(() => {
      return {
        url: window.location.href,
        inputVal: document.querySelector('textarea')?.value,
        keyVal: document.querySelector('input[type="text"]')?.value,
        output: document.querySelector('div.font-mono')?.innerText,
        error: document.querySelector('[role="alert"]')?.innerText
      };
    })()`,
    returnByValue: true
  });

  console.log('Page check after reload:', JSON.stringify(check.result.value, null, 2));

  ws.close();
}

run().catch(console.error);
