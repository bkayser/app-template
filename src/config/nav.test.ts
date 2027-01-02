import { Home } from "lucide-react";
import { describe, expect, it } from "vitest";
import { isCurrent, phoneNav, type NavItem } from "./nav";

const item = (label: string, phone = false): NavItem => ({ href: `/${label}`, label, icon: Home, phone });
const labels = (items: NavItem[]) => items.map((i) => i.label);

describe("phoneNav", () => {
  it("puts every link in the bar when five or fewer", () => {
    const { bar, more } = phoneNav(["a", "b", "c", "d", "e"].map((l) => item(l)));
    expect(labels(bar)).toEqual(["a", "b", "c", "d", "e"]);
    expect(more).toEqual([]);
  });

  it("with more, shows the marked ones and puts the rest under More, in order", () => {
    const { bar, more } = phoneNav([item("a", true), item("b"), item("c", true), item("d"), item("e"), item("f", true)]);
    expect(labels(bar)).toEqual(["a", "c", "f"]);
    expect(labels(more)).toEqual(["b", "d", "e"]);
  });

  it("leaves room for More when too many are marked", () => {
    const { bar, more } = phoneNav(["a", "b", "c", "d", "e", "f"].map((l) => item(l, true)));
    expect(labels(bar)).toEqual(["a", "b", "c", "d"]);
    expect(labels(more)).toEqual(["e", "f"]);
  });
});

describe("isCurrent", () => {
  it("marks a link on its own page and the pages under it, and Home only on its own", () => {
    expect(isCurrent("/admin", "/admin")).toBe(true);
    expect(isCurrent("/admin", "/admin/members")).toBe(true);
    expect(isCurrent("/admin", "/administer")).toBe(false);
    expect(isCurrent("/", "/")).toBe(true);
    expect(isCurrent("/", "/admin")).toBe(false);
  });
});
