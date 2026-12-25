import type { ApplianceType } from "../models/appliance.js";

export const DEVICE_TYPES: Record<ApplianceType, string> = {
  airConditioner: "DEVICE_AIR_CONDITIONER",
  airPurifier: "DEVICE_AIR_PURIFIER",
  airPurifierFan: "DEVICE_AIR_PURIFIER_FAN",
  ceilingFan: "DEVICE_CEILING_FAN",
  cooktop: "DEVICE_COOKTOP",
  dehumidifier: "DEVICE_DEHUMIDIFIER",
  dishWasher: "DEVICE_DISH_WASHER",
  dryer: "DEVICE_DRYER",
  homeBrew: "DEVICE_HOME_BREW",
  hood: "DEVICE_HOOD",
  humidifier: "DEVICE_HUMIDIFIER",
  kimchiRefrigerator: "DEVICE_KIMCHI_REFRIGERATOR",
  microwaveOven: "DEVICE_MICROWAVE_OVEN",
  oven: "DEVICE_OVEN",
  plantCultivator: "DEVICE_PLANT_CULTIVATOR",
  refrigerator: "DEVICE_REFRIGERATOR",
  robotCleaner: "DEVICE_ROBOT_CLEANER",
  shoeCare: "DEVICE_SHOE_CARE",
  shoeCase: "DEVICE_SHOE_CASE",
  shoesCare: "DEVICE_SHOES_CARE",
  stickCleaner: "DEVICE_STICK_CLEANER",
  styler: "DEVICE_STYLER",
  systemBoiler: "DEVICE_SYSTEM_BOILER",
  ventilator: "DEVICE_VENTILATOR",
  washcomboMain: "DEVICE_WASHCOMBO_MAIN",
  washcomboMini: "DEVICE_WASHCOMBO_MINI",
  washer: "DEVICE_WASHER",
  washtower: "DEVICE_WASHTOWER",
  washtowerDryer: "DEVICE_WASHTOWER_DRYER",
  washtowerWasher: "DEVICE_WASHTOWER_WASHER",
  waterHeater: "DEVICE_WATER_HEATER",
  waterPurifier: "DEVICE_WATER_PURIFIER",
  wineCellar: "DEVICE_WINE_CELLAR",
};

// The SDK writes the first pair when no reply came, the first code with another
// message when it could not read the reply, and the last for a reply without a
// code.
export const NO_REPLY_ERROR_MESSAGE = "Unexpected Error";
export const NO_LG_ERROR_CODE = "Unknown Error Code";
export const REPLY_WITHOUT_ERROR_CODE = "unknown error code";
