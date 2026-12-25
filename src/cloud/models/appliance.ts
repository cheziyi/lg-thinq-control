export const APPLIANCE_TYPES = [
  "airConditioner",
  "airPurifier",
  "airPurifierFan",
  "ceilingFan",
  "cooktop",
  "dehumidifier",
  "dishWasher",
  "dryer",
  "homeBrew",
  "hood",
  "humidifier",
  "kimchiRefrigerator",
  "microwaveOven",
  "oven",
  "plantCultivator",
  "refrigerator",
  "robotCleaner",
  "shoeCare",
  "shoeCase",
  "shoesCare",
  "stickCleaner",
  "styler",
  "systemBoiler",
  "ventilator",
  "washcomboMain",
  "washcomboMini",
  "washer",
  "washtower",
  "washtowerDryer",
  "washtowerWasher",
  "waterHeater",
  "waterPurifier",
  "wineCellar",
] as const;

export type ApplianceType = (typeof APPLIANCE_TYPES)[number];

export interface ThinqAppliance {
  /** LG's id for the appliance: key a stored appliance on it. */
  deviceId: string;
  /** `null` for a type LG added after this version of the package. */
  deviceType: ApplianceType | null;
  /** `null` when LG gives none. */
  modelName: string | null;
  /** The name the user gave the appliance in the LG ThinQ app, or `null` when
   * LG gives none. */
  alias: string | null;
}
