# Chapter 5 - React Development with Hooks

The `components` app from the chapter, demonstrating React 19 Hooks (`useState`, `useEffect`, the `use` API with `Suspense`, `useDeferredValue`, `useTransition`, `useActionState` + `useFormStatus`, and `useOptimistic`).

## Setup

```bash
npm install
npm run dev
```

`App.tsx` renders one demo at a time. It currently renders `OptimisticMessages` (the chapter's final example). Swap the component in `App.tsx` to view the others (`Home`, `Awaitable`, `DeferredValue`, `Transitioner`, `UserForm`).

`npm run build` runs `tsc -b` and produces the production bundle in `dist/`.
