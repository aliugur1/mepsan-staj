const { z } = require("zod");
const { PaymentType } = require("@prisma/client");

// GET /api/customers/:customerId/sales ve GET /api/pumps/:pumpId/sales sorgu parametreleri
const salesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.enum(["createdAt", "liter", "totalAmount"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// POST /api/sales gövdesi. Yakıt türü, birim fiyat ve tutar bilinçli olarak yok:
// istemciye güvenmeyip pompanın kaydından hesaplıyoruz
const createSaleSchema = z.object({
  pumpId: z.string().uuid("Geçerli bir pompa ID'si giriniz."),
  customerId: z.string().uuid("Geçerli bir müşteri ID'si giriniz.").optional(),
  liter: z
    .number("Litre sayı olmalıdır.")
    .min(0.01, "Litre 0'dan büyük olmalıdır.")
    .max(10000, "Litre en fazla 10000 olabilir.")
    .refine((v) => Number(v.toFixed(2)) === v, "Litre en fazla 2 ondalık basamak içerebilir."),
  paymentType: z.nativeEnum(PaymentType),
  plateNumber: z
    .string()
    .max(15, "Plaka en fazla 15 karakter olabilir.")
    .optional()
    .transform((val) => (val ? val.toUpperCase().replace(/\s+/g, "") : undefined)),
});

module.exports = { salesQuerySchema, createSaleSchema };
