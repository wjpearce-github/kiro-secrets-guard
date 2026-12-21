const path = require('node:path');
const express = require('express');
const { listCards, randomCard, addCard } = require('./cards');

function securityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'",
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer'
  });
  next();
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/cards', (req, res) => {
    res.json(listCards(req.query.topic));
  });

  app.get('/api/cards/random', (req, res) => {
    res.json(randomCard());
  });

  app.post('/api/cards', (req, res) => {
    const { topic, question, answer } = req.body || {};
    for (const [field, value] of Object.entries({ topic, question, answer })) {
      if (typeof value !== 'string' || value.trim() === '') {
        return res.status(400).json({ error: `${field} is required` });
      }
    }
    res.status(201).json(addCard({ topic, question, answer }));
  });

  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(500).json({ error: 'internal error' });
  });

  return app;
}

module.exports = { createApp };
