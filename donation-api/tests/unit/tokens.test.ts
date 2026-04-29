import { loadEnv } from "../../src/config/env";
import { decodeRefreshExpiry } from "../../src/utils/tokens";

describe("decodeRefreshExpiry", () => {
  beforeAll(() => {
    loadEnv();
  });

  it("returns a future expiry based on env", () => {
    const d = decodeRefreshExpiry();
    expect(d.getTime()).toBeGreaterThan(Date.now());
  });
});
