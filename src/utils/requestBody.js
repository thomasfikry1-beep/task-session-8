const HttpError = require('./httpError');

const MAX_BODY_SIZE = 1024 * 1024;

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;

      if (size > MAX_BODY_SIZE) {
        reject(new HttpError(413, 'Request body is too large'));
        req.destroy();
        return;
      }

      chunks.push(chunk);
    });

    req.on('error', () => {
      reject(new HttpError(400, 'Error while reading the request body'));
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();

      if (raw === '') {
        reject(new HttpError(400, 'Request body is required and must be JSON'));
        return;
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch (err) {
        reject(new HttpError(400, 'Invalid JSON in request body'));
        return;
      }

      if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        reject(new HttpError(400, 'Request body must be a JSON object'));
        return;
      }

      resolve(data);
    });
  });
}

module.exports = { parseJSONBody };
