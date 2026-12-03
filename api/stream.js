const http = require('http');
const https = require('https');

module.exports = (req, res) => {
  const streamUrl = req.query.url;
  if (!streamUrl) {
    return res.status(400).send('Не указан параметр ?url=');
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'no-cache');

  const client = streamUrl.startsWith('https') ? https : http;

  const proxyReq = client.get(streamUrl, (streamRes) => {
    streamRes.pipe(res);
  });

  proxyReq.on('error', () => {
    if (!res.headersSent) res.status(502).end();
  });

  req.on('close', () => {
    proxyReq.destroy();
  });
};
