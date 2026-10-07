import { getProduct } from "../../../../lib/catalog";
import { apiError } from "../../../../lib/api-error";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  try {
    const { productId } = await params;
    const product = getProduct(productId);
    if (!product) return apiError(404, "NOT_FOUND", "The requested resource was not found.");
    return Response.json(product);
  } catch (error) {
    console.error("Unable to load product", error);
    return apiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
  }
}
