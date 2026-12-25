import type {
  AirConditionerJobMode,
  AirConditionerWindStrength,
} from "./state.js";

export interface TargetTemperatureRange {
  minInC: number;
  maxInC: number;
  stepInC: number;
}

export interface WindStepRange {
  min: number;
  max: number;
  step: number;
}

/** What `setState` takes from this model. */
export interface AirConditionerCapabilities {
  powerOn: boolean;
  jobModes: AirConditionerJobMode[];
  /** The `targetTemperatureInC` each job mode takes. A mode without an entry,
   * such as `fan`, takes none. */
  targetTemperatureRanges: Partial<
    Record<AirConditionerJobMode, TargetTemperatureRange>
  >;
  windStrengths: AirConditionerWindStrength[];
  windStepRange: WindStepRange | null;
  rotateUpDown: boolean;
  rotateLeftRight: boolean;
  powerSaveEnabled: boolean;
  displayLight: boolean;
}
