function validateMovie(movie, partial = false) {
    const errors = [];
    const currentYear = new Date().getFullYear();

    if (!partial || 'title' in movie) {
        if (typeof movie.title !== 'string' ||
            movie.title.trim() === '') {
            errors.push('Title is required and must be a string');
        }
    }

    if (!partial || 'genre' in movie) {
        if (typeof movie.genre !== 'string' ||
            movie.genre.trim() === '') {
            errors.push('Genre is required and must be a string');
        }
    }

    if ('year' in movie) {
        if (!Number.isInteger(movie.year) ||
            movie.year < 1888 ||
            movie.year > currentYear) {
            errors.push(
                `Year must be between 1888 and ${currentYear}`
            );
        }
    }

    if ('rating' in movie) {
        if (typeof movie.rating !== 'number' ||
            movie.rating < 0 ||
            movie.rating > 10) {
            errors.push('Rating must be between 0 and 10');
        }
    }

    return errors;
}

module.exports = { validateMovie };