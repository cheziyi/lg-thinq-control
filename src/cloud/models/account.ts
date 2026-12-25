export interface ThinqAccount {
  /** The personal access token LG issues at https://connect-pat.lgthinq.com. */
  accessToken: string;
  /** The country the LG account is registered in, as two capital letters such
   * as `GB`. */
  country: string;
  /** A UUID that names this installation to LG. Generate one with
   * `crypto.randomUUID()`, store it, and pass the same one on every run: LG may
   * block an account that creates too many. */
  clientId: string;
}
