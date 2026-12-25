export const DEHUMIDIFIER_JOB_MODES = [
  "rapidHumidity",
  "clothesDry",
  "airClean",
  "quietHumidity",
  "smartHumidity",
  "intensiveDry",
] as const;

export type DehumidifierJobMode = (typeof DEHUMIDIFIER_JOB_MODES)[number];

export const DEHUMIDIFIER_WIND_STRENGTHS = [
  "low",
  "mid",
  "high",
  "auto",
] as const;

export type DehumidifierWindStrength =
  (typeof DEHUMIDIFIER_WIND_STRENGTHS)[number];

/** What `setState` takes. */
interface DehumidifierSettings {
  powerOn: boolean;
  jobMode: DehumidifierJobMode;
  targetHumidityInPercent: number;
  windStrength: DehumidifierWindStrength;
}

export type DehumidifierControl = Partial<DehumidifierSettings>;

/** A field is `null` when the model lacks it, when the dehumidifier did not
 * report it, and when it reported a value this version of the package has no
 * name for. */
export type DehumidifierState = {
  [Field in keyof DehumidifierSettings]: DehumidifierSettings[Field] | null;
} & {
  currentHumidityInPercent: number | null;
};
