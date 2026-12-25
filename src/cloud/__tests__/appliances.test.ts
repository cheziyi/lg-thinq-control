import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { ThinQApi, ThinQApiResponse } from "thinqconnect";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThinqConnectionError, ThinqError } from "../../error.js";
import { getAppliances } from "../appliances.js";
import { account, refusal, reply } from "./mocks/api.js";

const mockList = (response: ThinQApiResponse) =>
  vi
    .spyOn(ThinQApi.prototype, "asyncGetDeviceList")
    .mockResolvedValue(response);

afterEach(() => vi.restoreAllMocks());

describe("getAppliances", () => {
  it("lists every appliance, with null for a type it does not know", async () => {
    mockList(
      reply([
        {
          deviceId: "ac",
          deviceInfo: {
            deviceType: "DEVICE_AIR_CONDITIONER",
            modelName: "RAC_1",
            alias: "Bedroom",
            reportable: true,
          },
        },
        {
          deviceId: "new",
          deviceInfo: {
            deviceType: "DEVICE_TELEPORTER",
            modelName: "T_1",
            alias: "Hall",
            reportable: true,
          },
        },
      ]),
    );

    expect(await getAppliances(account)).toEqual([
      {
        deviceId: "ac",
        deviceType: "airConditioner",
        modelName: "RAC_1",
        alias: "Bedroom",
      },
      { deviceId: "new", deviceType: null, modelName: "T_1", alias: "Hall" },
    ]);
  });

  it("rejects with LG's status and code when LG refuses", async () => {
    mockList(refusal(401, "1103", "Invalid Token"));

    const error = await getAppliances(account).catch((reason) => reason);

    expect(error).toBeInstanceOf(ThinqError);
    expect(error).toMatchObject({
      message: "LG refused the request: Invalid Token (1103)",
      httpStatusCode: 401,
      errorCode: "1103",
    });
  });

  it("rejects with the status alone for an error reply without a code", async () => {
    mockList(new ThinQApiResponse(false, 502, {}));

    await expect(getAppliances(account)).rejects.toMatchObject({
      httpStatusCode: 502,
      errorCode: null,
    });
  });

  it("rejects with a ThinqConnectionError when no reply comes", async () => {
    // Port 1 refuses the connection, so the SDK's own request fails.
    vi.spyOn(ThinQApi.prototype, "_getUrlFromEndpoint").mockReturnValue(
      "http://127.0.0.1:1/devices",
    );

    const error = await getAppliances(account).catch((reason) => reason);

    expect(error).toBeInstanceOf(ThinqConnectionError);
    expect(error).toMatchObject({
      message: "LG sent no reply",
      httpStatusCode: 503,
      errorCode: null,
    });
  });

  // Each goes through the SDK's own request, so the reply is read as it reads one.
  it.each([
    ["a gateway's web page", 503, "<html>", 503],
    ["an error whose code is null", 500, '{"error":{"code":null}}', 500],
    ["a web page with status 200", 200, "<html>", 502],
    ["a body of null", 200, "null", 502],
  ])(
    "rejects with a ThinqError alone for %s",
    async (_name, status, body, httpStatusCode) => {
      const server = createServer((_request, response) => {
        response.writeHead(status, { "content-type": "application/json" });
        response.end(body);
      });
      await new Promise<void>((resolve) =>
        server.listen(0, "127.0.0.1", resolve),
      );
      const { port } = server.address() as AddressInfo;
      vi.spyOn(ThinQApi.prototype, "_getUrlFromEndpoint").mockReturnValue(
        `http://127.0.0.1:${port}/devices`,
      );

      const error = await getAppliances(account).catch((reason) => reason);
      server.close();

      expect(error).toBeInstanceOf(ThinqError);
      expect(error).not.toBeInstanceOf(ThinqConnectionError);
      expect(error).toMatchObject({ httpStatusCode, errorCode: null });
    },
  );

  it("rejects with status 502 for a reply that is not a list", async () => {
    mockList(reply({}));

    await expect(getAppliances(account)).rejects.toMatchObject({
      httpStatusCode: 502,
    });
  });

  it("lists the rest beside an appliance with parts missing", async () => {
    mockList(
      reply([
        null,
        { deviceInfo: { deviceType: "DEVICE_WASHER" } },
        { deviceId: "bare", deviceInfo: null },
        { deviceId: "washer", deviceInfo: { deviceType: "DEVICE_WASHER" } },
      ]),
    );

    expect(await getAppliances(account)).toEqual([
      { deviceId: "bare", deviceType: null, modelName: null, alias: null },
      {
        deviceId: "washer",
        deviceType: "washer",
        modelName: null,
        alias: null,
      },
    ]);
  });

  it("rejects for a country LG does not serve, naming those it does", async () => {
    const list = mockList(reply([]));

    await expect(getAppliances({ ...account, country: "gb" })).rejects.toThrow(
      /no country gb, only .*GB/,
    );
    expect(list).not.toHaveBeenCalled();
  });
});
