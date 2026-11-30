const { formatDate, escapeHtml } = require('../utils');

function renderDashboard(records) {
  const rows = records
    .map((item) => {
      const formattedJson = escapeHtml(JSON.stringify(item.payload, null, 2));
      return `
        <tr>
          <td class="col-id">#${item.id}</td>
          <td class="col-date">${formatDate(item.timestamp)}</td>
          <td><pre><code>${formattedJson}</code></pre></td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Моніторинг телеметрії</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --primary: #2563eb;
      --primary-hover: #1d4ed8;
      --danger: #ef4444;
      --danger-hover: #dc2626;
      --code-bg: #1e293b;
      --code-text: #e2e8f0;
    }

    * { box-sizing: border-box; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 2rem 1rem;
      line-height: 1.5;
    }

    .container {
      max-width: 960px;
      margin: 0 auto;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    h1 {
      font-size: 1.5rem;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .badge {
      background: #dbeafe;
      color: var(--primary);
      font-size: 0.875rem;
      padding: 0.2rem 0.65rem;
      border-radius: 999px;
      font-weight: 600;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    button {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.15s;
    }

    button:hover { background: #f1f5f9; }

    .btn-primary {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .btn-primary:hover { background: var(--primary-hover); }

    .btn-danger {
      color: var(--danger);
      border-color: #fecaca;
    }

    .btn-danger:hover {
      background: #fef2f2;
      border-color: var(--danger);
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th {
      background: #f1f5f9;
      color: var(--muted);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      text-align: left;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--border);
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }

    tr:last-child td { border-bottom: none; }

    .col-id {
      width: 70px;
      font-weight: 600;
      color: var(--muted);
    }

    .col-date {
      width: 180px;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      font-size: 0.9rem;
    }

    pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 0.75rem 1rem;
      border-radius: 6px;
      font-size: 0.85rem;
      overflow-x: auto;
      font-family: "JetBrains Mono", "Fira Code", monospace;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>
        Телеметрія
        <span class="badge">${records.length}</span>
      </h1>
      <div class="actions">
        <button class="btn-primary" onclick="location.reload()">Оновити</button>
        ${records.length > 0 ? '<button class="btn-danger" onclick="clearLogs()">Очистити</button>' : ''}
      </div>
    </header>

    <div class="card">
      ${
        records.length > 0
          ? `<table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Дата та час</th>
                  <th>Payload (JSON)</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>`
          : `<div class="empty-state">
              <p>Даних телеметрії поки немає.</p>
              <small>Надішліть POST-запит на <code>/api/telemetry</code></small>
            </div>`
      }
    </div>
  </div>

  <script>
    async function clearLogs() {
      if (!confirm('Очистити всі записи з пам’яті?')) return;
      await fetch('/api/telemetry', { method: 'DELETE' });
      location.reload();
    }
  </script>
</body>
</html>`;
}

module.exports = { renderDashboard };