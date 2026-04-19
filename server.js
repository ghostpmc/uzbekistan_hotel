const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DATABASE_FILE = path.join(__dirname, 'логин и пароли', 'логины.md');

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/api/register') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { username, password, name } = data;

                if (!username || !password) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Логин и пароль обязательны' }));
                    return;
                }

                // Prepare entry: "login: password (Name)"
                const entry = `\n${username}: ${password} (${name || 'Без имени'})`;

                // Append to file
                fs.appendFile(DATABASE_FILE, entry, (err) => {
                    if (err) {
                        console.error('Ошибка записи в файл:', err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'Ошибка сервера при сохранении' }));
                        return;
                    }

                    console.log(`Новый пользователь зарегистрирован: ${username}`);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Регистрация прошла успешно и сохранена в файл!' }));
                });
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Некорректный JSON' }));
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`Данные сохраняются в: ${DATABASE_FILE}`);
    console.log('Для остановки нажмите Ctrl+C');
});
