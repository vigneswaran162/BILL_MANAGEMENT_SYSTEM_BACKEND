const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    ItemName: { type: String, required: true, trim: true },
    Price: { type: Number, required: true, min: 0 },
    Quantity: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Product', productSchema)
