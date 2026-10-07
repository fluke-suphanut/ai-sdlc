import { describe, expect, it } from "vitest";
import { escapeSqlLikePattern, parseProductFilters } from "../../../lib/catalog-service";

describe("product filter business rules", () => {
  it("uses the default sort and first page", () => {
    const result = parseProductFilters(new URLSearchParams());
    expect(result).toEqual({
      ok: true,
      filters: { q: undefined, category: undefined, collection: undefined, sort: "featured", page: 1, limit: 12 },
    });
  });

  it("trims text and accepts a combined filter", () => {
    const result = parseProductFilters(new URLSearchParams("q=%20wireless%20&category=electronics&collection=sale&sort=price-desc&page=2&limit=5"));
    expect(result).toEqual({
      ok: true,
      filters: { q: "wireless", category: "electronics", collection: "sale", sort: "price-desc", page: 2, limit: 5 },
    });
  });

  it.each(["", "   ", "x".repeat(101)])("rejects an invalid search term", (q) => {
    const result = parseProductFilters(new URLSearchParams({ q }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.details.map(({ field }) => field)).toContain("q");
  });

  it.each(["Fashion", "bad_slug", "", "two--parts"]) ("rejects an invalid category slug", (category) => {
    const result = parseProductFilters(new URLSearchParams({ category }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.details.map(({ field }) => field)).toContain("category");
  });

  it("reports every invalid filter in one response", () => {
    const result = parseProductFilters(new URLSearchParams("collection=unknown&sort=random&page=0&limit=51"));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.details.map(({ field }) => field)).toEqual(["collection", "sort", "page", "limit"]);
  });

  it.each(["1.5", "NaN", "9007199254740992", "-1"]) ("rejects a non-positive or non-integer page", (page) => {
    const result = parseProductFilters(new URLSearchParams({ page }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.details.map(({ field }) => field)).toContain("page");
  });

  it("accepts the maximum page size", () => {
    expect(parseProductFilters(new URLSearchParams("limit=50"))).toMatchObject({ ok: true, filters: { limit: 50 } });
  });
});

describe("literal search terms", () => {
  it("escapes SQL LIKE wildcards and the escape character", () => {
    expect(escapeSqlLikePattern("50%_\\sale")).toBe("50\\%\\_\\\\sale");
  });
});
