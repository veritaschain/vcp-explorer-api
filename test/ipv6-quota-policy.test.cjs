const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const { apiLimiter } = require('../dist/middleware/rateLimiter.js');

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
