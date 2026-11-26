// Forgot-password flow on MongoDB:  ForgotPassword (send OTP) -> OTPCheck -> ResetPassword
// Mail is sent with MAIL_USER / MAIL_PASS (Gmail app password) from .env.
// If they are not set, the OTP is printed in this server's console instead (dev mode).
const express = require('express')
const bcrypt = require('bcryptjs')
const nodemailer = require('nodemailer')
const mongoose = require('mongoose')
const router = express.Router()
const Employee = require('../Models/BillEmployeeMasterModel')

const resetSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }, // auto-deleted when expired
  },
  { timestamps: true }
)
const PasswordReset = mongoose.models.PasswordReset || mongoose.model('PasswordReset', resetSchema)

const sendMail = async (to, otp) => {
  const { MAIL_USER, MAIL_PASS } = process.env
  if (!MAIL_USER || !MAIL_PASS) {
    console.log(`[forgot-password] MAIL_USER/MAIL_PASS not set - OTP for ${to}: ${otp}`)
    return
  }
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: MAIL_USER, pass: MAIL_PASS } })
  await transport.sendMail({
    from: MAIL_USER, to, subject: 'RESET PASSWORD HAPPY CUP',
    text: `Your OTP is ${otp}. It is valid for 10 minutes.`,
  })
}

router.post('/ForgotPassword', async (req, res) => {
  try {
    const email = String(req.body.EmailId || '').toLowerCase().trim()
    const user = await Employee.findOne({ emailId: email })
    if (!user) return res.send({ Boolval: false, msg: 'Invalid email' })

    const otp = String(Math.floor(1000 + Math.random() * 9000))
    await PasswordReset.deleteMany({ email })
    await PasswordReset.create({ email, otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) })
    await sendMail(email, otp)
    res.send({ Boolval: true, msg: 'email sent' })
  } catch (err) {
    res.send({ Boolval: false, msg: err.message })
  }
})

router.post('/OTPCheck', async (req, res) => {
  try {
    const rec = await PasswordReset.findOne({ otp: String(req.body.OTP || '').trim(), expiresAt: { $gt: new Date() } })
    if (!rec) return res.send({ Boolval: false, Message: 'Invalid or expired OTP' })
    res.send({ Boolval: true, data: { email: rec.email } })
  } catch (err) {
    res.send({ Boolval: false, Message: err.message })
  }
})

router.post('/ResetPassword', async (req, res) => {
  try {
    const email = String(req.body.EmailId || '').toLowerCase().trim()
    const password = req.body.Password
    if (!password || password.length < 4) return res.send({ Boolval: false, Message: 'Password is too short' })

    // only allowed while an OTP for this email is still pending
    const rec = await PasswordReset.findOne({ email, expiresAt: { $gt: new Date() } })
    if (!rec) return res.send({ Boolval: false, Message: 'OTP expired, please start again' })

    const user = await Employee.findOneAndUpdate({ emailId: email }, { password: await bcrypt.hash(password, 10) })
    if (!user) return res.send({ Boolval: false, Message: 'User not found' })
    await PasswordReset.deleteMany({ email })
    res.send({ Boolval: true })
  } catch (err) {
    res.send({ Boolval: false, Message: err.message })
  }
})

module.exports = router
