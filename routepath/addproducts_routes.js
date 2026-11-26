// Compatibility layer: keeps the Angular app's /api/Addproducts/* contract
// (PascalCase fields) on top of the MongoDB BillProductMaster model.
const express = require('express')
const router = express.Router()
const Product = require('../Models/BillProductMasterModel')

const toDb = (e = {}) => {
  const map = {
    ItemCode: 'itemCode', ItemName: 'itemName', Category: 'category', HSNCode: 'hsnCode',
    MinStock: 'minStock', Description: 'description', Status: 'status', UOM: 'uom', Quantity: 'quantity', Rate: 'rate',
    Discount: 'discount', Tax: 'tax', Date: 'date', Void: 'void',
    CreatedBy: 'createdBy', updatedBy: 'updatedBy', voidedBy: 'voidedBy',
    voidedAt: 'voidedAt', OpsType: 'opsType',
  }
  const out = {}
  for (const [k, v] of Object.entries(map)) {
    if (e[k] !== undefined && e[k] !== '') out[v] = e[k]
  }
  return out
}

const toApi = (d) => {
  const o = d.toObject ? d.toObject() : d
  return {
    _id: o._id, ItemCode: o.itemCode, ItemName: o.itemName, Category: o.category, HSNCode: o.hsnCode,
    MinStock: o.minStock, Description: o.description, Status: o.status, UOM: o.uom, Quantity: o.quantity, Rate: o.rate,
    Discount: o.discount, Tax: o.tax, Date: o.date, Void: o.void, CreatedBy: o.createdBy,
    updatedBy: o.updatedBy, updatedAt: o.updatedAt, voidedBy: o.voidedBy,
    voidedAt: o.voidedAt, OpsType: o.opsType,
  }
}

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, returnerror: '', ...(await fn(req)) })
  } catch (err) {
    res.status(500).send({ Boolval: false, returnerror: err.message })
  }
}

router.get('/GetAll', wrap(async () => ({ data: (await Product.find()).map(toApi) })))
router.get('/GetById', wrap(async (req) => ({
  data: (await Product.find({ itemName: req.query.ItemName })).map(toApi),
})))
router.post('/Insert', wrap(async (req) => { await Product.create(toDb(req.body)); return {} }))
router.post('/Update', wrap(async (req) => {
  const r = await Product.findOneAndUpdate({ itemName: req.body.ItemName }, toDb(req.body), { new: true })
  if (!r) throw new Error('Product not found')
  return {}
}))
router.post('/Delete', wrap(async (req) => {
  const r = await Product.findOneAndUpdate(
    { itemName: req.body.ItemName },
    { void: 'Y', voidedBy: req.body.voidedBy, voidedAt: new Date() },
    { new: true })
  if (!r) throw new Error('Product not found')
  return {}
}))

module.exports = router
