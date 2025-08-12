const express = require('express');
const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cachedStats = null;
let cacheTimestamp = 0;
console.log('DATA_PATH', DATA_PATH);
// Listen for file changes to invalidate cache
fs.watch(DATA_PATH, (eventType) => {
  if (eventType === 'change') {
    // Invalidate cache when file change is detected
    cachedStats = null; 
  }
});

async function calculateStats() {
  const raw = await fsPromises.readFile(DATA_PATH, 'utf8');
  const items = JSON.parse(raw);

  return {
    total: items.length,
    averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
  };
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
      if (!cachedStats) {
        cachedStats = await calculateStats();
        cacheTimestamp = Date.now();
      }

      res.json({
        ...cachedStats,
        cachedAt: new Date(cacheTimestamp).toISOString()
      });
    } catch (err) {
      next(err);
    }
});

module.exports = router;