const mongoose = require('mongoose');
const { Schema } = mongoose;

const timeSchedulerSchema = new Schema({
  onOff: String,
  setTime: Number,
  timerState: Number
});

module.exports = mongoose.model("schedulers", timeSchedulerSchema);