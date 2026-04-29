import type { JwtPayload } from "../types";
export declare function signAccessToken(payload: JwtPayload): string;
export declare function decodeRefreshExpiry(): Date;
