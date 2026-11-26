// Compatibility layer: keeps the Angular app's /api/Employee/* contract
// (PascalCase fields) on top of the MongoDB BillEmployeeMaster model.
const express = require('express')
const bcrypt = require('bcryptjs')
const router = express.Router()
const Employee = require('../Models/BillEmployeeMasterModel')

const map = {
  EmployeeNo: 'employeeNo', EName: 'eName', EmailId: 'emailId', PhoneNo: 'phoneNo',
  DOJ: 'doj', DOB: 'dob', Password: 'password', Role: 'role', Address: 'address',
  Photo: 'photo', Document: 'document', CreatedBy: 'createdBy', UpdatedBy: 'updatedBy',
  OpsType: 'opsType',
}

const toDb = async (e = {}) => {
  const out = {}
  for (const [k, v] of Object.entries(map)) {
    if (e[k] !== undefined && e[k] !== null && e[k] !== '') out[v] = e[k]
  }
  if (out.password) out.password = await bcrypt.hash(out.password, 10)
  return out
}

// password, photo and document are never sent back
const toApi = (d) => {
  const o = d.toObject ? d.toObject() : d
  return {
    _id: o._id, EmployeeNo: o.employeeNo, EName: o.eName, EmailId: o.emailId,
    PhoneNo: o.phoneNo, DOJ: o.doj, DOB: o.dob, Role: o.role, Address: o.address,
    CreatedBy: o.createdBy, UpdatedBy: o.updatedBy, OpsType: o.opsType,
  }
}

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, returnerror: '', ...(await fn(req)) })
  } catch (err) {
    const msg = err.code === 11000
      ? `Duplicate value: ${Object.keys(err.keyPattern || {}).join(', ')} already exists`
      : err.message
    res.status(500).send({ Boolval: false, returnerror: msg })
  }
}

router.get('/GetAll', wrap(async () => ({ data: (await Employee.find()).map(toApi) })))
router.get('/GetById', wrap(async (req) => {
  const d = await Employee.findOne({ employeeNo: req.query.EmployeeNo })
  if (!d) throw new Error('Employee not found')
  return { data: toApi(d) }
}))
router.post('/Insert', wrap(async (req) => { await Employee.create(await toDb(req.body)); return {} }))
router.post('/Update', wrap(async (req) => {
  const r = await Employee.findOneAndUpdate({ employeeNo: req.body.EmployeeNo }, await toDb(req.body), { new: true })
  if (!r) throw new Error('Employee not found')
  return {}
}))
router.post('/Delete', wrap(async (req) => {
  const r = await Employee.findOneAndDelete({ employeeNo: req.body.EmployeeNo })
  if (!r) throw new Error('Employee not found')
  return {}
}))

module.exports = router