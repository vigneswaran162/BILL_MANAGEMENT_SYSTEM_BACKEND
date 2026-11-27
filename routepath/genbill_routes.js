// Compatibility layer: keeps the Angular app's /api/GenBill/* contract
// on top of the MongoDB BillItemHeader model.
const express = require('express')
const router = express.Router()
const Bill = require('../Models/BillItemHeaderModel')

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, returnerror: '', ...(await fn(req)) })
  } catch (err) {
    res.status(500).send({ Boolval: false, returnerror: err.message })
  }
}

const dayRange = (from, to) => {
  const start = new Date(`${from}T00:00:00.000Z`)
  const end = new Date(`${to || from}T23:59:59.999Z`)
  if (isNaN(start) || isNaN(end)) throw new Error('Invalid date range')
  return { $gte: start, $lte: end }
}

const nextBillNo = async () => {
  const last = await Bill.findOne().sort({ createdAt: -1 }).select('billNo')
  const n = last ? parseInt(String(last.billNo).replace(/\D/g, ''), 10) || 0 : 0
  return 'BILL' + String(n + 1).padStart(5, '0')
}

router.get('/BillNo', wrap(async () => ({ data: { billno: await nextBillNo() } })))

router.post('/Insert', wrap(async (req) => {
  const b = req.body || {}
  const items = (b.ItemDet || []).filter((i) => i.ItemName)
  if (!items.length) throw new Error('Add at least one item')
  await Bill.create({
    billNo: b.BillNo || (await nextBillNo()),
    time: b.Time,
    paymentMode: b.PayementMode,
    cash: b.Cash || 0,
    balance: b.Balance || 0,
    totalAmount: b.TotalAmount,
    createdBy: b.CreatedBy,
    opsType: b.OpsType,
    itemDet: items.map((i) => ({
      billNo: b.BillNo, itemName: i.ItemName, uom: i.UOM,
      quantity: Number(i.Quantity), rate: Number(i.Rate), amount: Number(i.Amount),
    })),
  })
  return {}
}))

router.get('/GetAll', wrap(async () => ({ data: await Bill.find().sort({ createdAt: -1 }) })))

router.get('/GetBillReport', wrap(async (req) => {
  const bill = await Bill.findOne({ billNo: req.query.BillNo })
  if (!bill) return { data: [] }
  return {
    data: bill.itemDet.map((d) => ({
      BillNo: bill.billNo, Date: bill.date, Time: bill.time, PayementMode: bill.paymentMode,
      TotalAmount: bill.totalAmount, ItemName: d.itemName, UOM: d.uom,
      Quantity: d.quantity, Rate: d.rate, Amount: d.amount,
    })),
  }
}))

// today's sales grouped by item
router.get('/DaySaleReport', wrap(async () => {
  const d = new Date().toISOString().substring(0, 10)
  const rows = await Bill.aggregate([
    { $match: { date: dayRange(d), status: { $ne: 'Cancelled' } } },
    { $unwind: '$itemDet' },
    { $group: { _id: '$itemDet.itemName', SellingPrice: { $sum: '$itemDet.amount' }, SellingCount: { $sum: '$itemDet.quantity' } } },
    { $project: { _id: 0, ItemName: '$_id', SellingPrice: 1, SellingCount: 1 } },
  ])
  return { data: rows }
}))

// revenue per day in a date range
router.get('/RevenueWiseReport', wrap(async (req) => {
  const from = req.query.FROMDATE
  const rows = await Bill.aggregate([
    { $match: { date: dayRange(from, req.query.ToDate && req.query.ToDate !== 'null' ? req.query.ToDate : from), status: { $ne: 'Cancelled' } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, TotalAmount: { $sum: '$totalAmount' } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date_created: '$_id', TotalAmount: 1 } },
  ])
  return { data: rows }
}))

// ---- bill list actions: the ONLY two things that can be changed on a saved bill ----
router.post('/Cancel', wrap(async (req) => {
  const bill = await Bill.findOne({ billNo: req.body.BillNo })
  if (!bill) throw new Error('Bill not found')
  if (bill.status === 'Cancelled') throw new Error('Bill is already cancelled')
  bill.status = 'Cancelled'
  bill.cancelledBy = req.body.CancelledBy
  bill.cancelledAt = new Date()
  bill.cancelReason = req.body.Reason
  await bill.save()
  return {}
}))

router.post('/UpdatePayment', wrap(async (req) => {
  const mode = String(req.body.PayementMode || '').toLowerCase()
  if (!['upi', 'cash', 'card'].includes(mode)) throw new Error('Select a valid payment mode')
  const bill = await Bill.findOne({ billNo: req.body.BillNo })
  if (!bill) throw new Error('Bill not found')
  if (bill.status === 'Cancelled') throw new Error('A cancelled bill cannot be changed')
  if (mode === 'cash') {
    const cash = Number(req.body.Cash)
    if (!cash || cash < bill.totalAmount) throw new Error('Cash received is less than the bill total')
    bill.cash = cash
    bill.balance = Number((cash - bill.totalAmount).toFixed(2))
  } else {
    bill.cash = 0
    bill.balance = 0
  }
  bill.paymentMode = mode
  bill.updatedBy = req.body.UpdatedBy
  await bill.save()
  return {}
}))

module.exports = router
