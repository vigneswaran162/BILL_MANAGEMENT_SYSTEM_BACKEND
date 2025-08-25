const express = require('express')
const router = express.Router()
const path = require('../Routes/ReportRoutes')
router.get('/GetReportDateWise',path.DateWiseBillDetails)

module.exports = router