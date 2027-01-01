const SchedulerModel = require("../models/Scheduler");
global.TIMER = require('../lib/HelperFunctions');

exports.startTimer = function(req, res) {
  console.log("inside startTimer");
  let startTime = req.body;
  //Timer.startTimer(startTime.time);
};

exports.resetTimerState = async function(req, res) {
  console.log("Resetting timer state ");
  let updatingStatus = req.body;
  console.log("Resetting timer on/off to:" + updatingStatus.onOff + " & state to ", updatingStatus.timerState);
  console.log(updatingStatus);
  const filter = { _id : '5e38f59c07f108474da45e90' };


  let newStatus = await SchedulerModel.findOneAndUpdate(filter, updatingStatus, { new: true });
  if(!newStatus){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    if(newStatus.onOff === "reset" || newStatus.onOff === "on") {
      TIMER.updateTimer(newStatus.onOff, newStatus.startTime );
      let updateDB = await SchedulerModel.findOneAndUpdate(filter, {onOff:"on", timerState:2}, { new: true });
      if(!updateDB) {
        console.log("Error updated reset status")
      }
      res.send(newStatus);
    }
    else if(newStatus.onOff === "off"){
      TIMER.updateTimer(newStatus.onOff);
      res.send(newStatus);
    }
    else {
      console.log("Error resetting Timer state in resetTimerState controller");
    }
  };
}

exports.getTimerStatus = async function(req, res) {
  console.log("inside Scheduler getTimerStatus controller");
  let id = '5e38f59c07f108474da45e90';
  await SchedulerModel.findById( id, function(err, timer){

    console.log("Timer Status is ", timer);
    if(!timer) {
      res.send({error:"Unable to get status of timer."});
    } else {
      res.send(timer);
    }
  });
};



exports.resetTimer = async function(req, res) {
  let updatedStatus = req.body;
  const filter = { _id : '5e38f59c07f108474da45e90' };
  let updateDB = { timerState: updatedStatus.timerState, onOff:updatedStatus.onOff}
  TIMER.updateTimer(updatedStatus.onOff, updatedStatus.startTime );
  let doc = await SchedulerModel.findOneAndUpdate(filter, updateDB, { new: true });
  if(!doc){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    res.send(doc);
  }
};

exports.reset = async function(req, res) {
  console.log("New Time ", req.body );
  let updatedStatus = req.body;
  console.log("store time " + updatedStatus);
  console.log(updatedStatus);
  const filter = { _id : '5e38f59c07f108474da45e90' };

  let UpdatedTime = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!UpdatedTime){
    res.send({error:"Unable to retrieve data"})
  }
  else {

    TIMER.updateTimer(updatedStatus.onOff, updatedStatus.startTime );
    res.send(UpdatedTime);
  }
};


exports.updateTime = async function(req, res) {
  let updatedStatus = req.body;
  console.log("New time " + updatedStatus.setTime);
  const filter = { _id : '5e38f59c07f108474da45e90' };

  let UpdatedTime = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!UpdatedTime){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    TIMER.updateTimer("reset", UpdatedTime.setTime);
    let UpdatedDB = await SchedulerModel.findOneAndUpdate(filter, {onOff:"on", timerState:2}, { new: true });
    res.send(UpdatedTime);
  }
};

exports.timerOff = async function(req, res) {
  let updatedStatus = req.body;
  console.log("Timer will be set to " + updatedStatus.onOff);
  const filter = { _id : '5e38f59c07f108474da45e90' };

  let UpdatedTimer = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!UpdatedTimer){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    TIMER.updateTimer(UpdatedTimer.onOff);
    res.send(UpdatedTimer);
  }
};

exports.timerOn = async function(req, res) {
  let updatedStatus = req.body;
  console.log("Timer will be set to " + updatedStatus.onOff + " and will start at " + updatedStatus.setTime);
  const filter = { _id : '5e38f59c07f108474da45e90' };

  let UpdateTimer = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!UpdateTimer){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    TIMER.updateTimer(UpdateTimer.onOff, UpdateTimer.setTime);
    res.send(UpdateTimer);
  }
};

exports.updateStatus = async function(req, res) {
  console.log("inside updateStatus Controller ");
  let updateStatus = req.body;
  console.log(updatedStatus);
  console.log("new scheduler status should change to " + updateStatus.timerStatus);
  const filter = { _id : '5e38f59c07f108474da45e90' };


  let newScheduler = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!newScheduler){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    if(newScheduler.timerStatus){
      console.log("in database status is set to ", newScheduler.timerStatus);
      res.send(newScheduler);
    }
  }
};

exports.updateSchedulerStatus = async function(req, res) {
  console.log("inside updateScheduler Controller ");
  let updatedStatus = req.body;
  console.log("new scheduler status should change to " + updatedStatus.onOff);
  console.log(updatedStatus);
  const filter = { _id : '5e38f59c07f108474da45e90' };


  let newScheduler = await SchedulerModel.findOneAndUpdate(filter, updatedStatus, { new: true });
  if(!newScheduler){
    res.send({error:"Unable to retrieve data"})
  }
  else {
    if(newScheduler.onOff){
      console.log("in database status is set to ", newScheduler.onOff);
      TIMER.updateTimer(newScheduler.onOff, newScheduler.setTime );
      res.send(newScheduler);
    }
  }
};

exports.forceTimerStart = async function(req, res) {
  console.log("inside forceTimerStart controller");
  let id = '5e38f59c07f108474da45e90';
  await SchedulerModel.findById( id, function(err, timer){

    console.log("Timer Status is ", timer);
    if(!timer) {
      res.send({error:"Unable to force start timer."});
    } else {
      TIMER.updateTimer("on", timer.setTime );
      res.send(timer);
    }
  });
};




exports.currentStatus = function(req, res) {
  console.log("currentstatus");
  let _id = '5e38f59c07f108474da45e90';
  SchedulerModel.findById(_id, function (err, doc) {
    res.send(doc);
  });
};




exports.createScheduler = function(req, res) {
  let newStatus = new SchedulerModel({onOff:"on"});
  newStatus.save(function (err, status) {
    if (err) return console.error(err);
    console.log(status.onOff + " saved to Scheduler db collections.");
  });
};




