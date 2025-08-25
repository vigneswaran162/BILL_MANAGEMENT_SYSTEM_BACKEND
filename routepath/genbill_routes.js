const express = require('express')
const router = express.Router()
const path = require('../Routes/GenBillRoutes')

router.get('/GetAll',path.GetAll),
router.post('/insert',path.Insert)
router.get('/BillNo',path.GetBillNo)
router.get('/GetBillReport',path.GetReportData)
router.get('/DaySaleReport',path.GetdaySale)
router.get('/RevenueWiseReport',path.GetDateWiseRevenue)

module.exports =router