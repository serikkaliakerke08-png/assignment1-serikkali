const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { validateMovie } = require('./validate');
const { sendJson, parseBody, sendError } = require('./utils');

function getInfo(req, res) {
    sendJson(res, 200, {
        data: {
            fullName: 'Akerke Serikkali',
            group: 'SE-2537',
            variant: 2,
            resource: 'Movies',
            endpoints: [
                'GET /',
                'GET /api/movies',
                'GET /api/movies?genre=Romance',
                'GET /api/movies/:id',
                'POST /api/movies',
                'PUT /api/movies/:id',
                'PATCH /api/movies/:id',
                'DELETE /api/movies/:id'
            ]
        }
    });
}

function getMovieFields(body) {
    const fields = {};
    const allowed = ['title', 'genre', 'year', 'rating'];

    for (const key of allowed) {
        if (Object.hasOwn(body, key)) {
            fields[key] = body[key];
        }
    }

    return fields;
}

async function getMovies(req, res, url) {
    let movies = await readAll();

    const genre = url.searchParams.get('genre');

    if (genre !== null) {
        movies = movies.filter(movie =>
            movie.genre.toLowerCase() === genre.toLowerCase()
        );
    }

    sendJson(res, 200, {
        count: movies.length,
        data: movies
    });
}

async function getMovieById(req, res, id) {
    const movies = await readAll();

    const movie = movies.find(movie => movie.id === id);

    if (!movie) {
        return sendError(res, 404, 'Movie not found');
    }

    sendJson(res, 200, { data: movie });
}

async function createMovie(req, res) {
    const body = await parseBody(req);

    if (!body) {
        return sendError(res, 400, 'Invalid JSON object');
    }

    const errors = validateMovie(body);

    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    const movies = await readAll();
    const now = new Date().toISOString();

    const newMovie = {
        id: crypto.randomUUID(),
        ...getMovieFields(body),
        createdAt: now,
        updatedAt: now
    };

    movies.push(newMovie);

    await writeAll(movies);

    res.setHeader('Location', `/api/movies/${newMovie.id}`);

    sendJson(res, 201, { data: newMovie });
}

async function replaceMovie(req, res, id) {
    const movies = await readAll();

    const index = movies.findIndex(movie => movie.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Movie not found');
    }

    const body = await parseBody(req);

    if (!body) {
        return sendError(res, 400, 'Invalid JSON object');
    }

    const errors = validateMovie(body);

    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    movies[index] = {
        id: movies[index].id,
        ...getMovieFields(body),
        createdAt: movies[index].createdAt,
        updatedAt: new Date().toISOString()
    };

    await writeAll(movies);

    sendJson(res, 200, { data: movies[index] });
}

async function updateMovie(req, res, id) {
    const movies = await readAll();

    const index = movies.findIndex(movie => movie.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Movie not found');
    }

    const body = await parseBody(req);

    if (!body) {
        return sendError(res, 400, 'Invalid JSON object');
    }

    const errors = validateMovie(body, true);

    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    movies[index] = {
        ...movies[index],
        ...getMovieFields(body),
        updatedAt: new Date().toISOString()
    };

    await writeAll(movies);

    sendJson(res, 200, { data: movies[index] });
}

async function deleteMovie(req, res, id) {
    const movies = await readAll();

    const index = movies.findIndex(movie => movie.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Movie not found');
    }

    movies.splice(index, 1);

    await writeAll(movies);

    res.writeHead(204);
    res.end();
}

module.exports = {
    getInfo,
    getMovies,
    getMovieById,
    createMovie,
    replaceMovie,
    updateMovie,
    deleteMovie
};