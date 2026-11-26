const express = require('express')
const router = express.Router()
const BillItemHeader = require('../Models/BillItemHeaderModel')

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, data: await fn(req) })
  } catch (err) {
    res.status(400).send({ Boolval: false, returnerror: err.message })
  }
}

router.get('/getAll', wrap(() => BillItemHeader.find().sort({ createdAt: -1 })))
router.get('/getById/:id', wrap((req) => BillItemHeader.findById(req.params.id)))
router.get('/getByBillNo', wrap((req) => BillItemHeader.findOne({ billNo: req.query.billNo })))
router.post('/insert', wrap((req) => BillItemHeader.create(req.body)))
router.post('/update/:id', wrap(async (req) => {
  const doc = await BillItemHeader.findById(req.params.id)
  if (!doc) throw new Error('Bill not found')
  doc.set(req.body)
  return doc.save()
}))
router.post('/delete/:id', wrap((req) => BillItemHeader.findByIdAndDelete(req.params.id)))

module.exports = router
