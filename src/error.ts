export class ThinqError extends Error {
  constructor(
    message: string,
    /** The HTTP status of LG's reply, 503 when no reply came, or 502 when the
     * reply was not one the package can read. */
    readonly httpStatusCode: number,
    /** LG's own code for the failure, such as `1222` for an appliance that is
     * not connected, or `null` when LG gave none. */
    readonly errorCode: string | null = null,
  ) {
    super(message);
    this.name = "ThinqError";
  }
}
