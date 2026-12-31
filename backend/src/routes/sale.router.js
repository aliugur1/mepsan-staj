const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const saleController = require("../controllers/sale.controller");
const { createSaleSchema } = require("../schemas/sales.schema");

// POST /api/sales -> yeni satış kaydı (diğer yazma işlemleri gibi sadece ADMIN)
router.post(
  "/",
  protect,
  restrictTo("ADMIN"),
  validate(createSaleSchema),
  saleController.createSale,
);

module.exports = router;
