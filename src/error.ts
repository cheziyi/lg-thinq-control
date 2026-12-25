export class ThinqError extends Error {
  constructor(
    message: string,
    /** The HTTP status of LG's reply, or 502 when the package cannot read the
     * reply. */
    readonly httpStatusCode: number,
    /** LG's own code for the failure, such as `1222` for an appliance that is
     * not connected, or `null` when LG gave none. */
    readonly errorCode: string | null = null,
  ) {
    super(message);
    this.name = "ThinqError";
  }
}

/** No reply came from LG: the connection failed, or 15 seconds passed. LG may
 * have carried out the request all the same. */
export class ThinqConnectionError extends ThinqError {
  constructor(message: string) {
    super(message, 503);
    this.name = "ThinqConnectionError";
  }
}
