const { randomBytes } = require("crypto");
const { Prisma } = require("@prisma/client");
const prisma = require("../config/db");
const ApiError = require("../utils/ApiError");
const { resetStaleCounters } = require("./pump.service");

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

// Satışı kaydeder; pompa ve müşteri toplamlarını aynı transaction içinde günceller
async function createSale(
  { pumpId, customerId, liter, paymentType, plateNumber },
  attendantName,
) {
  return prisma.$transaction(async (tx) => {
    const pump = await tx.pump.findUnique({ where: { id: pumpId } });
    if (!pump) throw new ApiError(404, "NOT_FOUND", "Pompa bulunamadı.");
    if (pump.status !== "ACTIVE") {
      throw new ApiError(409, "PUMP_NOT_ACTIVE", "Pompa aktif değil, satış yapılamaz.");
    }
    if (customerId) {
      const customer = await tx.customer.findUnique({ where: { id: customerId } });
      if (!customer) throw new ApiError(404, "NOT_FOUND", "Müşteri bulunamadı.");
      if (customer.status !== "ACTIVE") {
        throw new ApiError(409, "CUSTOMER_NOT_ACTIVE", "Müşteri pasif, satış yapılamaz.");
      }
    }

    const totalAmount = new Prisma.Decimal(liter).mul(pump.unitPrice).toDecimalPlaces(2);
    const now = new Date();
    const day = now.toISOString().slice(0, 10).replaceAll("-", "");
    const sale = await tx.sale.create({
      data: {
        receiptNumber: `F-${day}-${randomBytes(4).toString("hex").toUpperCase()}`,
        pumpId,
        customerId,
        fuelType: pump.fuelType,
        liter,
        unitPrice: pump.unitPrice,
        totalAmount,
        paymentType,
        plateNumber,
        attendantName,
        createdAt: now,
      },
    });

    await resetStaleCounters(tx);
    await tx.pump.update({
      where: { id: pumpId },
      data: {
        dailyLiter: { increment: liter },
        dailyRevenue: { increment: totalAmount },
        monthlyLiter: { increment: liter },
        monthlyRevenue: { increment: totalAmount },
        totalLiter: { increment: liter },
        totalRevenue: { increment: totalAmount },
        lastSaleAt: now,
      },
    });
    if (customerId) {
      await tx.customer.update({
        where: { id: customerId },
        data: {
          totalLiter: { increment: liter },
          totalPurchase: { increment: totalAmount },
          purchaseCount: { increment: 1 },
          lastPurchaseAt: now,
        },
      });
    }
    await tx.activity.create({
      data: {
        type: "SALE_COMPLETED",
        title: `Satış yapıldı: ${pump.name}`,
        description: `${liter} L, ${totalAmount} TL`,
        entityType: "Sale",
        entityId: sale.id,
        severity: "LOW",
      },
    });
    return sale;
  });
}

module.exports = { searchSales, createSale };
