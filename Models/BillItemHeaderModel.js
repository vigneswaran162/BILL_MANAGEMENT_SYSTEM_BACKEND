const mongoose = require('mongoose')

const billItemDetSchema = new mongoose.Schema(
  {
    billNo: { type: String },
    itemName: { type: String, required: true, trim: true },
    uom: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    amount: { type: Number, min: 0 },
  },
  { _id: false }
)

const billItemHeaderSchema = new mongoose.Schema(
  {
    billNo: { type: String, required: true, unique: true, trim: true },
    date: { type: Date, default: Date.now },
    time: { type: String },
    paymentMode: { type: String },
    cash: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    itemDet: { type: [billItemDetSchema], default: [] },
    status: { type: String, enum: ['Active', 'Cancelled'], default: 'Active' },
    cancelledBy: { type: String },
    cancelledAt: { type: Date },
    cancelReason: { type: String },
    createdBy: { type: String },
    updatedBy: { type: String },
    opsType: { type: String },
  },
  { timestamps: true }
)

// fill billNo / amount on each line, and totalAmount when not supplied
billItemHeaderSchema.pre('validate', function () {
  this.itemDet.forEach((d) => {
    if (!d.billNo) d.billNo = this.billNo
    if (d.amount == null) d.amount = d.quantity * d.rate
  })
  if (!this.totalAmount) this.totalAmount = this.itemDet.reduce((s, d) => s + (d.amount || 0), 0)
})

module.exports = mongoose.model('BillItemHeader', billItemHeaderSchema)
