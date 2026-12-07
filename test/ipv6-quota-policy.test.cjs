const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const { apiLimiter, strictLimiter } = require('../dist/middleware/rateLimiter.js');

test('explicit native IPv6 /56 and individual IPv4 quotas', async () => {
  const app = express();
  // Test-only trusted loopback proxy. Do not change application proxy trust.
  app.set('trust proxy', 'loopback');
  app.get('/', apiLimiter, (_req, res) => res.sendStatus(200));
  const server = app.listen(0, '127.0.0.1');
  try {
    if (!server.listening) await once(server, 'listening');
    const url = `http://127.0.0.1:${server.address().port}/`;
    async function check(address, status, remaining) {
      const response = await fetch(url, { headers: { 'X-Forwarded-For': address } });
      assert.equal(response.status, status, address);
      if (remaining !== undefined) assert.equal(response.headers.get('ratelimit-remaining'), String(remaining));
      await response.arrayBuffer();
    }
    for (let i = 0; i < 60; i++) {
      await check(i % 2 ? '2001:db8:1234:56ff::2' : '2001:db8:1234:5600::1', 200, 59 - i);
    }
    await check('2001:db8:1234:5680::3', 429, 0);
    await check('2001:db8:1234:5700::1', 200, 59);
    for (let i = 0; i < 60; i++) await check('192.0.2.1', 200, 59 - i);
    await check('192.0.2.1', 429, 0);
    await check('192.0.2.2', 200, 59);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test('strict quota shares the same /56 boundary, not IPv4 addresses or adjacent prefixes', async () => {
  const app = express();
  // Isolated test-only proxy; production trust proxy configuration is unchanged.
  app.set('trust proxy', 'loopback');
  app.get('/', strictLimiter, (_req, res) => res.sendStatus(200));
  const server = app.listen(0, '127.0.0.1');
  try {
    if (!server.listening) await once(server, 'listening');
    const url = `http://127.0.0.1:${server.address().port}/`;
    async function check(address, status, remaining) {
      const response = await fetch(url, { headers: { 'X-Forwarded-For': address } });
      assert.equal(response.status, status, address);
      assert.equal(response.headers.get('ratelimit-remaining'), String(remaining), address);
      await response.arrayBuffer();
    }
    // /56 covers 0x0000..0x00ff of the fourth hextet, including equivalent
    // compressed and expanded forms; 0x0100 belongs to the adjacent prefix.
    for (let i = 0; i < 10; i++) {
      await check(i % 2 ? '2001:db8:9876:00ff::2' : '2001:0db8:9876:0000:0000:0000:0000:0001', 200, 9 - i);
    }
    await check('2001:db8:9876:80::3', 429, 0);
    await check('2001:db8:9876:100::1', 200, 9);
    for (let i = 0; i < 10; i++) await check('192.0.2.11', 200, 9 - i);
    await check('192.0.2.11', 429, 0);
    await check('192.0.2.12', 200, 9);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
