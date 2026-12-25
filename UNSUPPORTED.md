# Unsupported

What LG's SDK does not reach, and what neither the SDK, LG's documentation nor a
real appliance has shown: each entry is something the package cannot do, or
cannot name or read with certainty, until that changes.

## The SDK

| The SDK has no way to | So |
| --- | --- |
| Read or set the `temperature` of an air conditioner: it uses `temperatureInUnits` alone | A model whose profile has only the first has no `targetTemperatureRanges`, and its temperatures read as `null` |
| Read or set `windStrength` on an air conditioner that also has a `windStrengthDetail`: it uses the second alone | `windStrengths` leaves out a strength only the first has, which on some models is `auto` |
| Read or set the `windStrength` of a dehumidifier: it uses `windStrengthLevel` alone | A model with only the first has empty `windStrengths` |
| Set a dehumidifier's timers, or an air conditioner's `forestWind`, `airGuideWind`, `highCeilingWind`, `autoFitWind`, `concentrationWind` and `swirlWind` | No client has them |

## Requests

| Not known | So |
| --- | --- |
| Whether LG takes several groups of properties in one control request | `setState` sends one for each field: [DESIGN.md](DESIGN.md#one-request-for-each-field) |
| Whether an appliance takes another command straight after the one that switches it on | `setState` sends the next once LG has answered, and rejects when LG refuses it |

## Values

| Not known | So |
| --- | --- |
| The unit of `pm1`, `pm25` and `pm10` | The names carry none |
| Which target temperature an air conditioner takes in `airClean`, `aroma` or `energySaving` | `setState` rejects a `targetTemperatureInC` in those modes |
