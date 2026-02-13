const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

let cachedStats = null;
let cachedMtimeMs = null;

// GET /api/stats
router.get('/', (req, res, next) => {
  fs.stat(DATA_PATH, (statErr, fileStat) => {
    if (statErr) return next(statErr);

    const mtimeMs = fileStat.mtimeMs;

    if (cachedStats && cachedMtimeMs === mtimeMs) {
      return res.json(cachedStats);
    }

    fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
      if (err) return next(err);

      const items = JSON.parse(raw);
      // Intentional heavy CPU calculation
      const stats = {
        total: items.length,
        averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
      };

      cachedStats = stats;
      cachedMtimeMs = mtimeMs;

      res.json(stats);
    });
  });
});

module.exports = router;