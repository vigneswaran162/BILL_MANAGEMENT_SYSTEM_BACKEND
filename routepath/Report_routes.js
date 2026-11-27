const express = require('express')
const router = express.Router()
const Bill = require('../Models/BillItemHeaderModel')

// flat list of bill lines between FromDate and ToDate (yyyy-MM-dd)
router.get('/GetReportDateWise', async (req, res) => {
  try {
    const start = new Date(`${req.query.FromDate}T00:00:00.000Z`)
    const end = new Date(`${req.query.ToDate || req.query.FromDate}T23:59:59.999Z`)
    const bills = await Bill.find({ date: { $gte: start, $lte: end }, status: { $ne: 'Cancelled' } }).sort({ date: 1 })
    res.send(bills.flatMap((b) => b.itemDet.map((d) => ({
      BillNo: b.billNo, Date: b.date, PayementMode: b.paymentMode, ItemName: d.itemName,
      UOM: d.uom, Quantity: d.quantity, Rate: d.rate, Amount: d.amount, TotalAmount: b.totalAmount,
    }))))
  } catch (err) {
    res.send({ Boolval: false, error: err.message })
  }
})

module.exports = router
