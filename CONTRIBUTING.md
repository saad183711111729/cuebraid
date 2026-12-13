# Contributing to Cuebraid

Start with a small reproducible example in an issue. Use synthetic inputs. Read [SECURITY.md](SECURITY.md) for sensitive reports.

1. Fork, create a branch and open `index.html`. Keep computation in `core.js` separate from browser interaction in `app.js`.
2. Add a regression case in `test.cjs` and run `node --test test.cjs` and `node scan.cjs` with Node.js 22+.
3. Test a narrow screen, keyboard navigation, invalid input and the downloaded output. Include before and after images for visible changes.
4. Explain behavior, limits and any license implications in the pull request. Keep the offline path free of network calls.

Contributions are provided under the project's MIT license.
