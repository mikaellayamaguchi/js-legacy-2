require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const urlParser = require('url');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use('/public', express.static(`${process.cwd()}/public`));

// Home page
app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// In-memory database
let urls = {};
let counter = 1;

// POST endpoint to shorten URL
app.post('/api/shorturl', (req, res) => {
  let originalUrl = req.body.url;
  let hostname;

  try {
    hostname = urlParser.parse(originalUrl).hostname;
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  if (!hostname) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    const shortUrl = counter++;
    urls[shortUrl] = originalUrl;
    res.json({ original_url: originalUrl, short_url: shortUrl });
  });
});

// GET endpoint to redirect
app.get('/api/shorturl/:short_url', (req, res) => {
  const short = req.params.short_url;
  const longUrl = urls[short];

  if (longUrl) {
    res.redirect(longUrl);
  } else {
    res.json({ error: 'No short URL found' });
  }
});

// Start server
const port = process.env.PORT || 3000;
app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
