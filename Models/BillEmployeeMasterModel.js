const mongoose = require('mongoose')

const billEmployeeMasterSchema = new mongoose.Schema(
  {
    employeeNo: { type: String, required: true, unique: true, trim: true },
    eName: { type: String, required: true, trim: true },
    emailId: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phoneNo: { type: Number },
    doj: { type: Date },
    dob: { type: Date },
    password: { type: String, required: true, select: false },
    role: { type: String },
    address: { type: String },
    photo: { type: mongoose.Schema.Types.Mixed },
    document: { type: mongoose.Schema.Types.Mixed },
    createdBy: { type: String },
    updatedBy: { type: String },
    opsType: { type: String },
  },
  { timestamps: true }
)

module.exports = mongoose.model('BillEmployeeMaster', billEmployeeMasterSchema)
