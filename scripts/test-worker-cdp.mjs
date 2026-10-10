// test-worker-cdp.mjs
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

  // Try to test cipher execution in page context
  const workerTest = await send('Runtime.evaluate', {
    expression: `(async () => {
      try {
        // Query bundled script tags or use application worker URL pattern
        const scriptTags = Array.from(document.querySelectorAll('script[src]')).map(s => s.src);
        const workerChunk = scriptTags.find(s => s.includes('turbopack-worker') || s.includes('worker'));
        const workerUrl = workerChunk || '/_next/static/chunks/turbopack-worker-2ru9m5gbh1na6.js';

        let worker;
        try {
          worker = new Worker(workerUrl, { type: 'module' });
        } catch (initErr) {
          return { success: false, phase: 'creation', error: initErr.message };
        }

        return new Promise((resolve) => {
          let timeoutId = setTimeout(() => {
            worker.terminate();
            resolve({ success: false, phase: 'response_timeout', error: 'Timed out waiting for worker response' });
          }, 4000);

          worker.onmessage = (e) => {
            clearTimeout(timeoutId);
            worker.terminate();
            resolve({ success: true, phase: 'complete', data: e.data });
          };

          worker.onerror = (e) => {
            clearTimeout(timeoutId);
            worker.terminate();
            resolve({ success: false, phase: 'runtime_error', error: e.message || 'Worker runtime error' });
          };

          // Send a valid cipher request message
          const request = {
            type: 'EXECUTE',
            requestId: 'test-req-1',
            jobId: 'test-req-1',
            priority: 'NORMAL',
            payload: {
              type: 'encrypt',
              cipherId: 'caesar',
              input: 'HELLO',
              key: '3',
              options: {}
            }
          };
          const buffer = new TextEncoder().encode(JSON.stringify(request));
          worker.postMessage(buffer, [buffer.buffer]);
        });
      } catch (err) {
        return { success: false, phase: 'setup', error: err.message };
      }
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Direct worker instantiation test:', JSON.stringify(workerTest.result.value, null, 2));
  ws.close();
}
run();
