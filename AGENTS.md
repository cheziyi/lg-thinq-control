# Working in this repository

Everything a reader acts on is in [README.md](README.md). A decision that took
an argument to reach goes in [DESIGN.md](DESIGN.md); read it before
changing the code it covers.

## Instructions for agents

- **Put a standing instruction in this file, not in agent memory.** This file
  reaches every agent and every contributor; memory reaches one agent on one
  machine.
- **Write only rules that bind future work.** An instruction given for one task
  is carried out in that task and not recorded here, and so is the history of
  how a rule came about.

## Before you write code

- **Check the dependency's defaults first.** Read what a library or the
  platform already does before writing code to do it.
- **KISS and YAGNI.** Keep it thin. Push test machinery into the test file
  rather than adding an injection point to production code.
- **Delete anything you did not use.**
- **Add a dependency only when it earns more than it replaces.**
- **No configuration value without a reason.** Keep a tool's default unless a
  specific requirement forces the change, and write the reason in a comment
  beside the value. Where the format takes no comment, such as `package.json`,
  record it in `DESIGN.md`.
- **The package never reads the environment.** Nothing under `src/` reads
  `process.env` or picks up configuration on the caller's behalf: the caller
  passes it in.

## Wrapping the SDK

The package puts a typed interface on
[`thinqconnect`](https://github.com/thinq-connect/jsthinqconnect), LG's own
SDK for the ThinQ Connect API. [DESIGN.md](DESIGN.md#lgs-sdk) says why.

- **Reach LG only through the SDK.** Write no route, header, key or MQTT
  connection here. Where the SDK lacks something, list it in
  [UNSUPPORTED.md](UNSUPPORTED.md) and raise it with LG.
- **Take a fact from the first of these that states it**:
  1. The installed version of the SDK, under `node_modules/thinqconnect`: how a
     call behaves, and the properties of each kind of appliance.
  2. [LG's ThinQ Connect documentation](https://smartsolution.developer.lge.com/en/apiManage/thinq_connect):
     what a property means, and the values it takes.
  3. A profile or a state that a real appliance returned.
  4. [LG's Python SDK](https://github.com/thinq-connect/pythinqconnect), for
     what LG's error codes mean: the others do not say.

  Anything else is a lead to confirm against one of these.
- **Never ship a guess.** List what none of them states in
  [UNSUPPORTED.md](UNSUPPORTED.md). List nothing there that is known: not what
  was tested, nor what the package has not built yet.
- **Read what one appliance supports from its profile.** Modes, fan speeds and
  ranges differ between models of the same kind, so never assume that a value
  LG documents is one this appliance takes.
- **Polling is the caller's**: the package asks LG only when called.
- **Keep the SDK out of the public types.** A caller never passes or receives a
  `thinqconnect` class, property name or `unknown`.

The SDK does these, so handle each where the package calls it:

| The SDK | So the package |
| --- | --- |
| Resolves a failed request with an `errorCode`, and never rejects | Throws a `ThinqError` for a reply that has one |
| Reports status 500 when no reply came at all | Tells it by the `errorCode` the SDK writes, and throws a `ThinqConnectionError` |
| Resolves a reply that is not LG's, such as a proxy's web page with status 200, without a `body` | Reads every reply through `requestObject`, a command's as well |
| Throws a `TypeError` for a profile or a state whose parts have another shape | Throws a `ThinqError` with status 502, and does not keep the profile |
| Throws a bare `Error` for a mode or a fan speed outside the profile, and for a country it does not know | Throws its own error, naming the values allowed |
| Sends a number set through `doAttributeCommand` or `doMultiAttributeCommand`, such as a target humidity, without checking its range | Checks it against the profile's `min`, `max`, `step` and `except` first |
| Returns `null` from `getStatus` both for a property the appliance lacks and for one it did not report | Reads both as `null`, and says in `getCapabilities` what the appliance takes |
| Throws a `TypeError` from `getStatus` for a property the profile leaves out of a resource it has, such as a temperature in Celsius | Looks the property up in `profiles.propertyMap` first |
| Keeps the state on the appliance's instance | Builds a new instance for each call |
| Resolves `asyncConnectMqtt` when the connection fails, and logs the reason to the console | Reads the client's `state` after connecting |

## Layers

Give `src/` one folder for the account, `cloud/`, and one for each kind of
appliance, such as `airConditioner/`. An appliance's folder imports from
`cloud/`, and `cloud/` from none of them. Create a folder with the first code
that goes in it, and give each the same layers:

| Path | Holds | Never holds |
| --- | --- | --- |
| `models/` | The types a caller passes and receives | An SDK type, property name or value |
| `protocol/` | Every SDK property name and value, as pure functions between those and models | A call that reaches LG |
| Any other file, such as `client.ts` | Which SDK call to make, in what order, through which `protocol/` function | An SDK property name or value |

- **Describe a capability in the vocabulary of the control it limits**:
  `jobModes: AirConditionerJobMode[]`, not the profile's entry.
- **Pass a value of LG's through a model only when what it stands for is not
  known**, and list it in [UNSUPPORTED.md](UNSUPPORTED.md).
- **Keep a table of names or values in its folder's `protocol/tables.ts`**, and
  write each entry out again in `tables.test.ts`. Every function reads a
  table, so a wrong value is wrong everywhere and the tests still agree: the
  test is the second writing that catches it.
- **Share a name between kinds of appliance only once a second kind uses it.**
- **Export from `src/index.ts` only what a caller calls, passes or
  receives**: a client, an account call, a model, an error, and the options
  of each. Name each export there, never `export *`, and add it to
  `src/__tests__/index.test.ts`. A `protocol/` function stays inside the
  package: [DESIGN.md](DESIGN.md#exports) says why.
- **Test against profiles and states, not against LG.** Give the SDK's own
  appliance class a profile and stub the `ThinQApi` it sends through, so a test
  covers the payload the SDK builds.

## Comments

- **No comments except gotchas.** A comment explains behaviour the reader
  cannot see. A comment that restates the line below it gets deleted.
- **Write a gotcha on an export or its public member as `/** */`, not `//`**:
  a caller's editor shows it. Write it as prose, without `@param` or
  `@returns` tags.
- **State an optional option's default in its `/** */`**, as a sentence:
  `Defaults to 10000.` An option that forwards to another type's field repeats
  the value and links to that field for the rest: a caller's editor shows only
  the comment on the option they hover.
- **Two markers, each with its own meaning.** Capitalise each one, and write
  the text after it as a full sentence.
  - `// TechDebt:` marks a shortcut taken because doing it properly is not worth
    it today. The marker carries its own reasoning, and that reasoning never
    moves to `DESIGN.md`: what was cut short, why that is acceptable now, and
    what pays it back.
  - `// TODO:` is work not yet done, due as a next step.

## Names

- **Abbreviate only where the abbreviation is well known.** `Info`, `Config`,
  `min`, `max`, and an initialism such as `UUID`, `MAC` or `URL` are. Write any
  other word in full: `parameters`, not `params`; `options`, not `opts`;
  `temperature`, not `temp`. A name the SDK defines keeps its spelling.
- **Name a file for what it exports, and let its folder carry the rest**:
  `airConditioner/client.ts`, not `airConditioner/airConditionerClient.ts`.
  Keep the name singular unless the export's own name is plural.
- **Name a field and a value what LG names it**, written out by the rules
  above. Where LG's name is not known, follow its name for the nearest thing,
  and list the field in [UNSUPPORTED.md](UNSUPPORTED.md).
- **Model a field that holds a named mode as that mode**, a union of LG's names
  for its values, never a boolean for one of them. Only a field that is on or
  off alone is a boolean.
- **Prefix an export with `Thinq` when its bare name is a word the caller's own
  code would also use**: `ThinqError`. Leave a name that is already specific
  bare: `ApplianceType`. Write `Thinq` in code and `ThinQ` in prose.
- **A function is its verb plus the bare noun**: `getAppliances`, not
  `getThinqAppliances`. Its argument and return types already say `Thinq`.
- **An export for one kind of appliance puts that kind in front**:
  `AirConditionerState`. A second kind then has a state of its own to name.
- **A `protocol/` function that converts starts with the verb for its
  conversion**:

  | Verb | Turns |
  | --- | --- |
  | `parse` | A profile, a state or a reply into a model |
  | `encode`, `decode` | One value to and from LG's |
  | `build` | A control into the SDK properties to write |

- **A constant holding several values is plural**, and a list of a type's
  values takes the type's name: `APPLIANCE_TYPES` for `ApplianceType`.
- **An options type is its function's or class's name plus `Options`**:
  `AirConditionerClientOptions`.
- **A name carrying a unit spells it after `In`**. Milliseconds abbreviates to
  `Ms` and degrees Celsius to `C`: `timeoutInMs`, `targetTemperatureInC`,
  `humidityInPercent`. A reading whose unit LG does not document carries none,
  and is listed in [UNSUPPORTED.md](UNSUPPORTED.md): `pm25`.

## Version the package with semver

Leave `version` in `package.json` at `0.0.0`: publishing a GitHub release sets
the version from its tag, and CI publishes the package. Pick the release's
version by what the changes since the last release do to everyone who installs
the package:

| The change | Bump | Example |
| --- | --- | --- |
| A bug fix, or anything a caller's code survives untouched | Patch | `1.4.2` → `1.4.3` |
| A capability added: a new export, a new optional field | Minor | `1.4.2` → `1.5.0` |
| A caller has to be edited: an export removed or renamed, a signature changed, an optional field made required | Major | `1.4.2` → `2.0.0` |

Before `1.0.0`, a change that makes callers edit their code bumps the minor
(`0.13.0` → `0.14.0`), and everything else bumps the patch. Take the level of
the largest change in the release.

**Break the API for a better structure.** Never keep a worse shape to spare
callers an edit: the break costs a minor bump and a line in the release
notes.

## Prose

Apply these to every sentence: a comment, a test name, a doc, a commit
message, a pull request.

- **Describe the appliance, not a source.** State what LG's API or an appliance
  accepts and returns, in its own terms. Name the SDK where its behaviour is
  the reason for the code. Cite no other client or tool as the source of a
  behaviour.
- **Say who does what, in order.** "`fetch` times out, so the transport throws a
  `ThinqError` with status 504", never "a timeout surfaces as a 504".
- **Call a thing what the code calls it.** A buzzword or metaphor makes the
  reader translate it before they can act on it. Name the function, the
  endpoint, or the check.
- **Delete rather than rephrase** a comment restating the command beside it, an
  example repeating an earlier one, a consequence anyone already knows, an
  aphorism standing where an instruction belongs, and a generic caution in
  place of the specific trap.
- **One fact has one home.** Explain it where it is decided, and link to that
  from everywhere else.

## Documents

- **Say what to do, not what the project is.** Write only what a reader acts
  on: how to install it, how to call it, what it answers, what breaks. Prefer a
  table or a code block to a paragraph, and cut any sentence the reader would
  not miss.
- **The instruction comes first, the reason second.** Open on the imperative
  and put the reason behind a colon or a dash. The reason stays; only its
  position changes.
- **A heading names what is under it.** "Caching", not "What it is careful
  about". A table column is `Holds`, `Meaning`, or `Why`, never `Is`.
- **Record a decision where it will be read again.** A decision whose
  alternative was built and rejected goes in `DESIGN.md`: what was chosen, what
  was rejected, and the fact that decided it. The README links to it in one line
  and carries none of the argument.

## Pull requests

- **A person merges.** Never merge a pull request unless told to merge that
  one, even when it is green and approved. Stop at ready to merge, and say which
  pull request to merge and what it unblocks.
- **Resolve a review thread once its fix is pushed**, with the GraphQL
  `resolveReviewThread` mutation. Leave a thread open only while it is
  unaddressed or waits on a person's decision.
