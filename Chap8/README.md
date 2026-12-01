# Chapter 8 - Understanding Node.js

Plain Node.js with no wrapper frameworks, in two folders:

- `try-node/` - `app.js` uses the filesystem through `fs/promises` (ESM with top-level await). Run it with `node app.js`. It writes and reads `test-promise.txt`. (`test.txt` is the output of the earlier callback-style example in the chapter.)
- `node-server/` - a raw `http` server with manual routing, including a streamed POST body on `/c`.

## node-server

```bash
cd node-server
npm install
npm start
```

`npm start` runs the server under nodemon (auto-restart); `node server.js` runs it directly. Then try the routes:

```bash
curl http://localhost:8000/a
curl --request POST --data '{"userid":1,"message":"hello"}' http://localhost:8000/c
```
