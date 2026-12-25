import type {
  AirConditionerJobMode,
  AirConditionerWindStrength,
} from "./state.js";

export interface AirConditionerTargetTemperatureRange {
  minInC: number;
  maxInC: number;
  stepInC: number;
  /** Temperatures within the range that the model does not take. */
  exceptInC: number[];
}

export interface AirConditionerWindStepRange {
  min: number;
  max: number;
  step: number;
  /** Steps within the range that the model does not take. */
  except: number[];
}

/** What `setState` takes from this model. */
export interface AirConditionerCapabilities {
  powerOn: boolean;
  jobModes: AirConditionerJobMode[];
  /** The `targetTemperatureInC` each job mode takes. A mode without an entry,
   * such as `fan`, takes none. */
  targetTemperatureRanges: Partial<
    Record<AirConditionerJobMode, AirConditionerTargetTemperatureRange>
  >;
  windStrengths: AirConditionerWindStrength[];
  windStepRange: AirConditionerWindStepRange | null;
  rotateUpDown: boolean;
  rotateLeftRight: boolean;
  powerSaveEnabled: boolean;
  displayLight: boolean;
}
