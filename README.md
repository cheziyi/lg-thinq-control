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

It controls air conditioners and dehumidifiers.

**Not released yet**: it has not been tried with a real appliance.

## Installation

```bash
npm install lg-thinq-control
```

It needs Node 22 or later, and its types are included.

Before `1.0.0`, only a minor release (`0.1.x` to `0.2.0`) can require changes
to your code, and the `^` range npm saves by default never crosses one.

## Usage

```ts
import {
  AirConditionerClient,
  getAppliances,
  type ThinqAccount,
} from "lg-thinq-control";

const account: ThinqAccount = {
  accessToken: "<your personal access token>",
  country: "GB",
  clientId: "<a UUID you generated once>",
};

const appliances = await getAppliances(account);
const appliance = appliances.find(
  (each) => each.deviceType === "airConditioner",
);
if (appliance === undefined) {
  throw new Error("The account has no air conditioner");
}

const client = new AirConditionerClient(appliance, { account });

const { jobModes, targetTemperatureRanges } = await client.getCapabilities();
const { powerOn, currentTemperatureInC } = await client.getState();
await client.setState({
  powerOn: true,
  jobMode: "cool",
  targetTemperatureInC: 24,
});
```

### Account

| Field | Holds |
| --- | --- |
| `accessToken` | A personal access token: log in at [connect-pat.lgthinq.com](https://connect-pat.lgthinq.com) with your LG account to create one |
| `country` | The country of your LG account, as two capital letters |
| `clientId` | A UUID that names this installation. Generate it once with `crypto.randomUUID()` and store it: LG may block an account that creates too many |

`getAppliances(account)` resolves with one `ThinqAppliance` for each appliance
of the account, of every type: `deviceId`, `deviceType`, `modelName` and
`alias`. `deviceType` is `null` for a type the package has no name for, and
`modelName` and `alias` when LG gives none. Store
an appliance to skip the call on later runs.

### Clients

`AirConditionerClient` takes an appliance whose `deviceType` is
`airConditioner`, and `DehumidifierClient` one whose `deviceType` is
`dehumidifier`. Each throws an `Error` for any other.

| Call | Does |
| --- | --- |
| `getCapabilities()` | Resolves with the fields and values of `setState` this model takes. It asks LG once, and the client keeps the answer |
| `getState()` | Asks LG for the settings and the readings. A field is `null` when the model lacks it or did not report it |
| `setState(control)` | Changes the fields given, with one request for each. A client finishes one call before it starts the next |

LG limits how many requests an account makes, and the package asks only when
called: choose how often to call `getState()` with that in mind.

### Air conditioner

| Field | `setState` | Holds |
| --- | --- | --- |
| `powerOn` | Yes | `true` or `false` |
| `jobMode` | Yes | `cool`, `airDry`, `fan`, `auto`, `heat`, `airClean`, `aroma` or `energySaving`: `jobModes` lists the model's |
| `targetTemperatureInC` | Yes | A temperature in the `targetTemperatureRanges` entry of the job mode. A mode without an entry, such as `fan`, takes none |
| `windStrength` | Yes | From `breeze` to `power`, or `auto`: `windStrengths` lists the model's |
| `windStep` | Yes | A number in `windStepRange` |
| `rotateUpDown`, `rotateLeftRight` | Yes | Whether the vane swings that way |
| `powerSaveEnabled`, `displayLight` | Yes | `true` or `false` |
| `currentTemperatureInC`, `humidityInPercent`, `filterRemainInPercent` | No | A number |
| `pm1`, `pm25`, `pm10` | No | A concentration, in a unit that is [not known](UNSUPPORTED.md#values) |
| `totalPollutionLevel` | No | `good`, `normal`, `bad`, `veryBad` or `invalid` |

A range holds the lowest and highest value, the step between values, and in
`exceptInC` or `except` any value within it that the model does not take.

A model that reports its temperatures only in LG's older form takes and reads
[none](UNSUPPORTED.md#the-sdk).

`setState({ targetTemperatureInC })` without a `jobMode` reads the state first,
for the mode the air conditioner is in: [DESIGN.md](DESIGN.md#the-target-temperature)
says why.

### Dehumidifier

| Field | `setState` | Holds |
| --- | --- | --- |
| `powerOn` | Yes | `true` or `false` |
| `jobMode` | Yes | `smartHumidity`, `rapidHumidity`, `quietHumidity`, `intensiveDry`, `clothesDry` or `airClean`: `jobModes` lists the model's, and is empty for a model that only reports its mode |
| `targetHumidityInPercent` | Yes | A humidity in `targetHumidityRange` |
| `windStrength` | Yes | `low`, `mid`, `high` or `auto`: `windStrengths` lists the model's |
| `currentHumidityInPercent` | No | A number |

### Errors

A call rejects with an `Error`, and changes nothing, for a field or a value the
model does not take. It rejects with a `ThinqError` when a request fails:

| Error | Meaning |
| --- | --- |
| `ThinqConnectionError` | No reply came within 15 seconds, or the connection failed. LG may have carried out the request all the same |
| `ThinqError` with an `errorCode` | LG refused the request, with its own status in `httpStatusCode` |
| `ThinqError` without one | A gateway answered in LG's place, with its status in `httpStatusCode`; or the package cannot read the reply, with status 502 |

| `errorCode` | Meaning |
| --- | --- |
| `1103` | LG does not accept the `accessToken` |
| `1222` | The appliance is not connected |
| `1306` | The account made too many requests |
| `2304` | The appliance is off, and takes no such command until it is on |

When LG refuses one field of a `setState`, the fields sent before it have been
applied and the rest are not sent, but for `powerOn: false`, which goes last
and always goes. `powerOn: true` goes first.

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
