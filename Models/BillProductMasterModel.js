const mongoose = require('mongoose')

const billProductMasterSchema = new mongoose.Schema(
  {
    itemCode: { type: String, trim: true },
    itemName: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    hsnCode: { type: String, trim: true },
    minStock: { type: Number, default: 0 },
    description: { type: String, trim: true },
    status: { type: String, default: 'Active' },
    uom: { type: String, trim: true },
    quantity: { type: Number, default: 0 },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
    void: { type: String, default: 'N' },
    createdBy: { type: String },
    updatedBy: { type: String },
    voidedBy: { type: String },
    voidedAt: { type: Date },
    opsType: { type: String },
  },
  { timestamps: true } // adds createdAt and updatedAt
)

module.exports = mongoose.model('BillProductMaster', billProductMasterSchema)
