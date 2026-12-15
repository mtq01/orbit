# Orbit v2

> [!NOTE]
> **This branch is a work in progress.** We're rebuilding Orbit from scratch, by hand.
> Looking for the working version? See [Orbit v1 on `main`](https://github.com/mtq01/orbit/tree/main).

A light, easy-to-use accessibility checker for Chrome.

## Why we're rebuilding

Orbit v1 works, but we built it quickly with heavy AI help, and we couldn't explain
every line of it. v2 keeps the same stack and is a rewrite we fully understand and own:

- Written by hand in React and TypeScript, built with Vite
- A content script in plain TypeScript (no React) that works directly with the page
- Still uses [axe-core](https://github.com/dequelabs/axe-core) for detection; the scanning
  flow, results, highlighting, and UI are our own code
- Tested from the start
- Its own UI held to the same accessibility bar it checks pages against

## Links

- [Orbit v1 source (`main`)](https://github.com/mtq01/orbit/tree/main)
- [Orbit v1 snapshot (`v1.0` tag)](https://github.com/mtq01/orbit/tree/v1.0)
- [Rebuild plan](docs/[your-plan-file].md)
- Chrome Web Store: [add link once published]

## Contributing

1. Branch from `v2-rewrite`, using lowercase names like `feature/alt-check`, `fix/...`, or `docs/...`.
2. Open a pull request into `v2-rewrite`. A teammate reviews it before merging.
3. Be ready to explain your code in the review. If you can't explain it, it isn't ready.

Orbit is an accessibility tool, so its own UI must be accessible too: keyboard operable,
with visible focus, proper roles and labels, and readable contrast.

## Credits

- Accessibility rules and scanning by [axe-core](https://github.com/dequelabs/axe-core)
  from Deque Systems (MPL-2.0).
- Checklist content from [The A11Y Project](https://www.a11yproject.com/), used under
  the Apache License 2.0.

## Contact

Questions or feedback: <orbit.humid514@aleeas.com>
