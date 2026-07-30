const http = require('http');

const router = require('./src/router');
const { sendError } = require('./src/utils/response');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);

  try {
    await router(req, res);
  } catch (err) {
    const statusCode = err.statusCode || 500;
    const message = err.statusCode ? err.message : 'Internal server error';

    if (!err.statusCode) {
      console.error('Unexpected error:', err);
    }

    if (!res.headersSent) {
      sendError(res, statusCode, message);
    } else {
      res.end();
    }
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try: PORT=4000 node server.js`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
