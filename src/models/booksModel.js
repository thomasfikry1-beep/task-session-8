const fs = require('fs');
const path = require('path');

const HttpError = require('../utils/httpError');

const DB_PATH = path.join(__dirname, '..', '..', 'books.json');

async function readBooks() {
  let raw;

  try {
    raw = await fs.promises.readFile(DB_PATH, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeBooks([]);
      return [];
    }
    throw new HttpError(500, 'Could not read the books database file');
  }

  if (raw.trim() === '') {
    return [];
  }

  let books;
  try {
    books = JSON.parse(raw);
  } catch (err) {
    throw new HttpError(500, 'books.json is corrupted (invalid JSON)');
  }

  if (!Array.isArray(books)) {
    throw new HttpError(500, 'books.json must contain a JSON array');
  }

  return books;
}

async function writeBooks(books) {
  try {
    await fs.promises.writeFile(DB_PATH, JSON.stringify(books, null, 2), 'utf8');
  } catch (err) {
    throw new HttpError(500, 'Could not save the books database file');
  }
}

function generateId(books) {
  const ids = books
    .map((book) => Number(book.id))
    .filter((id) => Number.isFinite(id));

  return ids.length === 0 ? 1 : Math.max(...ids) + 1;
}

module.exports = { readBooks, writeBooks, generateId, DB_PATH };
