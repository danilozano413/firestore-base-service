# Agent instructions

## Commits

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) and are checked by `commitlint` in the `commit-msg` hook (installed by `husky` on `npm install`).
- Allowed types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `i18n`, `perf`, `refactor`, `revert`, `style`, `test`.
- Do not skip the hook with `--no-verify`.

## Versioning and releases

- Do not change the `version` field in `package.json` (or the version in `package-lock.json`) by hand, and do not create version tags.
- Do not run `npm version` or `npm publish`.
- The maintainer releases from `main` with `npm version <patch|minor|major>`: `preversion` runs the tests, npm creates the version commit and tag, and `postversion` pushes them. The pushed tag starts the `Release` workflow, which publishes to npm and creates the GitHub release.
- If a change needs a particular bump (patch, minor or major), say so in the pull request description instead of editing the version.
