const request = require('supertest');
const express = require('express');
const itemsRouter = require('../routes/items');

// Middleware for routes not found
function notFound(req, res, next) {
  const err = new Error('Route Not Found');
  err.status = 404;
  next(err);
}

// Middleware error handling
function errorHandler(err, req, res, next) {
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  });
}

const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);

// Middleware for routes not found
app.use(notFound);

// Middleware error handling
app.use(errorHandler);

describe('Items API', () => {
  test('GET /api/items responds with array', async () => {
    const res = await request(app).get('/api/items');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/items filter with query q', async () => {
    const res = await request(app).get('/api/items?q=laptop');
    expect(res.statusCode).toBe(200);
    expect(res.body.every(item => item.name.toLowerCase().includes('laptop'))).toBe(true);
  });

  test('GET /api/items/:id returns the correct item', async () => {
    const resAll = await request(app).get('/api/items');
    const firstItem = resAll.body[0];
    const res = await request(app).get(`/api/items/${firstItem.id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(firstItem.id);
  });

  test('GET /api/items/:id with non-existent id returns 404', async () => {
    const res = await request(app).get('/api/items/9999999999');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('message');
  });

  test('POST /api/items adds valid item', async () => {
    const newItem = { name: 'Test Item', category: 'Test', price: 100 };
    const res = await request(app).post('/api/items').send(newItem);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe(newItem.name);
  });

  test('POST /api/items with invalid item retuurns 400', async () => {
    const badItem = { name: '', category: '', price: -10 };
    const res = await request(app).post('/api/items').send(badItem);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('message');
  });
});
