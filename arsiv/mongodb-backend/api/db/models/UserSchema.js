const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

//Girilmesi zorunludur (required). Başındaki ve sonundaki boşluklar otomatik silinir (trim)
//Zorunludur ve benzersiz olmalıdır (unique: true), yani aynı numaraya sahip iki pompa olamaz.
//Sadece belirtilen listedeki (enum) değerleri alabilir:
// lowercase :Girilen e-postayı otomatik olarak küçük harfe çevirir (Örn: Test@Dene.Com -> test@dene.com)
//select: false // Veri tabanından kullanıcıları listelerken şifreyi otomatik olarak gizler
//collation: { locale: 'tr', strength: 1 } Bu koleksiyonda Türkçe dil kurallarını uygula
const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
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
    password: {
      type: String,
      required: true,
      minlength: [8, "Şifreniz en az 8 karakter olmalıdır."],
      select: false,
    },
    role: {
      type: String,
      default: "USER",
      enum: ["USER", "ADMIN"],
    },
    stationName: { type: String, default: null, trim: true },
    stationCode: { type: String, default: null, trim: true },
    stationAddress: { type: String, default: null, trim: true },
    city: { type: String, default: null, trim: true },
    district: { type: String, default: null, trim: true },
    profileImageUrl: { type: String, default: null, trim: true },
  },
  { timestamps: true ,collation: { locale: 'tr', strength: 1 }},
);
//Şifreyi Otomatik Şifreleme (Middleware)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  this.password = await bcrypt.hash(this.password, rounds);
  next();
});
//Şifre Doğrulama Fonksiyonu (Method)
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};
//Şifreyi Çıktılardan Gizleme (Transform)
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

userSchema.index({ firstName: "text", lastName: "text" });
userSchema.index({ role: "text",  });

class Users extends mongoose.Model {}

userSchema.loadClass(Users);
module.exports = mongoose.model("UserSchema", userSchema);
