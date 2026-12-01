# Chapter 3 - Building Better Apps with ES6+ Features

Plain JavaScript demos of modern ES6+ features (`const`/`let` scoping, `this`, arrow functions, equality and truthiness, spread/destructuring/rest, optional chaining, the array methods `find`/`filter`/`map`/`reduce`/`some`/`every`, callbacks, promises, `async`/`await`, and ES modules). This chapter uses no TypeScript.

## Run an example

Most files run directly with Node:

```bash
node arrowFunction.js
node spreadObj.js
```

The `.mjs` files are ES modules (top-level `await`, `import`/`export`). Run the module chain through `importer3.mjs`:

```bash
node importer3.mjs
```

`index.html` loads `parentFunction.js` in the browser to show the global (`window`) context. Some files (`functionBody.js`, `const.js`, `let.js`) intentionally throw to demonstrate scoping and `const` rules.
