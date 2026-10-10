// test-fresh-tab.mjs
async function run() {
  // Create a brand new target tab via CDP
  const newTargetRes = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/visualizer/caesar/', { method: 'PUT' });
  const page = await newTargetRes.json();
  console.log('Created new tab:', page.id, page.webSocketDebuggerUrl);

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

  const logs = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = msg.params.args.map(a => a.value !== undefined ? a.value : (a.description ?? JSON.stringify(a)));
      console.log('[BROWSER CONSOLE]', msg.params.type, ...args);
      logs.push({ type: msg.params.type, args });
    } else if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[BROWSER EXCEPTION]', msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
      logs.push({ exception: msg.params.exceptionDetails });
    } else if (msg.id && pending.has(msg.id)) {
      const { resolve } = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg.result);
    }
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');

  // Wait 4 seconds for page load and auto-compute
  await new Promise(r => setTimeout(r, 4000));

  const pageState = await send('Runtime.evaluate', {
    expression: `(() => {
      const textarea = document.querySelector('textarea');
      const keyInput = document.querySelector('input[type="text"]');
      const outputDiv = document.querySelector('div.font-mono');
      const errBox = document.querySelector('[role="alert"]');
      return {
        url: window.location.href,
        inputVal: textarea?.value,
        keyVal: keyInput?.value,
        output: outputDiv?.innerText,
        error: errBox?.innerText,
        bodyTextSnippet: document.body.innerText.slice(0, 300)
      };
    })()`,
    returnByValue: true
  });

  console.log('Fresh page state:', JSON.stringify(pageState.result.value, null, 2));

  // Close tab
  await fetch(`http://127.0.0.1:9222/json/close/${page.id}`);
  ws.close();
}

run().catch(console.error);
