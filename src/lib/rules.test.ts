import { describe, expect, it } from "vitest";
import { canChangeMember, canSignIn } from "./rules";

describe("canSignIn", () => {
  it("lets pending and active members in", () => {
    expect(canSignIn({ status: "pending" })).toBe(true);
    expect(canSignIn({ status: "active" })).toBe(true);
  });
  it("keeps removed members out", () => {
    expect(canSignIn({ status: "removed" })).toBe(false);
  });
});

describe("canChangeMember", () => {
  it("refuses an admin changing their own record", () => {
    expect(canChangeMember({ id: 1 }, { id: 1 })).toBe(false);
    expect(canChangeMember({ id: 1 }, { id: 2 })).toBe(true);
  });
});
