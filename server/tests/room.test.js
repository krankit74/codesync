import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

let server;
let baseURL;

before(async () => {
  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  baseURL = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server?.listening) {
    await new Promise(resolve => server.close(resolve));
  }
});

test("Health API returns 200", async () => {
  const response = await fetch(`${baseURL}/health`);

  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
});

test("Create, retrieve and join a room", async () => {
  const response = await fetch(`${baseURL}/rooms`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: "Test Room" }),
  });

  assert.equal(response.status, 201);

  const { data: room } = await response.json();

  assert.equal(room.name, "Test Room");
  assert.ok(room.id);

  const get = await fetch(`${baseURL}/rooms/${room.id}`);

  assert.equal(get.status, 200);
  assert.equal((await get.json()).data.id, room.id);

  const join = await fetch(
    `${baseURL}/rooms/${room.id}/join`,
    { method: "POST" }
  );

  assert.equal(join.status, 200);
});

test("Invalid room ID returns 400", async () => {
  const response = await fetch(`${baseURL}/rooms/invalid`);

  assert.equal(response.status, 400);
});

test("Unknown room returns 404", async () => {
  const response = await fetch(
    `${baseURL}/rooms/00000000-0000-4000-8000-000000000000`
  );

  assert.equal(response.status, 404);
});