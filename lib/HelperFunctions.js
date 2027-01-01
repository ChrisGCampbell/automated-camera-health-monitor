const moment = require("moment");
const Sockets = require("../index");

class Timer {
  constructor() {
    if(! Timer.instance){
      this._timerHandler = null;
      this.status = null;
      this.startTime = null;
      Timer.instance = this;
    }
    return Timer.instance;
  }

   startTimer(startingTime) {
     console.log("inside updateTimer ", startingTime);
    this._timerHandler = setInterval(() => {
      let now = moment();
      let time = now.hour();
      console.log("Current Hour: " + time +" o'clock " + ", Camera Test scheduled for " + startingTime + " o'clock");

      if (time === parseInt(startingTime)) {
        this.stopTimer();
        Sockets.io.emit("From Timer", { startTimer : true });
      }
    }, 10000);/*1000*60*30*/
  };

  stopTimer(){
    clearInterval(this._timerHandler);
  };

  getTime() {
    console.log(`Status is ${this.status} and starting time is ${this.startTime}`);
  }

  updateTimer(status, startTime){
    console.log("inside updateTimer ", status, " ", startTime);
    if(status === "on"){
      this.stopTimer();
      this.startTimer(startTime);
    }
    if(status === "off"){
      this.stopTimer();
    }
    if(status === "reset"){
      this.stopTimer();
      this.startTimer(startTime);
    }
  }
}
const instance = new Timer();

module.exports = instance;