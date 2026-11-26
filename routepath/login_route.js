const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const router = express.Router()
const BillEmployeeMaster = require('../Models/BillEmployeeMasterModel')

const secret = () => process.env.JWT_SECRET || 'dev-secret'

// POST /api/login/Auth  { EmailId, Password }  (camelCase also accepted)
router.post('/Auth', async (req, res) => {
  try {
    const emailId = req.body.EmailId ?? req.body.emailId
    const password = req.body.Password ?? req.body.password
    const user = await BillEmployeeMaster.findOne({
      emailId: String(emailId || '').toLowerCase().trim(),
    }).select('+password')
    if (!user) return res.send({ BoolVal: false, Error: 'User is not found' })
    if (!(await bcrypt.compare(password || '', user.password)))
      return res.send({ BoolVal: false, Error: 'InCorrect Password' })

    const token = jwt.sign({ id: user.id, role: user.role }, secret(), { expiresIn: '8h' })
    const obj = user.toObject()
    delete obj.password
    // PascalCase aliases the Angular app reads (user.Role etc.)
    const clientUser = { ...obj, EmployeeNo: obj.employeeNo, EName: obj.eName, EmailId: obj.emailId, Role: obj.role }
    res.send({ BoolVal: true, Token: token, user: clientUser })
  } catch (err) {
    res.status(400).send({ BoolVal: false, Error: err.message })
  }
})

// GET /api/login/verifytoken  (Authorization: Bearer <token>)
router.get('/verifytoken', async (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.send({ BoolVal: false, Error: 'Missing Token' })
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], secret())
    const user = await BillEmployeeMaster.findById(decoded.id)
    if (!user) return res.send({ BoolVal: false, Error: 'User not found' })
    res.send({ BoolVal: true, message: 'verify Token' })
  } catch (err) {
    res.send({ BoolVal: false, Error: 'Invalid Token' })
  }
})

module.exports = router
