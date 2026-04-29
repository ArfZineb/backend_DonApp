import {
  createDonationSchema,
  loginSchema,
  registerSchema,
  stripeIntentSchema,
} from "../../src/validators";

describe("validators", () => {
  it("registerSchema accepts valid", () => {
    const r = registerSchema.parse({
      email: "user@example.com",
      password: "12345678",
      full_name: "A",
    });
    expect(r.email).toBe("user@example.com");
  });

  it("loginSchema accepts valid", () => {
    loginSchema.parse({ email: "user@example.com", password: "x" });
  });

  it("createDonationSchema requires frequency when recurring", () => {
    expect(() =>
      createDonationSchema.parse({
        campaign_id: 1,
        amount: 10,
        is_recurring: true,
        provider: "stripe",
      }),
    ).toThrow();
  });

  it("stripeIntentSchema parses paymentId", () => {
    const r = stripeIntentSchema.parse({ paymentId: 3 });
    expect(r.paymentId).toBe(3);
  });
});
