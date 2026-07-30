const { getAllBooks, createBook, deleteBook } = require('./controllers/booksController');
const HttpError = require('./utils/httpError');

function normalizePath(url) {
  const pathname = url.split('?')[0];

  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }

  return pathname;
}

async function router(req, res) {
  const method = req.method.toUpperCase();
  const pathname = normalizePath(req.url);
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 1 && segments[0] === 'books') {
    if (method === 'GET') return getAllBooks(req, res);
    if (method === 'POST') return createBook(req, res);

    throw new HttpError(405, `Method ${method} is not allowed on /books`);
  }

  if (segments.length === 2 && segments[0] === 'books') {
    if (method === 'DELETE') return deleteBook(req, res, segments[1]);

    throw new HttpError(405, `Method ${method} is not allowed on /books/:id`);
  }

  throw new HttpError(404, `Route ${method} ${pathname} was not found`);
}

module.exports = router;
