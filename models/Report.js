const mongoose = require("mongoose");
const { Schema } = mongoose;

const ReportSchema = new Schema({
  reportType: String,
  date: Date
});

module.exports = mongoose.model("reports", ReportSchema);
