import { createServer } from "node:http";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";

import app from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = createServer(app);

  await new Promise((resolve, reject) => {
    server.once("error", reject);

    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});

test("GET /api/health returns a successful health response", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.message, "ConnectDesk API is running");
});

test("Unknown API route returns HTTP 404", async () => {
  const response = await fetch(`${baseUrl}/api/test-route-not-found`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.match(body.message, /Route not found/);
});

test("Registration rejects missing required fields", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, "Validation failed");
  assert.ok(body.errors.length > 0);
});

test("Registration rejects an invalid email", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "invalid-email",
      password: "TestPass123",
      workspaceName: "Test Workspace",
    }),
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.ok(body.errors.some((error) => error.field === "email"));
});

test("Login rejects invalid email and missing password", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "invalid-email",
    }),
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.ok(body.errors.some((error) => error.field === "email"));
  assert.ok(body.errors.some((error) => error.field === "password"));
});

test("Protected agent list rejects requests without a JWT", async () => {
  const response = await fetch(`${baseUrl}/api/agents`);

  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, "Authentication token is required");
});

test("Protected agent creation rejects requests without a JWT", async () => {
  const response = await fetch(`${baseUrl}/api/agents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Agent",
      email: "testagent@example.com",
      password: "TestPass123",
    }),
  });

  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, "Authentication token is required");
});
