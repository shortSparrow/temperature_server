import http from 'node:http';
import { handleRequest } from './router.js';
import { initDb } from './store.js';


const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('Server error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  });
});

await initDb();

server.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});