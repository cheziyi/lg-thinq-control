import type { DehumidifierJobMode, DehumidifierWindStrength } from "./state.js";

export interface TargetHumidityRange {
  minInPercent: number;
  maxInPercent: number;
  stepInPercent: number;
}

/** What `setState` takes from this model. */
export interface DehumidifierCapabilities {
  powerOn: boolean;
  /** Empty for a model that only reports its job mode. */
  jobModes: DehumidifierJobMode[];
  targetHumidityRange: TargetHumidityRange | null;
  windStrengths: DehumidifierWindStrength[];
}
