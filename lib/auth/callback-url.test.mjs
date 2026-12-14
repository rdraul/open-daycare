import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeCallbackUrl } from "./callback-url.ts";

describe("safeCallbackUrl", () => {
  it("falls back to / when there is no callback", () => {
    assert.equal(safeCallbackUrl(undefined), "/");
    assert.equal(safeCallbackUrl(null), "/");
    assert.equal(safeCallbackUrl(""), "/");
  });

  it("honors internal relative paths, preserving query string", () => {
    assert.equal(safeCallbackUrl("/kids-profile?id=abc"), "/kids-profile?id=abc");
    assert.equal(safeCallbackUrl("/account"), "/account");
    assert.equal(safeCallbackUrl("/"), "/");
  });

  it("rejects absolute and protocol-relative external URLs", () => {
    assert.equal(safeCallbackUrl("https://evil.example/phish"), "/");
    assert.equal(safeCallbackUrl("//evil.example/phish"), "/");
    assert.equal(safeCallbackUrl("evil.example/phish"), "/");
    assert.equal(safeCallbackUrl("/\\evil.example"), "/");
  });

  it("rejects non-string values", () => {
    assert.equal(safeCallbackUrl(123), "/");
    assert.equal(safeCallbackUrl(["/kids"]), "/");
  });
});
