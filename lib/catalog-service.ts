export type ProductFilters = {
  q?: string;
  category?: string;
  collection?: "new-arrivals" | "best-sellers" | "sale";
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  page: number;
  limit: number;
};

type ValidationDetail = { field: string; reason: string };
type FilterResult =
  | { ok: true; filters: ProductFilters }
  | { ok: false; details: ValidationDetail[] };

const collections = ["new-arrivals", "best-sellers", "sale"] as const;
const sorts = ["featured", "price-asc", "price-desc", "newest"] as const;

export function parseProductFilters(params: URLSearchParams): FilterResult {
  const q = params.get("q")?.trim();
  const category = params.get("category")?.trim();
  const collection = params.get("collection");
  const sort = params.get("sort") ?? "featured";
  const page = Number(params.get("page") ?? "1");
  const limit = Number(params.get("limit") ?? "12");
  const details: ValidationDetail[] = [];

  if (params.has("q") && (!q || q.length > 100)) details.push({ field: "q", reason: "Must contain 1 to 100 characters." });
  if (params.has("category") && (!category || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category))) details.push({ field: "category", reason: "Must be a category slug." });
  if (collection !== null && !collections.includes(collection as typeof collections[number])) details.push({ field: "collection", reason: "Must be new-arrivals, best-sellers, or sale." });
  if (!sorts.includes(sort as typeof sorts[number])) details.push({ field: "sort", reason: "Unsupported sort order." });
  if (!Number.isSafeInteger(page) || page < 1) details.push({ field: "page", reason: "Must be a positive integer." });
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) details.push({ field: "limit", reason: "Must be between 1 and 50." });

  if (details.length) return { ok: false, details };
  return {
    ok: true,
    filters: {
      q, category,
      collection: (collection ?? undefined) as ProductFilters["collection"],
      sort: sort as ProductFilters["sort"], page, limit,
    },
  };
}

export function escapeSqlLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, "\\$&");
}
