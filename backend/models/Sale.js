const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema(
  {
    developer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    customerName: { type: String, required: true, trim: true },
    product: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "completed",
    },
    notes: { type: String, trim: true, default: "" },

    // date of the sale activity (can be backdated by developer), defaults to now
    saleDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

saleSchema.index({ developer: 1, saleDate: -1 });
saleSchema.index({ adminId: 1, saleDate: -1 });

module.exports = mongoose.model("Sale", saleSchema);
