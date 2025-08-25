const express = require('express')
const router = express.Router()
const path = require('../Routes/ForgotpasswordRoutes')



router.post('/ForgotPassword',path.resetpassword)
router.post('/OTPCheck',path.OTPCheck)
router.post('/ResetPassword',path.Reset)


module.exports =router