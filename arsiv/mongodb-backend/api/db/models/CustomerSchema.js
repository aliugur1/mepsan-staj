const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    customerType: {
      type: String,
      required: true,
      enum: ["INDIVIDUAL", "CORPORATE"],
    },
    //burada return ile kurumsal ise company name zorunlu isim ve last name zorunlu değil yapıyoruz
    firstName: {
      type: String,
      trim: true,
      required: function () {
        return this.customerType === "INDIVIDUAL";
      },
    },
    lastName: {
      type: String,
      trim: true,
      required: function () {
        return this.customerType === "INDIVIDUAL";
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true, // Başındaki ve sonundaki boşlukları siler
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Lütfen geçerli bir e-posta adresi giriniz",
      ], // E-posta formatı kontrolü (Regex)
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: [11, "Telefon numarası en az 11 karakter olmalıdır."],
      maxlength: [11, "Telefon numarası en fazla 11 karakter olmalıdır."],
      match: [/^[0-9]+$/, "Lütfen sadece rakam giriniz."], // Harf veya boşluk girilmesini engeller
    },
    //plakayı uppercase büyük yazdırır replace aradaki boşlukları kaldırır
    plateNumber: {
      type: String,
      default: null,
      set: function (v) {
        if (!v) return v; // Eğer değer boşsa veya null ise doğrudan döndür
        return v.toUpperCase().replace(/\s+/g, ""); // Boşlukları sil ve büyüt
      },
    },
    companyName: {
      type: String,
      trim: true,
      required: function () {
        return this.customerType === "CORPORATE";
      },
    },
    taxNumber: {
      type: String,
      trim: true,
      required: function () {
        return this.customerType === "CORPORATE";
      },
    },
    taxOffice: { type: String, default: null },
    city: { type: String, default: null },
    district: { type: String, default: null },
    address: { type: String, default: null },
    status: {
      type: String,
      default: "ACTIVE",
      enum: ["ACTIVE", "PASSIVE"],
    },
    loyaltyLevel: {
      type: String,
      default: "BRONZE",
      enum: ["BRONZE", "PLATINUM", "SILVER", "GOLD"],
    },
    totalPurchase: { type: Number, default: 0, min: 0 },
    totalLiter: { type: Number, default: 0, min: 0 },
    purchaseAt: { type: Number, default: 0, min: 0 },
    lastPurchaseAt: { type: Date, default: null },
    notes: { type: String, default: null },
  },
  { timestamps: true, collation: { locale: "tr", strength: 1 } },
);
customerSchema.index({
  firstName: "text",
  lastName: "text",
  companyName: "text",
  phone: "text",
  email: "text",
  plateNumber: "text",
  taxNumber: "text",
});
customerSchema.index({ status: 1 });
customerSchema.index({ createdAt: -1 } );
customerSchema.index({ totalPurchase: -1 });
customerSchema.index({ totalLiter: -1 });
customerSchema.index({ lastPurchaseAt: -1 });
customerSchema.index({ purchaseCount: -1 });
customerSchema.index({ loyaltyLevel: 1 });


class Customers extends mongoose.Model {}

customerSchema.loadClass(Customers);
module.exports = mongoose.model("CustomerSchema", customerSchema);
