const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  provider: { type: String, required: true },
  // payer's account number
  accountNumber: { type: String, required: true },
  // unique transaction id for approvals and lookups
  transactionId: { type: String, required: true, unique: true },
  swiftCode: { type: String, required: true },
  approved: { type: Boolean, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
