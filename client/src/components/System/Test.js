/**
 * Main testing page
 * Starts and stops the camera test.
 * Displays results of the camera test in real time
 */
import React, { Component } from "react";
import socketIOClient from "socket.io-client";
import { Container, Row, Col, Button } from "react-bootstrap";
import "./Test.css";
import { pdfResults } from "../Reports/generatePDF";
import {Timer} from "../../lib/Timer";


export class test extends Component {
    constructor(props) {
    super(props);

    this.timer = React.createRef();
    this.state = {
        ips: [],
        testStatus: {
            socketEndPoint: process.env.REACT_APP_SOCKET_ORIGIN || window.location.origin,
            response: false,
            isScheduled: false
        },
        btnStart: {
            style: "success",
            title: "Start",
            disabled: false
        },
        btnStop: {
            style: "danger",
            title: "Stop",
            disabled: true
        },
        description: "Ready to run camera test.",
        runStatus: "off",
        errors: "",
        code : '',
        ipCount:0,
        counter:0,
       minutesLabel : '',
       secondsLabel : '',
        hoursLabel : '',
        totalSeconds : 0,
        totalMinutes : 0,
        totalHours : 0,
        display : "",
        timerIsActive: false,
        message: "",
        time: '',
    };

    this.getWebPageStatusDetails = this.getWebPageStatusDetails.bind(this);
    this.startPingTest = this.startPingTest.bind(this);
    this.toggleTestOnOff = this.toggleTestOnOff.bind(this);
    this.terminateProcess = this.terminateProcess.bind(this);
    // this.startTimer = this.startTimer.bind(this);
    // this.stopTimer = this.stopTimer.bind(this);
    this.handleTimer = this.handleTimer.bind(this);
    const { socketEndPoint } = this.state;
    this.socket = socketIOClient(socketEndPoint);

    //declare sockets
    this.socket.on("connect", () => {
      console.log("Socket connected & listening to server.");

      this.socket.on("FromApi", data => {
          if ( data.hasOwnProperty('code') ) {
            this.setState({ description:data.userDescription, code:data.code });}
          else
            this.setState({ description: "Results available", ips: data });
            this.toggleTestOnOff("completed");
            // this.stopTimer();
      });

      this.socket.on("NumberOfIps", data => {
        this.setState({ipCount:data});
      });

      this.socket.on("Processing", data => {
          console.log("==========================");
          console.log("Processing called", data);

        this.setState({ips:[...this.state.ips, data], counter:this.state.counter+1});
      });

      this.socket.on("connect_failed", function() { console.log("Failed"); }); });
  } //end constructor


    shouldComponentUpdate(nextProps, nextState, nextContext) {
        const differentIps = this.state.ips !== nextState.ips;
        const differentCounter = this.state.counter !== nextState.counter;
        return differentIps || differentCounter;
    }

    terminateProcess() {
      console.log("socket is, ", this.socket);
      this.setState({timer:false});
      this.socket.emit("stop", { message: "terminate" });
  }

  handleTimer(newTime) {
      this.setState({time: newTime});
  }

  // startTimer() {
  //   this.timer.current.start();
  // }

  // stopTimer() {
  //   this.timer.current.stop();
  // }

  startPingTest() {
    this.setState({ isScheduled: false });
    this.setState({
          btnStart: { title: "Processing", style: "info", disabled: true },
          description: "Please wait... This process could take a several hours.",
          btnStop: { title: "Stop", style: "danger" },
          code:'',
    });

    //if (event) event.preventDefault();
    console.log("starting CameraTest...");
    fetch("/api/cameraTest")
        .then(response => response.json())
        .then(data => {})
        .catch(error => console.log("error fetching data from backend", error));
  } // end startPingTest()


  toggleTestOnOff(e) {
    let option = e.hasOwnProperty("target") ? e.target.value : e;

    switch (option) {
      case "start":
            this.setState({
            runStatus: "on",
            description: "Test Status: Running",
            btnStart: { disabled: true },
            btnStop: { disabled: false } });
            // this.startTimer();
            this.startPingTest();
            break;

      case "completed":
            this.setState({
            runStatus: "off",
            btnStart: { style: "success", title: "Start", disabled: false },
            btnStop: { style: "danger", title: "Stop", disabled: true } });
            break;

      case "terminate":
            this.setState({
            btnStop: { style: "danger", title: "Terminating", disabled: true },
            description: "Terminating test...",
            });
            this.terminateProcess();
            break;

      default:
        break;
    }
  }

  getWebPageStatusDetails(value) {
    if (typeof value !== "object") {
      return value;
    } else {
      return value.code;
    }
  }


  render() {
        console.log("inside render");
    let getResults = '';
    let errorCount = 0;
    let cameraCount = 0;
    let lensCount = 0;

    if(this.state.ips.length !== 0 && this.state.ips.length !== undefined) {
        console.log("this.state.ips",this.state.ips);
        getResults = this.state.ips.map((result, index) => {
        let color = "green";
        const picture = result.picStatus && result.picDetails[0];

        if (
          result.pingStatus === "Not Alive" ||
          result.cameraWebPageStatus !== 200 ||
          result.picStatus === false ||
          result.host === "Unknown"
        ) {
          color = "red";
          errorCount += 1;
        } else {
          lensCount += result.headNum;
        }
        cameraCount += 1;
        return (
          <Col xs={12} md={12} key={index}>
            <b className={color}>{result.host}</b>: -- <b>Camera Type</b>: "
            {result.cameraType}" -- <b>Processing Time</b>: "{Math.floor(result.fullCycleTime / 1000)} secs" -- {" "}
            <b>Ping Status</b>: "{result.pingStatus}" --{" "}
            <b>Ping Details:</b> "{result.pingStatusDetails}" --{" "}
            <b>Camera WebPage Status:</b> "{result.cameraWebPageStatus}" --{" "}
            <b>Camera WebPage Details:</b> "{this.getWebPageStatusDetails(result.cameraWebPageStatusDetails)}"
            <br/>
            -- <b>SnapShot Status:</b> "
            {result.picStatus === true ? "Pic Available" : "No Pic"}"-
            {picture ? <img src={picture} width={50} height={50} alt="snapshot"/> : "Image unavailable"}
            --end of ip {result.host} details.
            <br/>
            <br/>
          </Col>
        );
      });
    }

    const alignCenter = { textAlign: "center" };

    return (
      <div className="testComponentStyles">
        <div className="row">
          <div className="col">
            <Container className="container-fluid">
              <Row className="show-grid">
                <Col xs={12} md={12} style={alignCenter}>
                  <h1>Camera Test</h1>
                  <Button
                    onClick={this.toggleTestOnOff}
                    variant={this.state.btnStart.style}
                    size="large"
                    value="start"
                    className="btn"
                    disabled={this.state.btnStart.disabled}
                  >
                    {this.state.btnStart.title}
                  </Button>
                  <Button
                    onClick={this.toggleTestOnOff}
                    variant={this.state.btnStop.style}
                    size="large"
                    value="terminate"
                    disabled={this.state.btnStop.disabled}
                  >
                    {this.state.btnStop.title}
                  </Button>
                  <br />
                  <hr />
                </Col>
              </Row>
              <Row className="show-grid">
                <Col xs={12} md={12} style={alignCenter}>
                  <h2> Results</h2>
                  <button onClick={() => pdfResults(this.state.ips)}>
                    PDF
                  </button>
                  <br />
                  <br/>
                </Col>
              </Row>
              <center>

              <p>
                <b>
                  {this.state.code !== '' && this.state.runStatus === 'off' ? <span style={{color:"red"}}>{this.state.description}</span> : ""}
                  {this.state.runStatus === 'on' && this.state.code === "" ? <marquee behavior="scroll" direction="left"><span style={{color:"green"}}>{this.state.description}</span></marquee> : ""}
                  {this.state.runStatus === 'off' && this.state.code === '' ? <span style={{color:"green"}}>{this.state.description}</span> : ''}
                </b>
              </p>
              <p>
                <b>
                  Cameras Tested:
                  <span className="blue"> {cameraCount}</span>{"  |  "}
                </b>


                <b>
                  Functional Cameras:
                  <span className="green">
                    {" "}
                    {cameraCount - errorCount}
                  </span>{" | "}
                </b>

                <b>
                  Functional Cameras Lens:
                  <span className="green"> {lensCount}</span>{" | "}
                </b>

                <b>
                  Reported Errors:
                  <span className="red"> {errorCount}</span>
                </b>

              </p>
              </center>
              <br/>
              {/*<Timer ref={this.timer} onTimer={this.handleTimer}/>*/}
              { this.state.ips.length > 0 && <p><b>Processing</b>:  {this.state.counter}  of  {this.state.ipCount} </p> }
              <Row>{ getResults }</Row>
            </Container>
          </div>
        </div>
      </div>
    );
  }
}

export default test;
