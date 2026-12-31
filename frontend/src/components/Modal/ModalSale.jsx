import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../api/ApiKey";
import { usePost } from "../../hooks/usePost";
import Labels from "../Labels";

const PAYMENT_TYPES = ["CASH", "CREDIT_CARD", "ON_ACCOUNT", "FLEET_CARD"];
const inputClass =
  "bg-gray-50 border border-gray-300 text-gray-900 rounded-lg block w-full p-2.5 text-sm";
const labelClass = "block mb-2 text-sm font-medium text-gray-900";

// Pencere açıkken render edilir, kapanınca form sıfırlanır
function ModalSale({ pump, onClose, onSaved }) {
  const { t } = useTranslation();
  const TypeLabels = Labels();
  const { PostData } = usePost();
  const [customers, setCustomers] = useState([]);
  const [liter, setLiter] = useState("");
  const [paymentType, setPaymentType] = useState("CASH");
  const [customerId, setCustomerId] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    api("/api/customers")
      .then((res) =>
        setCustomers(res.data.filter((c) => c.status === "ACTIVE")),
      )
      .catch((err) => setError(err.message));
  }, []);
  const selectCustomer = (id) => {
    setCustomerId(id);
    setPlateNumber(customers.find((c) => c.id === id)?.plateNumber || "");
  };
  const saveSale = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await PostData("sales", {
        pumpId: pump.id,
        liter: Number(liter),
        paymentType,
        customerId: customerId || undefined,
        plateNumber: plateNumber || undefined,
      });
      onSaved();
    } catch (err) {
      setError(err.errors?.[0]?.message || err.message);
      setSaving(false);
    }
  };
  // Kuruş yuvarlaması backend ile aynı çıksın diye tam sayılarla hesaplıyoruz
  const total = (
    Math.round(
      (Math.round(liter * 100) * Math.round(pump.unitPrice * 100)) / 100,
    ) / 100
  ).toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <form
        id="sale-form"
        onSubmit={saveSale}
        className="bg-white rounded-2xl shadow-sm p-6 w-full max-w-md max-h-full overflow-y-auto flex flex-col gap-4"
      >
        <h3 className="text-lg font-medium text-gray-900">
          {t("modalSale.title")} - {pump.name}
        </h3>
        <div>
          <label htmlFor="sale-liter" className={labelClass}>
            {t("modalSale.liter")}
          </label>
          <input
            id="sale-liter"
            type="number"
            min="0.01"
            max="10000"
            step="0.01"
            value={liter}
            onChange={(e) => setLiter(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="sale-payment" className={labelClass}>
            {t("PT6")}
          </label>
          <select
            id="sale-payment"
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className={inputClass}
          >
            {PAYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {TypeLabels[type]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sale-customer" className={labelClass}>
            {t("modalSale.customer")}
          </label>
          <select
            id="sale-customer"
            value={customerId}
            onChange={(e) => selectCustomer(e.target.value)}
            className={inputClass}
          >
            <option value="">{t("modalSale.noCustomer")}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName || `${c.firstName} ${c.lastName}`} ({c.phone})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sale-plate" className={labelClass}>
            {t("modalSale.plate")}
          </label>
          <input
            id="sale-plate"
            type="text"
            maxLength={15}
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex justify-between text-gray-900 font-bold">
          <span>{t("modalSale.total")}</span>
          <span>{total}</span>
        </div>
        {error && <div className="text-red-500">{error}</div>}
        <div className="flex gap-4 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="text-gray-700 bg-gray-100 border border-gray-200 hover:bg-gray-200 font-medium rounded-lg text-sm px-4 py-2.5"
          >
            {t("modalSale.cancel")}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 font-medium rounded-lg text-sm px-4 py-2.5"
          >
            {t("modalSale.save")}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ModalSale;
