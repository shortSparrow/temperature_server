const http = require('node:http');

const PORT = 3000;
const telemetryData = []; // Сховище в оперативній пам'яті (RAM)

const server = http.createServer((req, res) => {
  // 1. Ендпоїнт для прийому телеметрії: POST /api/telemetry
  if (req.method === 'POST' && req.url === '/api/telemetry') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        telemetryData.push({
          timestamp: new Date().toISOString(),
          payload: parsed
        });

        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', total: telemetryData.length }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // 2. Ендпоїнт для рендерингу даних: GET /
  if (req.method === 'GET' && req.url === '/') {
    const rows = telemetryData
      .map(
        (item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${item.timestamp}</td>
          <td><pre>${JSON.stringify(item.payload, null, 2)}</pre></td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <title>Телеметрія</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 2rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: top; }
    th { background: #f4f4f4; }
    pre { margin: 0; }
  </style>
</head>
<body>
  <h1>Прийнята телеметрія (${telemetryData.length})</h1>
  <table>
    <thead>
      <tr><th>#</th><th>Час</th><th>Дані</th></tr>
    </thead>
    <tbody>
      ${rows || '<tr><td colspan="3">Даних поки немає</td></tr>'}
    </tbody>
  </table>
</body>
</html>`;

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // Для всіх інших маршрутів
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});