# lg-thinq-control

[![npm version](https://img.shields.io/npm/v/lg-thinq-control)](https://www.npmjs.com/package/lg-thinq-control)
[![npm downloads](https://img.shields.io/npm/dm/lg-thinq-control)](https://www.npmjs.com/package/lg-thinq-control)
[![CI](https://github.com/cheziyi/lg-thinq-control/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/cheziyi/lg-thinq-control/actions/workflows/ci.yml?query=branch%3Amain)
[![Node version](https://img.shields.io/node/v/lg-thinq-control)](package.json)
[![Types](https://img.shields.io/npm/types/lg-thinq-control)](package.json)
[![License](https://img.shields.io/npm/l/lg-thinq-control)](LICENSE)
[![Checked with Biome](https://img.shields.io/badge/Checked_with-Biome-60a5fa?style=flat&logo=biome)](https://biomejs.dev)

A typed TypeScript and Node.js client for controlling LG ThinQ appliances. It
wraps [`thinqconnect`](https://github.com/thinq-connect/jsthinqconnect), LG's
own SDK for its ThinQ Connect API, so it signs in with a personal access token
and never sees your LG password.

**Not usable yet**: the package controls no appliance. Air conditioners and
dehumidifiers come first.

## Development

Uses [pnpm](https://pnpm.io) and Node 22 or later (see `.nvmrc`; `fnm use` /
`nvm use` picks it up).

```bash
pnpm build            # tsc -> dist
pnpm test             # typecheck + vitest
pnpm check            # biome lint + format + import sorting
pnpm fix              # check, applying safe fixes
```

`pnpm install` sets up a [lefthook](https://lefthook.dev) pre-commit hook that
runs `pnpm fix` on staged files.

To release, push a tag `vX.Y.Z`, or publish a GitHub release that creates it:
CI sets the version from the tag and publishes to npm.
[AGENTS.md](AGENTS.md#version-the-package-with-semver) says which number to
pick.

## Legal disclaimer

An independent, community project for interoperability and home automation.
It uses LG's published SDK, and is not affiliated with, authorized, or endorsed
by LG. All product names and trademarks are the property of their respective
owners; their use here is for identification and compatibility only.

Provided "as is", without warranty of any kind (see [LICENSE](LICENSE)); use
it at your own risk.

## License

[MIT](LICENSE). Copyright © 2026 the contributors. `thinqconnect` is
LG's, under the Apache License 2.0.
