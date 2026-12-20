function sendJson(res, status, data) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

async function parseBody(req) {
    let body = '';

    req.setEncoding('utf8');

    for await (const chunk of req) {
        body += chunk;
    }

    try {
        const data = JSON.parse(body);

        if (
            data === null ||
            typeof data !== 'object' ||
            Array.isArray(data)
        ) {
            return null;
        }

        return data;
    } catch {
        return null;
    }
}

function sendError(res, status, message, details) {
    const error = { status, message };

    if (details) {
        error.details = details;
    }

    sendJson(res, status, { error });
}

module.exports = {
    sendJson,
    parseBody,
    sendError
};