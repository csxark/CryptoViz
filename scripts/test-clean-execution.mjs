// test-clean-execution.mjs
async function run() {
  const newTargetRes = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/visualizer/caesar/', { method: 'PUT' });
  const page = await newTargetRes.json();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  const pending = new Map();
  function send(method, params = {}) {
    return new Promise((resolve) => {
      const msgId = id++;
      pending.set(msgId, resolve);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = msg.params.args.map(a => a.value !== undefined ? a.value : (a.description ?? JSON.stringify(a)));
      console.log('[BROWSER CONSOLE]', msg.params.type, ...args);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[BROWSER EXCEPTION]', msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
    } else if (msg.id && pending.has(msg.id)) {
      const resolve = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg.result);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  // Wait 3 seconds
  await new Promise(r => setTimeout(r, 3000));

  console.log('\n--- Clicking Run Computation ---');
  await send('Runtime.evaluate', {
    expression: `(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Run Computation'));
      if (btn) {
        console.log('Found button, clicking...');
        btn.click();
      } else {
        console.log('Button not found');
      }
    })()`
  });

  // Wait 3 seconds
  await new Promise(r => setTimeout(r, 3000));

  const finalCheck = await send('Runtime.evaluate', {
    expression: `(() => {
      const outputDiv = document.querySelector('div.font-mono');
      const errBox = document.querySelector('[role="alert"]');
      return {
        output: outputDiv?.innerText,
        error: errBox?.innerText,
        hasCipherState: !!window.__CIPHER_STATE__,
        cipherState: window.__CIPHER_STATE__
      };
    })()`,
    returnByValue: true
  });

  console.log('Final check:', JSON.stringify(finalCheck.result.value, null, 2));

  await fetch(`http://127.0.0.1:9222/json/close/${page.id}`);
  ws.close();
}
run();
