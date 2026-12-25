import { ThinQApi, ThinQApiResponse } from "thinqconnect";
import { vi } from "vitest";
import type { ThinqAccount } from "../../models/account.js";

export const account: ThinqAccount = {
  accessToken: "token",
  country: "GB",
  clientId: "9b2f8a52-6d3e-4a0b-8f5c-0d6e7a1b2c3d",
};

export const reply = (response: unknown) =>
  new ThinQApiResponse(true, 200, { response });

export const refusal = (status: number, code: string, message: string) =>
  new ThinQApiResponse(false, status, { error: { code, message } });

/** Answers in place of LG, below the SDK's own classes, so that each control is
 * the payload the SDK built. */
export function mockApi(replies: { profile?: unknown; state?: unknown } = {}) {
  return {
    getProfile: vi
      .spyOn(ThinQApi.prototype, "asyncGetDeviceProfile")
      .mockImplementation(async () => reply(replies.profile)),
    getState: vi
      .spyOn(ThinQApi.prototype, "asyncGetDeviceStatus")
      .mockImplementation(async () => reply(replies.state)),
    control: vi
      .spyOn(ThinQApi.prototype, "asyncPostDeviceControl")
      .mockImplementation(async () => reply({})),
  };
}
