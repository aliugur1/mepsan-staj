const prisma = require("../config/db");

// Bir müşterinin ({ customerId }) veya pompanın ({ pumpId }) satışlarını
// arama/sıralama/sayfalama destekli listeler
async function searchSales(owner, { page, limit, search, sortBy, sortOrder }) {
  const where = {
    ...owner,
    ...(search
      ? {
          OR: [
            { receiptNumber: { contains: search, mode: "insensitive" } },
            { plateNumber: { contains: search, mode: "insensitive" } },
            { attendantName: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, totalItems] = await Promise.all([
    prisma.sale.findMany({
      where,
      // id: eşit değerlerde sayfalar arasında sıra değişmesin diye
      orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.sale.count({ where }),
  ]);

  return { items, totalItems };
}

module.exports = { searchSales };
