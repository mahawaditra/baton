import { describe, it, expect } from "vitest";
import { pickOption, withParam } from "./url-params";

describe("withParam", () => {
  it("sets a single value and keeps other params", () => {
    expect(withParam("?status=pending", "q", ["biola"])).toBe(
      "?status=pending&q=biola",
    );
  });

  it("repeats the key for every value", () => {
    expect(withParam("", "location", ["Gudang", "Sekre, lantai 2"])).toBe(
      "?location=Gudang&location=Sekre%2C+lantai+2",
    );
  });

  it("replaces earlier values of the same key", () => {
    expect(withParam("?q=old&view=board", "q", ["new"])).toBe(
      "?view=board&q=new",
    );
  });

  it("leaves the search untouched when the values already match", () => {
    expect(withParam("?q=biola&tag=A&sort=type", "q", ["biola"])).toBe(
      "?q=biola&tag=A&sort=type",
    );
    expect(withParam("?tag=A&tag=B", "tag", ["A", "B"])).toBe("?tag=A&tag=B");
    expect(withParam("", "q", [])).toBe("");
  });

  it("drops the key and the question mark when nothing is left", () => {
    expect(withParam("?q=biola", "q", [])).toBe("");
  });
});

describe("pickOption", () => {
  const options = ["section", "type", "status"] as const;

  it("returns a known option", () => {
    expect(pickOption(options, "type", "section")).toBe("type");
  });

  it("falls back for unknown or missing values", () => {
    expect(pickOption(options, "brand", "section")).toBe("section");
    expect(pickOption(options, null, "section")).toBe("section");
  });
});
