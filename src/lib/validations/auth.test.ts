import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isEmailIdentifier,
  loginPasswordSchema,
  registerSchema,
  resetPasswordSchema,
  usernameSchema,
} from "./auth";

describe("auth validation schemas", () => {
  it("normalizes and validates usernames", () => {
    const valid = usernameSchema.safeParse(" Alifian_99 ");
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data, "alifian_99");
    }

    assert.equal(usernameSchema.safeParse("ab").success, false);
    assert.equal(usernameSchema.safeParse("user name").success, false);
    assert.equal(usernameSchema.safeParse("user@name").success, false);
  });

  it("distinguishes email vs username identifiers", () => {
    assert.equal(isEmailIdentifier("user@example.com"), true);
    assert.equal(isEmailIdentifier("alifian_99"), false);
  });

  it("validates login credentials", () => {
    assert.equal(
      loginPasswordSchema.safeParse({ identifier: "alifian", password: "secret" }).success,
      true
    );
    assert.equal(
      loginPasswordSchema.safeParse({ identifier: "ab", password: "secret" }).success,
      false
    );
    assert.equal(
      loginPasswordSchema.safeParse({ identifier: "alifian", password: "" }).success,
      false
    );
  });

  it("validates registration and password confirmation", () => {
    const mismatch = registerSchema.safeParse({
      fullName: "Alifian",
      username: "alifian",
      email: "a@example.com",
      password: "Password123",
      confirmPassword: "Password999",
    });
    assert.equal(mismatch.success, false);

    const valid = registerSchema.safeParse({
      fullName: "Alifian",
      username: "alifian",
      email: "A@Example.com",
      password: "Password123",
      confirmPassword: "Password123",
    });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.email, "a@example.com");
    }
  });

  it("validates reset password confirmation", () => {
    assert.equal(
      resetPasswordSchema.safeParse({ password: "short", confirmPassword: "short" }).success,
      false
    );
    assert.equal(
      resetPasswordSchema.safeParse({ password: "Password123", confirmPassword: "Password123" })
        .success,
      true
    );
  });
});
