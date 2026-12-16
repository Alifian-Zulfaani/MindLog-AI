import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildModelChain,
  isRetryableModelError,
  runWithModelFallback,
} from "./gemini";

describe("gemini fallback helper", () => {
  it("deduplicates and trims model chain while preserving order", () => {
    const chain = buildModelChain([
      " gemini-4-hydrogen ",
      "gemini-3.5-flash-lite",
      "gemini-4-hydrogen",
      "",
      undefined,
      "gemini-flash-latest",
    ]);

    assert.deepEqual(chain, [
      "gemini-4-hydrogen",
      "gemini-3.5-flash-lite",
      "gemini-flash-latest",
    ]);
  });

  it("detects retryable status codes and error messages", () => {
    assert.equal(isRetryableModelError({ status: 429 }), true);
    assert.equal(isRetryableModelError({ status: 503 }), true);
    assert.equal(isRetryableModelError({ status: 404 }), true);
    assert.equal(isRetryableModelError(new Error("Model is currently experiencing high demand")), true);
    assert.equal(isRetryableModelError(new Error("Quota exceeded for metric")), true);
    assert.equal(isRetryableModelError(new Error("Invalid JSON syntax")), false);
    assert.equal(isRetryableModelError({ status: 400, message: "Bad request" }), false);
  });

  it("falls back to the next model when retryable error occurs", async () => {
    const attempted: string[] = [];

    const result = await runWithModelFallback(
      "chat",
      ["gemini-4-hydrogen", "gemini-3.5-flash-lite", "gemini-flash-latest"],
      async (modelName) => {
        attempted.push(modelName);
        if (modelName === "gemini-4-hydrogen") {
          throw Object.assign(new Error("503 Service Unavailable"), { status: 503 });
        }
        return `ok:${modelName}`;
      }
    );

    assert.equal(result, "ok:gemini-3.5-flash-lite");
    assert.deepEqual(attempted, ["gemini-4-hydrogen", "gemini-3.5-flash-lite"]);
  });

  it("does not fall back on non-retryable errors", async () => {
    const attempted: string[] = [];

    await assert.rejects(
      () =>
        runWithModelFallback(
          "analyze",
          ["gemini-3.5-flash-lite", "gemini-flash-latest"],
          async (modelName) => {
            attempted.push(modelName);
            throw new SyntaxError("Unexpected token");
          }
        ),
      SyntaxError
    );

    assert.deepEqual(attempted, ["gemini-3.5-flash-lite"]);
  });
});
