/***
 *  Schedule a time for a camera test
 *  This component allows the user to set a time for the application to run
 *  Definitions:
 *  ps - state of scheduler
 *  ts - timer state
 *  timer states: 0 -> off, 1 -> standby, 2 -> running
 ***/
import React, { Component } from "react";
import "./scheduler.css";
import moment from "moment";
import $ from "jquery";
import socketIOClient from "socket.io-client";
import "./buttonSwitch";


class scheduler extends Component {
  constructor(props) {
    super(props);

    this.state = {
      timer: null,
      time: 0,
      isOn: null,
      start: 0,
      startTest: false,
      testStatus: "",
      btnClass: null,
      socketEndPoint: process.env.REACT_APP_SOCKET_ORIGIN || window.location.origin,
      timerState : null
    };

    this.startTimer = this.startTimer.bind(this);
    this.resetTimer = this.resetTimer.bind(this);
    this.startCameraTest = this.startCameraTest.bind(this);
    this.updateSchedulerStatus = this.updateSchedulerStatus.bind(this);
    this.timerStatusUpdate = this.timerStatusUpdate.bind(this);
    this.getBackendTimerStatus = this.getBackendTimerStatus.bind(this);
    this.updateTime = this.updateTime.bind(this);
    this.resetTimerState = this.resetTimerState.bind(this);
    this.forceTimerStart = this.forceTimerStart.bind(this);
    this.TimerOff = this.TimerOff.bind(this);
    this.TimerOn = this.TimerOn.bind(this);

    const { socketEndPoint } = this.state;
    this.socket = socketIOClient(socketEndPoint);
    this.socket.on("connect", () => {
      console.log("Socket connected to backend and listening for data...");
      console.log();

      this.socket.on("FromApi", data => {
        this.setState({ testStatus: "Test Completed!", startTest: false });
        console.log("Test completed!. Data stored in database.");
        console.log("Run detail reports to view results.");
        if(this.state.isOn === "on"){
            this.updateTime(this.state.startTime)
        }
      });

      this.socket.on("From Timer", data => {
        this.setState({ startTest: data.startTimer });
        if( this.state.startTest === true ) {
          this.startCameraTest();
        }
      });
      this.socket.on("connect_failed", function() { console.log("Connection Failed"); });
    });
  }

  //set the backend timer
    startBackendTimer(startTime ) {
    if(this.state.isOn === "on") {
        console.log("inside startBackendTimer")
        fetch(`/api/scheduler/start-timer`)
            .then(response => response.json())
            .then(data => {
              let serverStatus = (data.onOff === 'on') ? 'onoff-on' : 'onoff-off';
              this.setState({ btnClass: serverStatus });
            }).catch(error => console.log("error fetching Timer On / Off status from backend", error));
    }
  }

  timerStatusUpdate() {
    console.log("btnClass ", this.state.btnClass);
    let serverUpdate = (this.state.btnClass.split("-").pop() === 'on' ? "off" : "on");
    return serverUpdate;
  }


  getBackendTimerStatus() {
      fetch(`/api/scheduler/timer-status`)
        .then(response => response.json())
        .then(timer => {
          this.setState({isOn:timer.onOff, timerState:timer.timerState, startTime:timer.setTime}); // align scheduler state to db timer state
          console.log("Timer is ",timer.onOff, " scheduler is set to ", this.state.startTime, "o'clock" );
        })
      .catch(error => console.log("error fetching Timer On / Off status from backend", error));
    }

   /** When new time is selected from dropdown **/
    updateTime(startingTime) {
     console.log("Inside updateTime function");
      let newTime;
      if(this.state.timerState === 2 && this.state.isOn === 'on'){
        newTime = { onOff:"reset", setTime: startingTime };
      }
      if(this.state.timerState === 0 && this.state.isOn === 'off'){
        newTime = { onOff:"off", setTime: startingTime };
      }

      fetch('/api/scheduler/updateTime',{
        method : 'PUT',
        headers : {'Content-type':'application/json'},
        body : JSON.stringify(newTime),
      }).then(response => response.json()).then(server => {
          console.log("New set time is  ",server.setTime);
          this.setState({onOff:server.onOff, timerState:server.timerState, startTime:server.setTime})
        }).catch(error => console.log("error fetching Timer On / Off status from backend", error));
    }

    /** Turns timer off **/
  TimerOff(newSchedulerStatus){
    fetch(`/api/scheduler/timerOff`,{
      method : 'PUT',
      headers : {'Content-type' : 'application/json'},
      body : JSON.stringify(newSchedulerStatus),
    }).then(response => response.json()).then(scheduler => {
       this.setState({btnClass: 'onoff-off'});// for button class
       this.getBackendTimerStatus();
    }).catch(error => console.log("error fetching Timer On / Off status from backend", error));
  }

  /** Turns timer on **/
  TimerOn(newSchedulerStatus){
    fetch(`/api/scheduler/timerOn`,{
      method : 'PUT',
      headers : {'Content-type' : 'application/json'},
      body : JSON.stringify(newSchedulerStatus),
    }).then(response => response.json()).then(scheduler => {
      this.setState({btnClass: 'onoff-on'});// for button class
      this.getBackendTimerStatus();
    }).catch(error => console.log("error fetching Timer On / Off status from backend", error));
  }


  /** Updated scheduler when on/off button is toggled **/
  updateSchedulerStatus(){
    let newSchedulerStatus;

    if(this.state.isOn === "on" || this.state.isOn === "reset"){
      newSchedulerStatus = { onOff: "off", timerState: 0};
      this.TimerOff(newSchedulerStatus);
    }
    if(this.state.isOn  === "off"){
      newSchedulerStatus = { onOff: "on", setTime : this.state.startTime,  timerState: 2};
      this.TimerOn(newSchedulerStatus);
    }
  }

  startCameraTest() {
    this.setState({ testStatus: "" });
    fetch("/api/cameraTest")
      .then(response => response.json())
      .then(data => {
        console.log("Now testing cameras.... this may take a few hours.");
      }).catch(error => console.log("error fetching data from backend", error));
  }

  //initializes Scheduler and Timer in database. Resets to stable state upon page load
  resetTimerState(ps, ts) {
    fetch(`/api/scheduler/reset-timer-state`,{
      method : 'PUT',
      headers : {'Content-type' : 'application/json'},
      body : JSON.stringify({onOff:ps, timerState:ts}),
    }).then(response => response.json()).then(server => {

      console.log(`Scheduler: Timer is set to: ${server.onOff}, Time is set to: ${server.setTime}`);
      this.getBackendTimerStatus();
    }).catch(error => console.log("error fetching Timer On / Off status from backend", error));

  }

  forceTimerStart() {
    fetch(`/api/scheduler/force-timer-start`)
      .then(response => response.json())
      .then(timer => {
          console.log("forcestart ",timer);
        this.getBackendTimerStatus();
      }).catch(error => console.log("error fetching Timer On / Off status from backend", error));
  }

  /** On page application state with timer state in DB **/
  componentDidMount() {
    console.log("componentDidMount");
    fetch("/api/scheduler/currentStatus")
      .then(response => response.json())
      .then(timer => {
        console.log(timer)
         if(timer.onOff === "off"){
            this.setState({btnClass: 'onoff-off', isOn:"off"});// for button class
         }
        else if(timer.onOff === "on"){
           console.log(timer)
          this.setState({btnClass: 'onoff-on', isOn:"on"});// for button class
          this.TimerOn({onOff:"on", setTime: timer.setTime, timerState: timer.timerState});
        }
        else {
          console.log(`Error retrieving timer db state on page load.: ${timer.onOff} ${timer.timerState}`)
        }
      }).catch(error => console.log("Error with timer status", error));


    let timeSelected;
    var oldTime = localStorage.getItem("oldTime");
    if (oldTime != null) {
      $(".panel-footer").text("Current Scheduled Time: " + oldTime + " Daily");
      $(".valueHolder").text(oldTime);
    } else {
      oldTime = "00:00";
    }
    let futureTime = oldTime.split(":");
    let ts = futureTime[0];
    this.setState({ start: ts });
    //this.startTimer();

    $("#customDropdown").on("click", function(event) {
      var container = $("#dropContainer");
      var drop = $("#customDropdown");
      var target = $(event.target);

      if (
        target.hasClass("valueHolder") ||
        target.attr("id") === "customDropdown"
      ) {
        container.toggle();
      } else if (target.hasClass("dropOption")) {
        timeSelected = event.target.innerHTML;
        console.log("New scheduled time " + timeSelected);
        drop.find("span.valueHolder").text(target.text());
        container.hide();
      }
    });

    //clicking Save button
    $("#save").on("click", event => {
      if (timeSelected == null) {
        alert("You have not changed the scheduled time");
      } else {
        if (
          window.confirm(
            "Do you want to change the scheduled time to " + timeSelected + "?"
          )
        ) {
          $(".panel-footer").text(
            "Current Scheduled Time: " + timeSelected + " Daily"
          );
          localStorage.setItem("oldTime", timeSelected);
          alert(timeSelected + " is your new scheduled time");
          let now = moment();
          this.setState({time: now.hour() });
          let futureTime = timeSelected.split(":");
          let ts = futureTime[0];
          this.setState({ start: ts });
          console.log("Time Selected", this.state.start);
          console.log("Current Time", this.state.time);
          this.updateTime(this.state.start);
          window.location.reload();
        } else {
          alert("You've cancelled the schedule change");
        }
      }
    });
  }

  startTimer(startTime) {
    this.timer = setInterval(() => {
      let now = moment();
      console.log("Current Hour: " + startTime + ", Scheduled Hour: " + this.state.start);

      this.setState({ time: now.hour() });
      if ( this.state.time === parseInt(this.state.start) ) {
        clearInterval(this.timer);
        this.setState({ startTest: true });
        this.startCameraTest();
      }
    }, 10000);
  }



  resetTimer(startTime) {
      console.log("Timer reset to ",startTime);
      let newStatus = {onOff : "on", timerState: this.state.timerState, startTime : startTime }
      console.log("newStatus object is ", newStatus);
      fetch(`/api/scheduler/reset-timer`,{
        method : 'PUT',
        headers : { 'Content-type' : 'application/json' },
        body : JSON.stringify(newStatus),
      }).then(response => response.json())
        .then(server => {
          console.log("Timer server has reset ", server);
        })
        .catch(error => console.log("error fetching Timer On / Off status from backend", error));
  }

  render() {
    return (
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <center>
              <h1>Schedule an Automated Camera Test</h1>
            </center>
          </div>
        </div>
        <div id="schedulerPanel" className="container">
          <center>
          <div className="panel GTBlue">
              <div className="panel-heading">
                  <h1 className="panel-title text-center">Automated Camera Health Monitor Scheduler</h1>
              </div>
              <div className="panel-body">
                  <div className="col-md-5 col-sm-5 col-xs-5 ">
                      <p className="info">Choose a Time Schedule to Run Daily</p>
                  </div>
              <div className="col-md-3 col-sm-3 col-xs-3">
                  <div id="customDropdown" className="btn">
                    <span className="valueHolder">00:00</span>
                    <div id="dropContainer">
                    <div className="dropOption" id="1">00:00</div>
                    <div className="dropOption" id="3">1:00</div>
                    <div className="dropOption" id="5">2:00</div>
                    <div className="dropOption" id="7">3:00</div>
                    <div className="dropOption" id="9">4:00</div>
                    <div className="dropOption" id="11">5:00</div>
                    <div className="dropOption" id="13">6:00</div>
                    <div className="dropOption" id="15">7:00</div>
                    <div className="dropOption" id="17">8:00</div>
                    <div className="dropOption" id="19">9:00</div>
                    <div className="dropOption" id="21">10:00</div>
                    <div className="dropOption" id="23">11:00</div>
                    <div className="dropOption" id="25">12:00</div>
                    <div className="dropOption" id="27">13:00</div>
                    <div className="dropOption" id="29">14:00</div>
                    <div className="dropOption" id="31">15:00</div>
                    <div className="dropOption" id="33">16:00</div>
                    <div className="dropOption" id="35">17:00</div>
                    <div className="dropOption" id="37">18:00</div>
                    <div className="dropOption" id="39">19:00</div>
                    <div className="dropOption" id="41">20:00</div>
                    <div className="dropOption" id="43">21:00</div>
                    <div className="dropOption" id="45">22:00</div>
                    <div className="dropOption" id="47">23:00</div>
                  </div>
                </div>
              </div>
              <div className="col-md-2 col-sm-2 col-xs-2">
                <a href="# " id="save" className="btn btn-success">Save</a>
              </div>
              <div className="col-md-2 col-sm-2 col-xs-2 yellow">
                {this.state.startTest ? (
                  <span className="blink">Processing</span>
                ) : (
                  "Ready!"
                )}
                <br />
                {this.state.testStatus}
              </div>
              <div className="col-md-11 col-sm-2 col-xs-2 white"><center>24 Hour Clock</center></div>
            </div>
            <div className="panel-footer text-center">
              Current Scheduled Time:
            </div>{" "}

            <div className="wrapper">
              <span className="white">Scheduler is </span>
              <div className={this.state.btnClass   + ' onoff'} onClick={this.updateSchedulerStatus}></div>
            </div>
          </div>
      </center>
    </div>
  </div>
 );}
}

export default scheduler;
