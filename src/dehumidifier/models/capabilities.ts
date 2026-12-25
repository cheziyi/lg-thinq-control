import type { DehumidifierJobMode, DehumidifierWindStrength } from "./state.js";

export interface DehumidifierTargetHumidityRange {
  minInPercent: number;
  maxInPercent: number;
  stepInPercent: number;
  /** Humidities within the range that the model does not take. */
  exceptInPercent: number[];
}

/** What `setState` takes from this model. */
export interface DehumidifierCapabilities {
  powerOn: boolean;
  /** Empty for a model that only reports its job mode. */
  jobModes: DehumidifierJobMode[];
  targetHumidityRange: DehumidifierTargetHumidityRange | null;
  windStrengths: DehumidifierWindStrength[];
}
