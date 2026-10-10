// record-hydration.mjs
async function run() {
  const newTargetRes = await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' });
  const page = await newTargetRes.json();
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

  await new Promise(r => ws.onopen = r);

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = msg.params.args.map(a => a.value !== undefined ? a.value : (a.description ?? JSON.stringify(a)));
      console.log('[CONSOLE]', msg.params.type, ...args);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[EXCEPTION]', msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || msg.params.exceptionDetails);
    } else if (msg.id && pending.has(msg.id)) {
      const { resolve } = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg.result);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  console.log('Navigating to http://localhost:3000/visualizer/caesar/ ...');
  await send('Page.navigate', { url: 'http://localhost:3000/visualizer/caesar/' });

  // Wait 6 seconds
  await new Promise(r => setTimeout(r, 6000));

  const checkHydration = await send('Runtime.evaluate', {
    expression: `(() => {
      return {
        hasCipherState: !!window.__CIPHER_STATE__,
        cipherState: window.__CIPHER_STATE__,
        nextError: document.querySelector('nextjs-portal')?.shadowRoot?.innerHTML || null,
        bodyLen: document.body.innerHTML.length
      };
    })()`,
    returnByValue: true
  });

  console.log('Hydration check:', JSON.stringify(checkHydration.result.value, null, 2));

  await fetch(`http://127.0.0.1:9222/json/close/${page.id}`);
  ws.close();
}
run();
