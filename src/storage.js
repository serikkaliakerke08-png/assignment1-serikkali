const fs = require('fs/promises');
const path = require('path');

const filePath = path.join(
    __dirname,
    '..',
    'data',
    'movies.json'
);

async function readAll() {
    try {
        const data = await fs.readFile(filePath, 'utf8');

        if (!data.trim()) {
            return [];
        }

        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            await writeAll([]);
            return [];
        }

        throw error;
    }
}

async function writeAll(movies) {
    await fs.writeFile(
        filePath,
        JSON.stringify(movies, null, 2),
        'utf8'
    );
}

module.exports = {
    readAll,
    writeAll
};