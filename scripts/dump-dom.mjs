// dump-dom.mjs
async function run() {
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const page = targets.find(t => t.url.includes('caesar') && t.type === 'page');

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
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) {
        reject(new Error(msg.error.message || 'CDP Error'));
      } else {
        resolve(msg.result);
      }
    }
  };

  const evalResult = await send('Runtime.evaluate', {
    expression: `(() => {
      const col7 = document.querySelector('.lg\\\\:col-span-7');
      const errorBoxes = Array.from(document.querySelectorAll('[role="alert"]')).map(e => e.innerText);
      const allButtons = Array.from(document.querySelectorAll('button')).map(b => b.innerText);
      return {
        col7Html: col7 ? col7.innerHTML : 'col7 not found',
        errorBoxes,
        allButtons
      };
    })()`,
    returnByValue: true
  });

  console.log('Result:', JSON.stringify(evalResult.result.value, null, 2));
  ws.close();
}

run().catch(console.error);
