import { listProducts } from "../../../lib/catalog";
import { apiError } from "../../../lib/api-error";
import { parseProductFilters } from "../../../lib/catalog-service";

export const runtime = "nodejs";

export function GET(request: Request) {
  const parsed = parseProductFilters(new URL(request.url).searchParams);
  if (!parsed.ok) return apiError(400, "INVALID_REQUEST", "The request is invalid.", parsed.details);

  try {
    return Response.json(listProducts(parsed.filters));
  } catch (error) {
    console.error("Unable to list products", error);
    return apiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
  }
}
