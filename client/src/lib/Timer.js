import React, { Component } from 'react';


 export class Timer extends Component {
    constructor(props) {
      super(props);
      this.totalSeconds = 0;
      this.secondsLabel = 0;
      this.hoursLabel = 0;
      this.minutesLabel = 0;
      this.displayTime = "";
      this.myTimer = null;
      this.pad = this.pad.bind(this);
      this.setTime = this.setTime.bind(this);
      this.stop = this.stop.bind(this);
      this.start = this.start.bind(this);
      this.handleChange = this.handleChange.bind(this);
    }


    handleChange() {
      this.props.onTimer(this.displayTime);
    }

   setTime() {
     this.totalSeconds = this.totalSeconds + 1;
     this.secondsLabel = this.pad(this.totalSeconds % 60);
     this.minutesLabel = this.pad(Math.floor(this.totalSeconds % 3600 / 60));
     this.hoursLabel = this.pad(Math.floor(this.totalSeconds / 3600));
     this.displayTime = `${this.hoursLabel}:${this.minutesLabel}:${this.secondsLabel}`;
     this.handleChange();
  }

    pad(val) {
        let valString = val + "";
        if (valString.length < 2) {
          return "0" + valString;
        } else {
          return valString;
        }
    }

    stop() {
       clearInterval(this.myTimer);
    }

    start() {
      this.myTimer = setInterval(this.setTime, 1000);
    }


    render() {
       return (
         <p><b>Time Lapsed:</b> {this.displayTime}</p>
       )
   }
}