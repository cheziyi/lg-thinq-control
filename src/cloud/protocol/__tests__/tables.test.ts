import { describe, expect, it } from "vitest";
import { APPLIANCE_TYPES } from "../../models/appliance.js";
import * as tables from "../tables.js";

describe("the cloud tables", () => {
  it("hold every device type and code as LG and the SDK write them", () => {
    expect({ ...tables }).toEqual({
      DEVICE_TYPES: {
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
      },
      NO_REPLY_ERROR_MESSAGE: "Unexpected Error",
      NO_LG_ERROR_CODE: "Unknown Error Code",
      REPLY_WITHOUT_ERROR_CODE: "unknown error code",
    });
    expect(Object.keys(tables.DEVICE_TYPES)).toEqual([...APPLIANCE_TYPES]);
  });
});
