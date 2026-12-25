import { afterEach, describe, expect, it, vi } from "vitest";
import { account, mockApi, refusal } from "../../cloud/__tests__/mocks/api.js";
import type { ThinqAppliance } from "../../cloud/models/appliance.js";
import { DehumidifierClient } from "../client.js";
import type { DehumidifierControl } from "../models/state.js";

const appliance: ThinqAppliance = {
  deviceId: "dehumidifier",
  deviceType: "dehumidifier",
  modelName: "DHUM_1",
  alias: "Basement",
};

const values = (...names: string[]) => ({
  type: "enum",
  mode: ["r", "w"],
  value: { r: names, w: names },
});
const range = { min: 30, max: 70, step: 5, except: [60] };

const profile = {
  property: {
    airFlow: { windStrengthLevel: values("LOW", "HIGH") },
    dehumidifierJobMode: {
      currentJobMode: values("SMART_HUMIDITY", "CLOTHES_DRY"),
    },
    humidity: {
      currentHumidity: {
        type: "range",
        mode: ["r"],
        value: { r: { min: 0, max: 100, step: 1 } },
      },
      targetHumidity: {
        type: "range",
        mode: ["r", "w"],
        value: { r: range, w: range },
      },
    },
    operation: { dehumidifierOperationMode: values("POWER_ON", "POWER_OFF") },
  },
};

const state = {
  airFlow: { windStrengthLevel: "HIGH" },
  dehumidifierJobMode: { currentJobMode: "SMART_HUMIDITY" },
  humidity: { currentHumidity: 80, targetHumidity: 55 },
  operation: { dehumidifierOperationMode: "POWER_OFF" },
};

const readOnlyProfile = {
  property: {
    dehumidifierJobMode: {
      currentJobMode: {
        type: "enum",
        mode: ["r"],
        value: { r: ["SMART_HUMIDITY"] },
      },
    },
  },
};

const createClient = () => new DehumidifierClient(appliance, { account });

afterEach(() => vi.restoreAllMocks());

describe("DehumidifierClient", () => {
  it("throws for an appliance of another type", () => {
    expect(
      () =>
        new DehumidifierClient(
          { ...appliance, deviceType: null, alias: null },
          { account },
        ),
    ).toThrow("dehumidifier is of type null, not dehumidifier");
  });

  it("reads what the model takes", async () => {
    mockApi({ profile });

    expect(await createClient().getCapabilities()).toEqual({
      powerOn: true,
      jobModes: ["smartHumidity", "clothesDry"],
      targetHumidityRange: {
        minInPercent: 30,
        maxInPercent: 70,
        stepInPercent: 5,
        exceptInPercent: [60],
      },
      windStrengths: ["low", "high"],
    });
  });

  it("reads a job mode the model only reports", async () => {
    mockApi({ profile: readOnlyProfile, state });
    const client = createClient();

    expect(await client.getCapabilities()).toEqual({
      powerOn: false,
      jobModes: [],
      targetHumidityRange: null,
      windStrengths: [],
    });
    expect(await client.getState()).toEqual({
      powerOn: null,
      jobMode: "smartHumidity",
      targetHumidityInPercent: null,
      windStrength: null,
      currentHumidityInPercent: null,
    });
  });

  it("reads the state", async () => {
    mockApi({ profile, state });

    expect(await createClient().getState()).toEqual({
      powerOn: false,
      jobMode: "smartHumidity",
      targetHumidityInPercent: 55,
      windStrength: "high",
      currentHumidityInPercent: 80,
    });
  });

  it("switches on first, then sends each field", async () => {
    const api = mockApi({ profile });

    await createClient().setState({
      windStrength: "low",
      targetHumidityInPercent: 45,
      jobMode: "clothesDry",
      powerOn: true,
    });

    expect(api.control.mock.calls).toEqual([
      [
        "dehumidifier",
        { operation: { dehumidifierOperationMode: "POWER_ON" } },
      ],
      [
        "dehumidifier",
        { dehumidifierJobMode: { currentJobMode: "CLOTHES_DRY" } },
      ],
      ["dehumidifier", { humidity: { targetHumidity: 45 } }],
      ["dehumidifier", { airFlow: { windStrengthLevel: "LOW" } }],
    ]);
  });

  it("switches off last", async () => {
    const api = mockApi({ profile });

    await createClient().setState({ powerOn: false, windStrength: "low" });

    expect(api.control.mock.calls.map(([, payload]) => payload)).toEqual([
      { airFlow: { windStrengthLevel: "LOW" } },
      { operation: { dehumidifierOperationMode: "POWER_OFF" } },
    ]);
  });

  it("sends the power-off after another field is refused", async () => {
    const api = mockApi({ profile });
    api.control.mockResolvedValueOnce(refusal(400, "2305", "Not in this mode"));

    await expect(
      createClient().setState({ powerOn: false, windStrength: "low" }),
    ).rejects.toMatchObject({ errorCode: "2305" });
    expect(api.control).toHaveBeenCalledTimes(2);
  });

  it("finishes each setState before the next", async () => {
    const api = mockApi({ profile });
    const client = createClient();

    await Promise.all([
      client.setState({ powerOn: true, windStrength: "low" }),
      client.setState({ powerOn: false }),
    ]);

    expect(api.control.mock.calls.map(([, payload]) => payload)).toEqual([
      { operation: { dehumidifierOperationMode: "POWER_ON" } },
      { airFlow: { windStrengthLevel: "LOW" } },
      { operation: { dehumidifierOperationMode: "POWER_OFF" } },
    ]);
  });

  it.each<[DehumidifierControl, string]>([
    [{ targetHumidityInPercent: 999 }, "only 30 to 70 in steps of 5"],
    [{ targetHumidityInPercent: 52 }, "only 30 to 70 in steps of 5"],
    [{ targetHumidityInPercent: 60 }, "except 60"],
    [{ jobMode: "airClean" }, "only smartHumidity, clothesDry"],
    [{ windStrength: "auto" }, "only low, high"],
  ])("rejects %j and sends nothing", async (control, message) => {
    const api = mockApi({ profile });

    await expect(createClient().setState(control)).rejects.toThrow(message);
    expect(api.control).not.toHaveBeenCalled();
  });

  it.each<DehumidifierControl>([
    { powerOn: true },
    { jobMode: "smartHumidity" },
    { targetHumidityInPercent: 50 },
    { windStrength: "low" },
  ])("rejects %j for a model that only reports", async (control) => {
    const api = mockApi({ profile: readOnlyProfile });

    await expect(createClient().setState(control)).rejects.toThrow(
      `takes no ${Object.keys(control)[0]}`,
    );
    expect(api.control).not.toHaveBeenCalled();
  });
});
