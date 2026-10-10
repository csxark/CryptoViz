// inspect-page.mjs
async function run() {
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const page = targets.find(t => t.url.includes('caesar') && t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  ws.send(JSON.stringify({
    id: 1,
    method: 'Runtime.evaluate',
    params: {
      expression: `(() => {
        return {
          scripts: Array.from(document.querySelectorAll('script')).map(s => s.src || s.innerText.slice(0, 100)),
          hasNext: !!window.next,
          keysOnWindow: Object.keys(window).filter(k => k.toLowerCase().includes('cipher') || k.toLowerCase().includes('react') || k.toLowerCase().includes('next'))
        };
      })()`,
      returnByValue: true
    }
  }));
  ws.onmessage = (e) => {
    const data = JSON.parse(e.data);
    if (data.id === 1) {
      console.log(JSON.stringify(data.result.result.value, null, 2));
      process.exit(0);
    }
  };
}
run();
