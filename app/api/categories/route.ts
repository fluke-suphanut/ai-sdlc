import { getCategories } from "../../../lib/catalog";
import { apiError } from "../../../lib/api-error";

export const runtime = "nodejs";

export function GET() {
  try {
    return Response.json({ items: getCategories() });
  } catch (error) {
    console.error("Unable to load categories", error);
    return apiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
  }
}
