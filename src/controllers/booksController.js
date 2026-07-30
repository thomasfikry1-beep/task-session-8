const { readBooks, writeBooks, generateId } = require('../models/booksModel');
const { parseJSONBody } = require('../utils/requestBody');
const { sendJSON } = require('../utils/response');
const HttpError = require('../utils/httpError');

function validateBook(body) {
  const { title, author, price, available } = body;

  if (typeof title !== 'string' || title.trim() === '') {
    throw new HttpError(400, '"title" is required and must be a non-empty string');
  }

  if (typeof author !== 'string' || author.trim() === '') {
    throw new HttpError(400, '"author" is required and must be a non-empty string');
  }

  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new HttpError(400, '"price" is required and must be a positive number');
  }

  if (available !== undefined && typeof available !== 'boolean') {
    throw new HttpError(400, '"available" must be a boolean');
  }

  return {
    title: title.trim(),
    author: author.trim(),
    price,
    available: available === undefined ? true : available,
  };
}

async function getAllBooks(req, res) {
  const books = await readBooks();

  sendJSON(res, 200, {
    success: true,
    count: books.length,
    data: books,
  });
}

async function createBook(req, res) {
  const body = await parseJSONBody(req);
  const bookData = validateBook(body);

  const books = await readBooks();

  const newBook = {
    id: generateId(books),
    ...bookData,
  };

  books.push(newBook);
  await writeBooks(books);

  sendJSON(res, 201, {
    success: true,
    message: 'Book created successfully',
    data: newBook,
  });
}

async function deleteBook(req, res, idParam) {
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Book id must be a positive integer');
  }

  const books = await readBooks();
  const index = books.findIndex((book) => Number(book.id) === id);

  if (index === -1) {
    throw new HttpError(404, `Book with id ${id} was not found`);
  }

  const [deletedBook] = books.splice(index, 1);
  await writeBooks(books);

  sendJSON(res, 200, {
    success: true,
    message: 'Book deleted successfully',
    data: deletedBook,
  });
}

module.exports = { getAllBooks, createBook, deleteBook };
