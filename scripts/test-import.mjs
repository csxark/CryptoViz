// test-import.mjs
async function run() {
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const page = targets.find(t => t.url.includes('caesar') && t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise((resolve) => {
      const msgId = id++;
      const handler = (e) => {
        const data = JSON.parse(e.data);
        if (data.id === msgId) {
          ws.removeEventListener('message', handler);
          resolve(data.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  const errors = [];
  ws.addEventListener('message', (e) => {
    const data = JSON.parse(e.data);
    if (data.method === 'Runtime.exceptionThrown') {
      const desc = data.params?.exceptionDetails?.exception?.description || data.params?.exceptionDetails?.text;
      if (desc) errors.push(desc);
    }
  });

  await send('Runtime.enable');
  await send('Page.enable');

  // Reload page to capture any startup/import exceptions
  await send('Page.reload');
  await new Promise(r => setTimeout(r, 2000));

  const res1 = await send('Runtime.evaluate', {
    expression: `(() => {
      return {
        title: document.title,
        heading: document.querySelector('h1')?.innerText,
        hasCipherLayoutDom: !!document.querySelector('[aria-label="Cipher result views"]')
      };
    })()`,
    returnByValue: true
  });

  const finalResult = {
    errors,
    ...res1.result.value
  };

  console.log('DOM presence:', finalResult);
  ws.close();
}
run();
