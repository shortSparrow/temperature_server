const store = require('./store');
const { renderDashboard } = require('./views/dashboard');

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk.toString()));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function handleRequest(req, res) {
  const { method, url } = req;

  // 1. Прийом телеметрії
  if (method === 'POST' && url === '/api/telemetry') {
    try {
      const payload = await parseJsonBody(req);
      const total = await store.addRecord(payload);
      return sendJson(res, 201, { status: 'ok', total });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // 2. Очищення телеметрії (для кнопки в UI)
  if (method === 'DELETE' && url === '/api/telemetry') {
    await store.clearRecords();
    return sendJson(res, 200, { status: 'cleared' });
  }

  // 3. Відображення веб-інтерфейсу
  if (method === 'GET' && url === '/') {
    const records = await store.getAllRecords();
    const html = renderDashboard(records);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  // 4. 404 для решти маршрутів
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
}

module.exports = { handleRequest };