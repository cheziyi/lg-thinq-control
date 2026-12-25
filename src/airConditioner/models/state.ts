export const AIR_CONDITIONER_JOB_MODES = [
  "cool",
  "airDry",
  "fan",
  "auto",
  "heat",
  "airClean",
  "aroma",
  "energySaving",
] as const;

/** `airDry` dehumidifies. */
export type AirConditionerJobMode = (typeof AIR_CONDITIONER_JOB_MODES)[number];

export const AIR_CONDITIONER_WIND_STRENGTHS = [
  "breeze",
  "nature",
  "slow",
  "slowLow",
  "low",
  "lowMid",
  "mid",
  "midHigh",
  "high",
  "power",
  "auto",
] as const;

export type AirConditionerWindStrength =
  (typeof AIR_CONDITIONER_WIND_STRENGTHS)[number];

export const AIR_CONDITIONER_TOTAL_POLLUTION_LEVELS = [
  "invalid",
  "good",
  "normal",
  "bad",
  "veryBad",
] as const;

export type AirConditionerTotalPollutionLevel =
  (typeof AIR_CONDITIONER_TOTAL_POLLUTION_LEVELS)[number];

/** What `setState` takes. */
interface AirConditionerSettings {
  powerOn: boolean;
  jobMode: AirConditionerJobMode;
  targetTemperatureInC: number;
  windStrength: AirConditionerWindStrength;
  /** The wind as a number, on a model whose `windStepRange` is not `null`. */
  windStep: number;
  /** Whether the vane swings up and down. */
  rotateUpDown: boolean;
  /** Whether the vane swings left and right. */
  rotateLeftRight: boolean;
  powerSaveEnabled: boolean;
  displayLight: boolean;
}

export type AirConditionerControl = Partial<AirConditionerSettings>;

/** A field is `null` when the model lacks it, when the air conditioner did not
 * report it, and when it reported a value this version of the package has no
 * name for. */
export type AirConditionerState = {
  [Field in keyof AirConditionerSettings]: AirConditionerSettings[Field] | null;
} & {
  currentTemperatureInC: number | null;
  humidityInPercent: number | null;
  /** LG does not document the unit: see UNSUPPORTED.md. */
  pm1: number | null;
  /** LG does not document the unit: see UNSUPPORTED.md. */
  pm25: number | null;
  /** LG does not document the unit: see UNSUPPORTED.md. */
  pm10: number | null;
  totalPollutionLevel: AirConditionerTotalPollutionLevel | null;
  filterRemainInPercent: number | null;
};
