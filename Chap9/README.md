# Chapter 9 - Learning Express

Two folders:

- `express-server/` - an Express 5 server showing middleware (app-level, router, JSON body parsing, error handling) and a small versioned REST API (`GET /api/v1/users/:id`, `POST /api/v1/groups`).
- `test-node/` - the built-in Node test runner (`node:test` / `node:assert`), mocking with `node:test`'s `mock`, and Express route integration tests with supertest.

## express-server

```bash
cd express-server
npm install
npm start
curl http://localhost:8000/api/v1/users/2
curl --header "Content-Type: application/json" --request POST --data '{"groupid":1}' http://localhost:8000/api/v1/groups
```

## test-node

```bash
cd test-node
npm install
npm test
```

`npm test` runs `node --test`, which executes every `*.test.js` file (and `test.js`).
