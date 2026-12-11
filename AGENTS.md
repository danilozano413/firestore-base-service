# Agent instructions

## Versioning and releases

- Do not change the `version` field in `package.json` (or the version in `package-lock.json`) by hand, and do not create version tags.
- Do not run `npm version`, `npm publish` or `npm run release`.
- The maintainer bumps the version and releases from `main` with `npm run release` ([`np`](https://github.com/sindresorhus/np)).
- If a change needs a particular bump (patch, minor or major), say so in the pull request description instead of editing the version.
