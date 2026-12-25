export class ThinqError extends Error {
  constructor(
    message: string,
    /** The HTTP status of LG's reply, or 500 when no reply came. */
    readonly httpStatusCode: number,
  ) {
    super(message);
    this.name = "ThinqError";
  }
}
