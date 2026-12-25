import { afterEach, describe, expect, it, vi } from "vitest";
import {
  account,
  mockApi,
  refusal,
  reply,
} from "../../cloud/__tests__/mocks/api.js";
import type { ThinqAppliance } from "../../cloud/models/appliance.js";
import { AirConditionerClient } from "../client.js";
import type { AirConditionerControl } from "../models/state.js";

const appliance: ThinqAppliance = {
  deviceId: "ac",
  deviceType: "airConditioner",
  modelName: "RAC_1",
  alias: "Bedroom",
};

const values = (...names: unknown[]) => ({
  type: typeof names[0] === "boolean" ? "boolean" : "enum",
  mode: ["r", "w"],
  value: { r: names, w: names },
});
const reading = { type: "number", mode: ["r"] };
const writableRange = (min: number, max: number, step: number) => ({
  type: "range",
  mode: ["w"],
  value: { w: { min, max, step } },
});

const profile = {
  property: {
    airConJobMode: {
      currentJobMode: values("COOL", "HEAT", "AUTO", "AIR_DRY", "FAN"),
    },
    airFlow: {
      windStrength: values("LOW", "MID", "HIGH", "AUTO"),
      windStrengthDetail: values("NATURE", "LOW", "LOW_MID", "HIGH", "GALE"),
      windStep: {
        type: "range",
        mode: ["r", "w"],
        value: { r: { min: 1, max: 7, step: 1 }, w: { min: 1, max: 7 } },
      },
    },
    airQualitySensor: {
      PM1: reading,
      PM2: reading,
      PM10: reading,
      humidity: reading,
      totalPollutionLevel: {
        type: "enum",
        mode: ["r"],
        value: { r: ["GOOD", "BAD"] },
      },
    },
    display: { light: values("ON", "OFF") },
    filterInfo: { filterRemainPercent: reading },
    operation: { airConOperationMode: values("POWER_ON", "POWER_OFF") },
    powerSave: { powerSaveEnabled: values(true, false) },
    temperatureInUnits: [
      {
        currentTemperature: reading,
        targetTemperature: reading,
        coolTargetTemperature: writableRange(16, 30, 0.5),
        heatTargetTemperature: {
          type: "range",
          mode: ["w"],
          value: { w: { min: 10, max: 28, step: 1, except: [27] } },
        },
        autoTargetTemperature: writableRange(18, 30, 1),
        unit: "C",
      },
      {
        currentTemperature: reading,
        targetTemperature: reading,
        coolTargetTemperature: writableRange(60, 86, 1),
        unit: "F",
      },
    ],
    windDirection: {
      rotateUpDown: values(true, false),
      rotateLeftRight: values(true, false),
    },
  },
};

const state = {
  airConJobMode: { currentJobMode: "COOL" },
  airFlow: { windStrength: "LOW", windStrengthDetail: "LOW_MID", windStep: 3 },
  airQualitySensor: {
    PM1: 12,
    PM2: 24,
    PM10: 7,
    humidity: 40,
    totalPollutionLevel: "GOOD",
  },
  display: { light: "OFF" },
  filterInfo: { filterRemainPercent: 98 },
  operation: { airConOperationMode: "POWER_ON" },
  powerSave: { powerSaveEnabled: false },
  temperatureInUnits: [
    { currentTemperature: 25.5, targetTemperature: 19, unit: "C" },
    { currentTemperature: 78, targetTemperature: 66, unit: "F" },
  ],
  windDirection: { rotateUpDown: true, rotateLeftRight: false },
};

const plainProfile = {
  property: {
    operation: { airConOperationMode: values("POWER_ON", "POWER_OFF") },
  },
};

const createClient = () => new AirConditionerClient(appliance, { account });
const payloads = (control: ReturnType<typeof mockApi>["control"]) =>
  control.mock.calls.map(([deviceId, payload]) => {
    expect(deviceId).toBe("ac");
    return payload;
  });

afterEach(() => vi.restoreAllMocks());

describe("AirConditionerClient", () => {
  it("throws for an appliance of another type", () => {
    expect(
      () =>
        new AirConditionerClient(
          { ...appliance, deviceType: "washer" },
          { account },
        ),
    ).toThrow("Bedroom is of type washer, not airConditioner");
  });

  it("reads what a full model takes", async () => {
    mockApi({ profile });

    const cool = { minInC: 16, maxInC: 30, stepInC: 0.5, exceptInC: [] };
    expect(await createClient().getCapabilities()).toEqual({
      powerOn: true,
      jobModes: ["cool", "heat", "auto", "airDry", "fan"],
      targetTemperatureRanges: {
        cool,
        airDry: cool,
        heat: { minInC: 10, maxInC: 28, stepInC: 1, exceptInC: [27] },
        auto: { minInC: 18, maxInC: 30, stepInC: 1, exceptInC: [] },
      },
      windStrengths: ["nature", "low", "lowMid", "high"],
      windStepRange: { min: 1, max: 7, step: 1, except: [] },
      rotateUpDown: true,
      rotateLeftRight: true,
      powerSaveEnabled: true,
      displayLight: true,
    });
  });

  it("reads what a model with a power switch alone takes", async () => {
    mockApi({ profile: plainProfile });

    expect(await createClient().getCapabilities()).toEqual({
      powerOn: true,
      jobModes: [],
      targetTemperatureRanges: {},
      windStrengths: [],
      windStepRange: null,
      rotateUpDown: false,
      rotateLeftRight: false,
      powerSaveEnabled: false,
      displayLight: false,
    });
  });

  it("reads the state", async () => {
    mockApi({ profile, state });

    expect(await createClient().getState()).toEqual({
      powerOn: true,
      jobMode: "cool",
      targetTemperatureInC: 19,
      windStrength: "lowMid",
      windStep: 3,
      rotateUpDown: true,
      rotateLeftRight: false,
      powerSaveEnabled: false,
      displayLight: false,
      currentTemperatureInC: 25.5,
      humidityInPercent: 40,
      pm1: 12,
      pm25: 24,
      pm10: 7,
      totalPollutionLevel: "good",
      filterRemainInPercent: 98,
    });
  });

  it.each([
    ["a model without the fields", plainProfile, state, { powerOn: true }],
    ["a state without the fields", profile, {}, { powerOn: null }],
    [
      "a value without a name",
      profile,
      { airFlow: { windStrengthDetail: "GALE" } },
      { powerOn: null },
    ],
    [
      "a model that lists no Celsius",
      {
        property: {
          ...profile.property,
          temperatureInUnits: [profile.property.temperatureInUnits[1]],
        },
      },
      { temperatureInUnits: [state.temperatureInUnits[1]] },
      { powerOn: null },
    ],
  ])("reads null for %s", async (_name, profile, state, expected) => {
    mockApi({ profile, state });

    expect(await createClient().getState()).toMatchObject({
      ...expected,
      jobMode: null,
      targetTemperatureInC: null,
      currentTemperatureInC: null,
      windStrength: null,
    });
  });

  it.each<[AirConditionerControl, unknown]>([
    [{ powerOn: true }, { operation: { airConOperationMode: "POWER_ON" } }],
    [{ powerOn: false }, { operation: { airConOperationMode: "POWER_OFF" } }],
    [{ jobMode: "airDry" }, { airConJobMode: { currentJobMode: "AIR_DRY" } }],
    [
      { windStrength: "lowMid" },
      { airFlow: { windStrengthDetail: "LOW_MID" } },
    ],
    [{ windStep: 7 }, { airFlow: { windStep: 7 } }],
    [{ rotateUpDown: false }, { windDirection: { rotateUpDown: false } }],
    [{ rotateLeftRight: true }, { windDirection: { rotateLeftRight: true } }],
    [{ powerSaveEnabled: true }, { powerSave: { powerSaveEnabled: true } }],
    [{ displayLight: true }, { display: { light: "ON" } }],
  ])("sends %j without reading the state", async (control, payload) => {
    const api = mockApi({ profile, state });

    await createClient().setState(control);

    expect(payloads(api.control)).toEqual([payload]);
    expect(api.getState).not.toHaveBeenCalled();
  });

  it.each([
    ["COOL", 22.5, "coolTargetTemperature"],
    ["AIR_DRY", 22.5, "coolTargetTemperature"],
    ["HEAT", 12, "heatTargetTemperature"],
    ["AUTO", 24, "autoTargetTemperature"],
  ])(
    "sets the target temperature of the mode it is in: %s",
    async (currentJobMode, targetTemperatureInC, field) => {
      const api = mockApi({
        profile,
        state: { airConJobMode: { currentJobMode } },
      });

      await createClient().setState({ targetTemperatureInC });

      expect(payloads(api.control)).toEqual([
        { temperatureInUnits: { [field]: targetTemperatureInC, unit: "C" } },
      ]);
    },
  );

  it("switches on first, and sets the temperature of the new mode", async () => {
    const api = mockApi({ profile, state });

    await createClient().setState({
      windStrength: "high",
      targetTemperatureInC: 12,
      jobMode: "heat",
      powerOn: true,
    });

    expect(payloads(api.control)).toEqual([
      { operation: { airConOperationMode: "POWER_ON" } },
      { airConJobMode: { currentJobMode: "HEAT" } },
      { temperatureInUnits: { heatTargetTemperature: 12, unit: "C" } },
      { airFlow: { windStrengthDetail: "HIGH" } },
    ]);
    expect(api.getState).not.toHaveBeenCalled();
  });

  it("switches off last", async () => {
    const api = mockApi({ profile, state });

    await createClient().setState({ powerOn: false, displayLight: false });

    expect(payloads(api.control)).toEqual([
      { display: { light: "OFF" } },
      { operation: { airConOperationMode: "POWER_OFF" } },
    ]);
  });

  it.each<[AirConditionerControl, string]>([
    [{ jobMode: "aroma" }, "no jobMode of aroma, only cool, heat"],
    [{ windStrength: "power" }, "no windStrength of power, only nature"],
    [{ windStep: 8 }, "no windStep of 8, only 1 to 7 in steps of 1"],
    [{ windStep: 1.5 }, "no windStep of 1.5"],
    [{ targetTemperatureInC: 15.5 }, "only 16 to 30 in steps of 0.5"],
    [{ targetTemperatureInC: 30.5 }, "only 16 to 30 in steps of 0.5"],
    [{ targetTemperatureInC: 20.2 }, "only 16 to 30 in steps of 0.5"],
    [{ targetTemperatureInC: Number.NaN }, "only 16 to 30 in steps of 0.5"],
    [{ jobMode: "heat", targetTemperatureInC: 27 }, "except 27"],
    [
      { jobMode: "fan", targetTemperatureInC: 20 },
      "no targetTemperatureInC in jobMode fan",
    ],
  ])("rejects %j and sends nothing", async (control, message) => {
    const api = mockApi({ profile, state });

    await expect(
      createClient().setState({ powerOn: true, ...control }),
    ).rejects.toThrow(message);
    expect(api.control).not.toHaveBeenCalled();
  });

  it.each<AirConditionerControl>([
    { jobMode: "cool" },
    { windStrength: "low" },
    { windStep: 1 },
    { powerOn: true },
    { rotateUpDown: false },
    { rotateLeftRight: false },
    { powerSaveEnabled: false },
    { displayLight: false },
    { targetTemperatureInC: 20 },
  ])("rejects %j for a model without the field", async (control) => {
    const api = mockApi({ profile: { property: {} }, state });

    await expect(createClient().setState(control)).rejects.toThrow(
      `takes no ${Object.keys(control)[0]}`,
    );
    expect(api.control).not.toHaveBeenCalled();
  });

  it("stops at the first command LG refuses", async () => {
    const api = mockApi({ profile, state });
    api.control.mockResolvedValueOnce(refusal(400, "1222", "Not connected"));

    await expect(
      createClient().setState({ powerOn: true, windStep: 2 }),
    ).rejects.toMatchObject({ httpStatusCode: 400, errorCode: "1222" });
    expect(api.control).toHaveBeenCalledOnce();
  });

  it("asks for the profile once, and again after it failed", async () => {
    const api = mockApi({ profile, state });
    api.getProfile.mockResolvedValueOnce(refusal(500, "2000", "Internal"));
    const client = createClient();

    await expect(client.getState()).rejects.toMatchObject({
      errorCode: "2000",
    });
    await Promise.all([client.getState(), client.getCapabilities()]);
    await client.getState();

    expect(api.getProfile).toHaveBeenCalledTimes(2);
  });

  it("sends the power-off after another field is refused", async () => {
    const api = mockApi({ profile, state });
    api.control.mockResolvedValueOnce(refusal(400, "2305", "Not in this mode"));

    await expect(
      createClient().setState({
        powerOn: false,
        windStep: 2,
        displayLight: true,
      }),
    ).rejects.toMatchObject({ errorCode: "2305" });
    expect(payloads(api.control)).toEqual([
      { airFlow: { windStep: 2 } },
      { operation: { airConOperationMode: "POWER_OFF" } },
    ]);
  });

  it("finishes each setState before the next, also after one rejects", async () => {
    const api = mockApi({ profile, state });
    let jobMode = "COOL";
    api.getState.mockImplementation(async () =>
      reply({ airConJobMode: { currentJobMode: jobMode } }),
    );
    api.control.mockImplementation(async (_deviceId, payload) => {
      await new Promise((resolve) => setTimeout(resolve, 2));
      jobMode =
        (payload as typeof state).airConJobMode?.currentJobMode ?? jobMode;
      return reply({});
    });
    const client = createClient();

    const results = await Promise.allSettled([
      client.setState({ powerOn: true, jobMode: "heat" }),
      client.setState({ windStep: 99 }),
      client.setState({ targetTemperatureInC: 21 }),
      client.setState({ powerOn: false, windStep: 2 }),
    ]);

    expect(results.map(({ status }) => status)).toEqual([
      "fulfilled",
      "rejected",
      "fulfilled",
      "fulfilled",
    ]);
    expect(payloads(api.control)).toEqual([
      { operation: { airConOperationMode: "POWER_ON" } },
      { airConJobMode: { currentJobMode: "HEAT" } },
      { temperatureInUnits: { heatTargetTemperature: 21, unit: "C" } },
      { airFlow: { windStep: 2 } },
      { operation: { airConOperationMode: "POWER_OFF" } },
    ]);
  });

  it("rejects when LG answers a command without a result", async () => {
    mockApi({ profile, state }).control.mockResolvedValue(reply(undefined));

    await expect(
      createClient().setState({ powerOn: true }),
    ).rejects.toMatchObject({
      message: "LG replied without a result",
      httpStatusCode: 502,
    });
  });

  it.each([
    ["no properties", {}],
    ["a null temperature", { property: { temperatureInUnits: [null] } }],
  ])("refuses a profile of %s, and asks for another", async (_name, broken) => {
    const api = mockApi({ profile, state });
    api.getProfile.mockResolvedValueOnce(reply(broken));
    const client = createClient();

    await expect(client.getCapabilities()).rejects.toMatchObject({
      name: "ThinqError",
      httpStatusCode: 502,
    });
    expect((await client.getCapabilities()).powerOn).toBe(true);
  });

  it("rejects with status 502 for a state the SDK cannot read", async () => {
    mockApi({ profile, state: { temperatureInUnits: [null] } });

    await expect(createClient().getState()).rejects.toMatchObject({
      name: "ThinqError",
      httpStatusCode: 502,
    });
  });

  it("reads a null range as one the model does not take", async () => {
    mockApi({
      profile: {
        property: {
          airFlow: {
            windStep: { ...writableRange(1, 7, 1), value: { w: null } },
          },
        },
      },
    });

    expect((await createClient().getCapabilities()).windStepRange).toBeNull();
  });

  it.each([
    ["only reports", "r", { r: ["COOL"] }],
    ["only takes", "w", { w: ["COOL"] }],
  ])(
    "reads the temperatures of a job mode the model %s",
    async (_name, mode, value) => {
      mockApi({
        profile: {
          property: {
            ...profile.property,
            airConJobMode: {
              currentJobMode: { type: "enum", mode: [mode], value },
            },
          },
        },
      });

      expect(
        Object.keys(
          (await createClient().getCapabilities()).targetTemperatureRanges,
        ),
      ).toEqual(["cool"]);
    },
  );

  it("takes no powerOn on a model that is only switched on", async () => {
    mockApi({
      profile: {
        property: { operation: { airConOperationMode: values("POWER_ON") } },
      },
    });

    expect((await createClient().getCapabilities()).powerOn).toBe(false);
  });

  it.each([
    ["profile", {}],
    ["state", { profile }],
  ])(
    "rejects with status 502 for a reply without a %s",
    async (name, replies) => {
      mockApi(replies);

      await expect(createClient().getState()).rejects.toMatchObject({
        message: `LG replied without a ${name}`,
        httpStatusCode: 502,
      });
    },
  );
});
