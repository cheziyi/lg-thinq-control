# Design

## LG's SDK

The package reaches LG through
[`thinqconnect`](https://www.npmjs.com/package/thinqconnect), the SDK LG
publishes for its ThinQ Connect API, and adds the types and the checks the SDK
leaves out.

- A caller signs in with a personal access token that LG issues, so the
  package handles no password.
- The SDK holds the routes, the API key, the regions, the MQTT certificate and
  the properties of each kind of appliance, and LG changes them there.
- The SDK alone is hard to call safely: `getStatus("targetHumidity")` returns
  `unknown`, a property is a string the compiler does not check, and a failed
  request resolves like one that worked.

Rejected: calling the ThinQ Connect API directly.

- The package would repeat the SDK's certificate request, MQTT connection and
  appliance profiles, and follow each change LG makes to them.

Rejected: the cloud that the LG ThinQ app signs in to.

- It takes the account's password and keys that LG does not publish, and LG's
  SDK warns that clients of it may stop working without notice.

## One request for each field

`setState` sends one request for each field of the control, in turn.

- LG documents a control request as one property, or one group of them such as
  a temperature and its unit. Whether it takes several groups at once is
  [not known](UNSUPPORTED.md#requests).
- `powerOn: true` goes first and `powerOn: false` last: LG refuses a target
  temperature, among others, to an appliance that is off.
- `powerOn: false` goes even when LG refused a field before it: a caller that
  switches an appliance off wants it off above all.
- A client finishes one `setState` before it starts the next. A caller that
  sets a mode and a temperature in two calls at once would otherwise set the
  temperature of the mode before.

A request LG refuses leaves the earlier ones applied. `setState` checks every
field against the profile before it sends the first, so a value the model does
not take changes nothing.

## The target temperature

`targetTemperatureInC` is one field, and the air conditioner has one for each of
cooling, heating and auto. `setState` writes the one for the `jobMode` in the
same control, or else reads the state for the mode the air conditioner is in.

Rejected: a field for each, such as `coolTargetTemperatureInC`.

- LG documents a different request for each mode, so each caller would have to
  read the mode and choose.

Not built: Fahrenheit. LG reports every temperature in Celsius beside it, and a
caller that shows Fahrenheit converts.

## The SDK's version

`package.json` pins `thinqconnect` to one exact version.

- Every release so far is a beta, and a caret range on one installs the next
  beta without a change here.
- The package depends on how the SDK fails, which its types do not show:
  [AGENTS.md](AGENTS.md#wrapping-the-sdk) lists each case. Read the SDK's
  release notes and check that list before raising the version.

## The native MQTT library

`pnpm-workspace.yaml` denies `aws-crt`, a dependency of the SDK, its install
script.

- The script compiles the library only where `aws-crt` ships no binary for the
  platform. It ships one for macOS and Linux on x64 and arm64, and for Windows
  on x64.

## Exports

`src/index.ts` names each export.

Rejected: `export *` from every module, which would export each `protocol/`
function and table.

- Every rename inside the package would then be a breaking change.

Rejected: exporting the SDK's own classes beside the package's.

- A new version of the SDK that renamed one would then break callers.

## Node version

`engines` in `package.json` accepts Node 22 and later: the oldest release
line Node still maintains, and the oldest the tests run on.

Not built: Node 16 to 20, which the SDK accepts. Those lines are past their
end of life, and the test runner needs Node 22.12, so nothing would check that
a release works on them.
