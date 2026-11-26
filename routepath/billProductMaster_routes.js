const express = require('express')
const router = express.Router()
const BillProductMaster = require('../Models/BillProductMasterModel')

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, data: await fn(req) })
  } catch (err) {
    res.status(400).send({ Boolval: false, returnerror: err.message })
  }
}

router.get('/getAll', wrap(() => BillProductMaster.find()))
router.get('/getById/:id', wrap((req) => BillProductMaster.findById(req.params.id)))
router.get('/getByItemName', wrap((req) => BillProductMaster.find({ itemName: req.query.itemName })))
router.post('/insert', wrap((req) => BillProductMaster.create(req.body)))
router.post('/update/:id', wrap((req) =>
  BillProductMaster.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })))
router.post('/delete/:id', wrap((req) => BillProductMaster.findByIdAndDelete(req.params.id)))

module.exports = router
