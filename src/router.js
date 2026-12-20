const {
    getInfo,
    getMovies,
    getMovieById,
    createMovie,
    replaceMovie,
    updateMovie,
    deleteMovie
} = require('./handlers');

const { sendError } = require('./utils');

async function router(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const method = req.method;

    // API information
    if (path === '/') {
        if (method === 'GET') {
            return getInfo(req, res);
        }

        res.setHeader('Allow', 'GET');
        return sendError(res, 405, 'Method not allowed');
    }

    // All movies
    if (path === '/api/movies') {
        if (method === 'GET') {
            return getMovies(req, res, url);
        }

        if (method === 'POST') {
            return createMovie(req, res);
        }

        res.setHeader('Allow', 'GET, POST');
        return sendError(res, 405, 'Method not allowed');
    }

    // Movie by ID
    const match = path.match(/^\/api\/movies\/([^/]+)$/);

    if (match) {
        const id = match[1];

        switch (method) {
            case 'GET':
                return getMovieById(req, res, id);

            case 'PUT':
                return replaceMovie(req, res, id);

            case 'PATCH':
                return updateMovie(req, res, id);

            case 'DELETE':
                return deleteMovie(req, res, id);

            default:
                res.setHeader(
                    'Allow',
                    'GET, PUT, PATCH, DELETE'
                );

                return sendError(
                    res,
                    405,
                    'Method not allowed'
                );
        }
    }

    // Unknown route
    return sendError(res, 404, 'Route not found');
}

module.exports = router;