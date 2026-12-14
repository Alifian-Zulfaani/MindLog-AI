import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { entryIdSchema, journalSchema, profileSchema } from "./journal";

describe("validation schemas", () => {
  it("rejects whitespace-only or too-short journal content", () => {
    const whitespaceOnly = journalSchema.safeParse({ content: "          " });
    assert.equal(whitespaceOnly.success, false);

    const valid = journalSchema.safeParse({ content: "  Hari ini cukup melelahkan tapi lega.  " });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.content, "Hari ini cukup melelahkan tapi lega.");
    }
  });

  it("validates UUIDs for entryIdSchema", () => {
    assert.equal(entryIdSchema.safeParse("not-a-uuid").success, false);
    assert.equal(entryIdSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success, true);
  });

  it("validates display name length", () => {
    assert.equal(profileSchema.safeParse({ fullName: " A " }).success, false);
    assert.equal(profileSchema.safeParse({ fullName: "Alifian" }).success, true);
  });
});
