const { z } = require("zod");

// GET /api/customers/:customerId/sales ve GET /api/pumps/:pumpId/sales sorgu parametreleri
const salesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.enum(["createdAt", "liter", "totalAmount"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

module.exports = { salesQuerySchema };
