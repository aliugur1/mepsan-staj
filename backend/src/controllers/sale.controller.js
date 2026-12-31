const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const saleService = require("../services/sale.service");

// Yeni satış oluşturur; görevli adı giriş yapan kullanıcıdan alınır
exports.createSale = asyncHandler(async (req, res) => {
  const attendantName = `${req.user.firstName} ${req.user.lastName}`;
  const sale = await saleService.createSale(req.body, attendantName);
  return success(res, {
    status: 201,
    message: "Satış oluşturuldu.",
    data: sale,
  });
});
