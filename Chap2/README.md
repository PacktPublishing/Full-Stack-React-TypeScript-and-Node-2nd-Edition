# Chapter 2 - Exploring TypeScript

Standalone TypeScript files exploring the type system (any/unknown, intersections and unions, literals, functions as types, never, classes and access modifiers, getters/setters, static members, interfaces, inheritance, abstract classes, polymorphism, generics, and the utility types `ReturnType`, `Pick`, `Omit`).

## Setup

```bash
npm install
```

## Build and run

`npm run build` compiles every `.ts` file with `tsc`, then run any example by name:

```bash
npm run build
node shape
node polymorphism
```

Each file is a focused demo. Some demos that would otherwise share global identifiers keep their earlier variations commented out or wrapped in a `namespace`, which is the same approach the chapter uses.
