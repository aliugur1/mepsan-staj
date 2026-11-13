// middlewares/validate.js
const { ZodError } = require("zod");

const validate = (schema) => (req, res, next) => {
  try {
    // req.body'den gelen veriyi Zod şeması ile doğrula
    schema.parse(req.body);
    next(); // Hata yoksa sonraki aşamaya (Controller'a) geç
  } catch (error) {
    if (error instanceof ZodError) {
      // Zod hatalarını temiz bir nesne olarak kullanıcıya dön
      const errorMessages = error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      return res.status(400).json({ status: "fail", errors: errorMessages });
    }
    next(error);
  }
};

module.exports = validate;
