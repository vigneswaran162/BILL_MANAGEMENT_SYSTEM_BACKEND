const express = require('express')
const bcrypt = require('bcryptjs')
const router = express.Router()
const BillEmployeeMaster = require('../Models/BillEmployeeMasterModel')

const wrap = (fn) => async (req, res) => {
  try {
    res.send({ Boolval: true, data: await fn(req) })
  } catch (err) {
    res.status(400).send({ Boolval: false, returnerror: err.message })
  }
}

const withoutPassword = (doc) => {
  if (!doc) return doc
  const obj = doc.toObject()
  delete obj.password
  return obj
}

router.get('/getAll', wrap(() => BillEmployeeMaster.find()))
router.get('/getById/:id', wrap((req) => BillEmployeeMaster.findById(req.params.id)))

router.post('/insert', wrap(async (req) => {
  const body = { ...req.body }
  if (body.password) body.password = await bcrypt.hash(body.password, 10)
  return withoutPassword(await BillEmployeeMaster.create(body))
}))

router.post('/update/:id', wrap(async (req) => {
  const body = { ...req.body }
  if (body.password) body.password = await bcrypt.hash(body.password, 10)
  return BillEmployeeMaster.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true })
}))

router.post('/delete/:id', wrap((req) => BillEmployeeMaster.findByIdAndDelete(req.params.id)))

// login: { emailId, password }
router.post('/auth', async (req, res) => {
  try {
    const { emailId, password } = req.body
    const user = await BillEmployeeMaster.findOne({ emailId }).select('+password')
    if (!user) return res.send({ BoolVal: false, Error: 'User is not found' })
    if (!(await bcrypt.compare(password || '', user.password)))
      return res.send({ BoolVal: false, Error: 'InCorrect Password' })
    res.send({ BoolVal: true, user: withoutPassword(user) })
  } catch (err) {
    res.status(400).send({ BoolVal: false, Error: err.message })
  }
})

module.exports = router
