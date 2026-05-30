import api from "@/lib/axios";
import type { Location, BatchSlot, Seat } from "@/store/enrollmentStore";

export const categoryService = {
  getCategories: () => api.get("/api/categories/"),

  getSubcategories: (categoryId: string) =>
    api.get(`/api/categories/with-subscription?catId=${categoryId}`),

  getHomeData: () => api.get("/api/subcategories/home"),

  getSubcategoryBySlug: (slug: string) =>
    api.get(`/api/subcategories/slug/${slug}`),

  // ── Offline funnel ────────────────────────────────────────────────────────

  /** GET /api/subcategories/:subcategoryId/locations */
  getLocationsBySubcategory: (subcategoryId: string) =>
    api.get<{ success: boolean; locations: Location[] }>(
      `/api/subcategories/${subcategoryId}/locations`
    ),

  // /** GET /api/locations/:locationId/batches?subcategoryId=... */
  // getBatchesByLocation: (locationId: string, subcategoryId: string) =>
  //   api.get<{ success: boolean; batches: BatchSlot[] }>(
  //     `/api/locations/${locationId}/batches?subcategoryId=${subcategoryId}`
  //   ),

  /** GET /api/batches/:batchId/seats */
  getSeatsByBatch: (batchId: string) =>
    api.get<{ success: boolean; seats: { total: number; grid: Seat[] } }>(
      `/api/batches/${batchId}/seats`
    ),

  /** GET /api/batches/offline/:subcategoryId/:locationId */
  getBatchesByLocation: (subcategoryId: string, locationId: string) =>
    api.get<{ success: boolean; batches: BatchSlot[] }>(
      `/api/batches/offline/${subcategoryId}/${locationId}`
    ),
};