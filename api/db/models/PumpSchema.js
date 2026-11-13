const mongoose = require("mongoose");

//Girilmesi zorunludur (required). Başındaki ve sonundaki boşluklar otomatik silinir (trim)
//Zorunludur ve benzersiz olmalıdır (unique: true), yani aynı numaraya sahip iki pompa olamaz.
//Sadece belirtilen listedeki (enum) değerleri alabilir:
const pumpSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    pumpNumber: { type: Number, required: true, trim: true, unique: true },
    serialNumber: { type: String, required: true, trim: true, unique: true },
    stationCode: { type: String, default: null },
    fuelType: {
      type: String,
      required: true,
      enum: ["GASOLINE_95", "GASOLINE_97", "DIESEL", "PREMIUM_DIESEL", "LPG"],
    },
    status: {
      type: String,
      default: "ACTIVE",
      enum: ["ACTIVE", "PASSIVE", "FAULTY", "MAINTENANCE"],
    },
    brand: { type: String, default: "MEPSAN" },
    model: { type: String, required: true, enum: ["SmartLine X", "ProLine 4"] },
    nozzleCount: { type: Number, default: 4 },
    unitPrice: { type: Number, required: true, min: 0 },
    dailyLiter: { type: Number, default: 0, min: 0 },
    dailyRevenue: { type: Number, default: 0, min: 0 },
    monthlyLiter: { type: Number, default: 0, min: 0 },
    monthlyRevenue: { type: Number, default: 0, min: 0 },
    totalLiter: { type: Number, default: 0, min: 0 },
    totalRevenue: { type: Number, default: 0, min: 0 },
    lastSaleAt: { type: Date, default: null },
    lastMaintenanceAt: { type: Date, default: null },
    nextMaintenanceAt: { type: Date, default: null },
    faultCode: { type: String, default: null },
    faultMessage: { type: String, default: null },
  },
  { timestamps: true ,collation: { locale: 'tr', strength: 1 }},
);

pumpSchema.index({ name: "text", serialNumber: "text" ,pumpNumber:"text"});
pumpSchema.index({ status: 1 });
pumpSchema.index({ fuelType: 1 });
pumpSchema.index({ dailyRevenue: -1 });
pumpSchema.index({lastSaleAt:-1})
pumpSchema.index({ createdAt: -1 })
pumpSchema.index({ dailyLiter: -1 }); 
pumpSchema.index({ monthlyLiter: -1 });
pumpSchema.index({ totalLiter: -1 });   
pumpSchema.index({ totalRevenue: -1 }); 
pumpSchema.index({lastMaintenanceAt:-1})
pumpSchema.index({nextMaintenanceAt:-1})


class Pumps extends mongoose.Model {}

pumpSchema.loadClass(Pumps);
module.exports = mongoose.model("PumpSchema", pumpSchema);
