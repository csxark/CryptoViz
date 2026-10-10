// scripts/inspect-inputs.mjs
async function test() {
  const newTargetRes = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/visualizer/caesar/', { method: 'PUT' });
  const page = await newTargetRes.json();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  const pending = new Map();
  const send = (method, params = {}) => new Promise(res => {
    const msgId = id++;
    pending.set(msgId, res);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  ws.onmessage = (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Runtime.consoleAPICalled') {
      console.log('[BROWSER CONSOLE]', d.params.type, d.params.args.map(a => a.value ?? a.description).join(' '));
    }
    if (d.method === 'Runtime.exceptionThrown') {
      console.error('[BROWSER EXCEPTION]', d.params.exceptionDetails?.text, d.params.exceptionDetails?.exception?.description);
    }
    if (d.id && pending.has(d.id)) {
      const res = pending.get(d.id);
      pending.delete(d.id);
      res(d.result);
    }
  };

  await send('Runtime.enable');

  const startTime = Date.now();
  const timeoutMs = 10000;
  let ready = false;
  while (Date.now() - startTime < timeoutMs) {
    const check = await send('Runtime.evaluate', {
      expression: 'Boolean(document.querySelector("textarea") && document.querySelector("input[aria-label=\\"Cryptographic key or shift\\"]"))',
      returnByValue: true
    });
    if (check.result?.value) {
      ready = true;
      break;
    }
    await new Promise(r => setTimeout(r, 200));
  }
  if (!ready) {
    console.warn('Timed out waiting for expected input elements');
  }

  const inputs = await send('Runtime.evaluate', {
    expression: `(() => {
      return Array.from(document.querySelectorAll('input, textarea')).map(el => ({
        tag: el.tagName,
        id: el.id,
        type: el.type,
        placeholder: el.placeholder,
        value: el.value,
        ariaLabel: el.getAttribute('aria-label')
      }));
    })()`,
    returnByValue: true
  });

  console.log('All inputs:', JSON.stringify(inputs.result.value, null, 2));
  await fetch('http://127.0.0.1:9222/json/close/' + page.id);
  ws.close();
}
test();
