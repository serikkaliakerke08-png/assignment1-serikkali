const http = require('http');
const router = require('./router');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;

        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
        );
    });

    try {
        await router(req, res);
    } catch (error) {
        console.error(error);

        if (!res.headersSent) {
            res.writeHead(500, {
                'Content-Type': 'application/json; charset=utf-8'
            });

            res.end(JSON.stringify({
                error: {
                    status: 500,
                    message: 'Internal server error'
                }
            }));
        } else {
            res.end();
        }
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});