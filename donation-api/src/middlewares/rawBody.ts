import type { Request } from "express";

export function captureRawBody(
  req: Request,
  _res: unknown,
  buf: Buffer,
  _encoding: string,
): void {
  if (buf?.length) {
    req.rawBody = Buffer.from(buf);
  }
}
