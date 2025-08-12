const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Utility to read data (intentionally sync to highlight blocking issue)
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

async function writeData(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { q = '', page = '1', limit = '10' } = req.query;

    // Filter by search (if exists)
    let filtered = data;
    if (q) {
      const qLower = q.toLowerCase();
      filtered = filtered.filter(item => item.name.toLowerCase().includes(qLower));
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;

    const paginatedItems = filtered.slice(startIndex, endIndex);

    res.json({
      total: filtered.length,
      page: pageNum,
      limit: limitNum,
      items: paginatedItems
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    console.error(err);
        console.log(res.status);

    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    // TODO: Validate payload (intentional omission)
    const { name, category, price } = req.body;

    // Payload validation
    if (
      typeof name !== 'string' || !name.trim() ||
      typeof category !== 'string' || !category.trim() ||
      typeof price !== 'number' || price <= 0
    ) {
      const err = new Error('Invalid item payload');
      err.status = 400;
      throw err;
    }
    const data = await readData();
    const newItem = {
      id: Date.now(),
      name: name.trim(),
      category: category.trim(),
      price
    };
    data.push(newItem);
    await writeData(data);
    res.status(201).json(newItem);
  } catch (err) {
    next(err);
  }
});

module.exports = router;