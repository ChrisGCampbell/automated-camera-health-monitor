/**
 * Camera-Detail-Report Module:
 * User can query files
 * This module lists all records in the database,
 * generates a pdf document of the records
 * and queries data by date. User can also delete records in the database from this module.
 *
 */
import React, { Component } from "react";
import { pdfResults } from "./generatePDF";
import { ButtonToolbar, Button, Form, Container, Row, Col, Table, } from "react-bootstrap";
import { Input, FormGroup, Label } from 'reactstrap';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import isAfter from "date-fns/is_after";
import DisplayReports from "./DisplayReport";
import "./DisplayReport.css";
import "./Camera-Detail-Report.css";
import $ from "jquery";

class CameraDetailReport extends Component {
  constructor(props) {
    super(props);
    this.state = {
      cameras: null,
      searchType: null,
      reportType: "",
      startDate: new Date(),
      endDate: new Date(),
      errors: "",
      lastReports: [],
      dbCount: "",
      value:"",
      isLoading: false,
      redirect: false,
      results: null
    };

    this.allCameras = this.allCameras.bind(this);
    this.cameraErrors = this.cameraErrors.bind(this);
    this.cameraByDates = this.cameraByDates.bind(this);
    this.getResults = this.getResults.bind(this);
    this.handleStartChange = this.handleStartChange.bind(this);
    this.handleEndChange = this.handleEndChange.bind(this);
    this.generatePdfReport = this.generatePdfReport.bind(this);
    this.deleteLastReportRecords = this.deleteLastReportRecords.bind(this);
    this.refreshPage = this.refreshPage.bind(this);
    this.getReports = this.getReports.bind(this);
    this.getDBCount = this.getDBCount.bind(this);
    this.handleErrors = this.handleErrors.bind(this);
    this.generatePictureReport = this.generatePictureReport.bind(this);
    this.runSearch = this.runSearch.bind(this);
  }

  // Get current state of application
  componentDidMount() {
    this.getReports();
    this.getDBCount();
    this.setState({ isLoading: false })
    this.getResults();
  }

  // Makes a request to reports/reports route
  getReports() {
    fetch("/api/reports/reports")
    .then(this.handleErrors)
    .then(response => response.json())
    .then(data => {this.setState({ lastReports: data });})
    .catch(error => console.log("error fetching data from backend", error));
  }

  // Makes a request to reports/reports route
  getDBCount() {
    fetch("/api/filter/getdbCount")
    .then(this.handleErrors)
    .then(response => response.json())
    .then(data => { this.setState({ dbCount: data.length });
    $("#radio1").prop("checked", false);})
    .catch(error => console.log("error fetching data from backend", error));
  }

  // Runs the search type that was selected by the user
  runSearch(e) {
    if(this.state.searchType === null){
      this.setState({ isLoading: false });
      return ;
    }

    this.setState({ isLoading: true });
    this.setState({ errors: null });

    switch (this.state.searchType) {
        case "all":
          this.allCameras();
          this.setState({ reportType: this.state.searchType });
          this.setState({ searchType: null });
          break;
        case "errors":
          this.cameraErrors();
          this.setState({ reportType: this.state.searchType });
          this.setState({ searchType: null });
          break;
        case "dateRange":
          this.cameraByDates();
          this.setState({ reportType: this.state.searchType });
          this.setState({ searchType: null });
          break;
        default:
        break;
    }
  }

  handleErrors(response) {
    if (!response.ok) {
      throw Error(response.statusText);
    }
    return response;
  }

  // Retrieves all cameras from camera database
  allCameras(e) {
    fetch("/api/filter")
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {
        console.log(data);
        this.setState({ cameras: data });
        this.getResults();
        $("#radio1").prop("checked", false);
      })

      .catch(error => console.log("error fetching data from backend", error));
  }

  // Filters the cameras by date
  cameraByDates() {
    console.log("by date ", this.state.startDate, "and ", this.state.endDate);
    fetch(
      `/api/filter/by-date?startDate=${this.state.startDate}&endDate=${
        this.state.endDate
      }`
    )
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {
        this.setState({ cameras: data });
        this.getResults();
        $("#radio3").prop("checked", false);
        this.setState({ isLoading: false });
      })
      .catch(error => console.log("error fetching data from backend", error));
  }

  // gets all cameras that emit errors
  cameraErrors() {
    console.log("search");
    fetch("/api/filter/errors")
    .then(this.handleErrors)
    .then(response => response.json())
    .then(data => {
      if (data === null) {
      }
      this.setState({ cameras: data });
      this.getResults();
      $("#radio2").prop("checked", false);
    })
      .catch(error => console.log("error fetching data from backend", error));
  }

  // Displays the cameras in a table for viewing
  getResults() {
    if (this.state.cameras === null || this.state.cameras === undefined ) {

      let results =
        <tr key="0">
          <th scope="row">1</th>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
            <td>{"No Data"}</td>
        </tr>;
      this.setState({ results: results})
    }
    else {
      let cameraNo = 0;
      const results =  this.state.cameras.map(camera => (
        <tr key={camera._id}>
          <th scope="row">{++cameraNo}</th>
          <td>{camera.ip}</td>
          <td>{camera.cameraType}</td>
          <td>{camera.pingStatus}</td>
          <td>{camera.cameraWebPageStatus}</td>
          <td>{camera.picStatus ? "Available" : "Not Available"}</td>
          <td>{Math.floor(camera.fullCycleTime/1000)}</td>
          <td>{new Date(camera.date).toLocaleDateString("en-US")}</td>
        </tr>
      ));

      this.setState({ results: results})
      this.setState({ isLoading: false })

    }
  }

  // updates the user's choice of search type
  handleSearchType(type) {this.setState({ searchType : type})}

  // handles calendar changes for date range search type
  handleChange = ({ startDate, endDate }) => {
    startDate = startDate || this.state.startDate;
    endDate = endDate || this.state.endDate;

    if (isAfter(startDate, endDate)) {endDate = startDate;}
    this.setState({ startDate, endDate });
  };

  handleStartChange = startDate => this.handleChange({ startDate });

  handleEndChange = endDate => this.handleChange({ endDate });

  // refreshes page to reload reports display section
  refreshPage() {
    setTimeout(() => {window.location.reload();}, 2000);
  }

  // retrieve a pdf report
  generatePdfReport(cameras) {

    if (!cameras) {
      this.setState({ errors: "Search must be run before report can be generated." });

      return ;
    }

    else {
      pdfResults(cameras);
      fetch(`/api/reports/update-reports/`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ reportType: this.state.reportType })
      })
      .then(response => response.json())
      .then(data => {
        this.refreshPage();
      })
      .catch(error => console.log("error fetching data from backend", error));
    }
  }

  // redirects user to page where he can view camera images from database
  generatePictureReport(cameras) {
    if (!cameras) {
      this.setState({ errors: "Search must be run before report can be generated." });
    }
    else {
      this.props.history.push("/reports");
      return (
        this.setState({ redirect: true })
      )
    }
  }

  // deletes all documents from previous generated report history database
  deleteLastReportRecords() {
    if (
      window.confirm(
        "Are you sure you want to delete the reports history?" +
        " You will not be able to revert this change."
      )
    ) {
      fetch(`/api/reports/delete-reports/`)
        .then(response => response.json())
        .then(data => this.setState({ lastReports: [] }))
        .catch(error => console.log("error fetching data from backend", error));
      window.alert("The Report History has been deleted");
    } else {
      //do nothing
    }
  }

  // delete all the details from camera scans from the database
  deleteCameras() {
    if (
      window.confirm(
        "Are you sure you want to delete the camera database?" +
        " All of the detail cameras recorded will be deleted and you " +
        "will not be able to revert this change.")
    ) {
      fetch(`/api/filter/delete-cameras/`)
        .then(response => response.json())
        .then(data => this.setState({ cameras: null,  dbCount: 0}))
        .catch(error => console.log("error fetching data from backend", error));
      window.alert("The camera record has been deleted from the system");
    } else {
      //do nothing
    }
  }

  render() {
    return (
      <Container>
        <Row><Col><h1 className="title">Camera Detail Reports</h1></Col></Row>
        <Row>
          <Col>
            <div className="box1">
              <Form>
                     {/* fetch all cameras */}
                    <FormGroup>
                      <p className="bold">Search Type:</p>
                      <FormGroup check className="marginBottom">
                        <Label check />
                        <Input
                          id="radio1"
                          type="radio"
                          name="search"
                          value="all"
                          onClick={() => this.handleSearchType("all")}
                        />{" "}
                        All Cameras
                      </FormGroup>

                      {/* fetch cameras with errors */}
                      <FormGroup check>
                        <Label check> </Label>
                        <Input
                          id="radio2"
                          type="radio"
                          name="search"
                          value="errors"
                          onClick={() => this.handleSearchType("errors")}
                        />{" "}
                        Filter by Errors
                      </FormGroup>

                      {/* fetch cameras by date range */}
                      <FormGroup check>
                        <Label check> </Label>
                        <Input
                          id="radio3"
                          type="radio"
                          name="search"
                          value="dateRange"
                          onClick={() => this.handleSearchType("dateRange")}
                        />{" "}
                        Filter by Date-Range
                        <br />
                        <DatePicker
                          className="datepickerFields"
                          selected={this.state.startDate}
                          selectsStart
                          startDate={this.state.startDate}
                          endDate={this.state.endDate}
                          onChange={this.handleStartChange}
                        />{" "}
                        to{" "}
                        <DatePicker
                          className="datepickerFields"
                          selected={this.state.endDate}
                          selectsEnd
                          startDate={this.state.startDate}
                          endDate={this.state.endDate}
                          onChange={this.handleEndChange}
                        />
                      </FormGroup>
                    </FormGroup>
                    <Button className="search" size="sm" onClick={this.runSearch} disabled={this.state.isLoading}>
                      Search
                      { this.state.isLoading && <i className="loading fa fa-refresh fa-spin"></i> }
                      { this.state.isLoading &&  <span>Crunching the latest data, just for you. Hang tight…</span> }
                    </Button>
              </Form>
            </div>
          </Col>

          <Col>
            <div className="box2">
            <p className="textColor ">Previous Generated Reports: </p>
              <center>
            <ol className="overflow">
              <DisplayReports reports={this.state.lastReports} />
            </ol>
              </center>
            <br />
              <center><p className="textColor">Create a report</p></center>
              <ButtonToolbar>
              <Button
                variant="outline-primary"
                className="generateReport"
                size="sm"
                onClick={() => this.generatePdfReport(this.state.cameras)}
              >
                PDF Report
              </Button>{" "}

              <Button
                variant="outline-primary"
                className="generateReport"
                size="sm"
                onClick={() => this.deleteLastReportRecords()}
              >
                Delete Reports
              </Button>
              </ButtonToolbar>
              { this.state.errors }
            </div>
          </Col>

          <Col>
            <div className="box4">
              <p className="files">Files in DB: <b>{this.state.dbCount}</b></p>
            <Button
              variant="danger"
              color="danger"
              size="lg"
              onClick={() => this.deleteCameras()}
            >
              Delete Files
            </Button>{" "}
            </div>
          </Col>
        </Row>

        <Row >
          <div className="box3">
          <Col lg={12}>
            <Table striped>
              <thead>
              <tr className="GTYellow">
                <th>#</th>
                <th>IP</th>
                <th>Camera Type</th>
                <th>Ping Status</th>
                <th>Web Page Status</th>
                <th>Pic Status</th>
                <th>Process Time (secs)</th>
                <th>
                  <span className="ml">Date</span>
                </th>
              </tr>
              </thead>
              <tbody>{this.state.results}</tbody>
            </Table>
          </Col>
          </div>
        </Row>
      </Container>
    );
  }
}
export default CameraDetailReport;
