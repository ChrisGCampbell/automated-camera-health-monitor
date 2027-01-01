/**
 * Camera-Image-Report Module:
 * User can query files
 * This module lists all records in the database,
 * generates a pdf document of the records
 * and queries data by date. User can also delete records in the database from this module.
 *
 */
import React, { Component } from "react";
import { ButtonToolbar, Button, Form, Container, Row, Col, } from "react-bootstrap";
import { Input, FormGroup, Label } from 'reactstrap';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import isAfter from "date-fns/is_after";
import DisplayReports from "./DisplayReport";
import "./Camera-Image-Report.css";
import $ from "jquery";
import ImageControls from './ImageControls';

class CameraImageReport extends Component {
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
      redirect: false,
      results: null,
      socketEndPoint: process.env.REACT_APP_SOCKET_ORIGIN || window.location.origin,
      total:0,
      limit:0,
      page:0,
      pages:0,
      currentPage: 1,
      isLoading: false,
      currentSearch: ''
    };

    this.rSelected = [];
    this.allCameras = this.allCameras.bind(this);
    this.cameraErrors = this.cameraErrors.bind(this);
    this.cameraByDates = this.cameraByDates.bind(this);
    this.getResults = this.getResults.bind(this);
    this.handleStartChange = this.handleStartChange.bind(this);
    this.handleEndChange = this.handleEndChange.bind(this);
    this.deleteLastReportRecords = this.deleteLastReportRecords.bind(this);
    this.refreshPage = this.refreshPage.bind(this);
    this.getReports = this.getReports.bind(this);
    this.getDBCount = this.getDBCount.bind(this);
    this.handleErrors = this.handleErrors.bind(this);
    this.runSearch = this.runSearch.bind(this);
    this.getNextPage = this.getNextPage.bind(this);
    this.getPreviousPage = this.getPreviousPage.bind(this);
    this.pageUpdate = this.pageUpdate.bind(this);
    this.handleSearchType = this.handleSearchType.bind(this);
  }

  // Get current state of application
  componentDidMount() {
    this.getReports();
    this.getDBCount();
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

  // Finds the search selection type that was selected by the user
  // and calls a function to process that search type.
  runSearch(e) {
    console.log("run search", this.rSelected);
    if(this.rSelected === undefined || this.rSelected === 0  ){ // no search term selected
      this.setState({errors:"Please make a selection."});
      return ;
    }


    this.setState({ errors: null, isLoading:true });
    let selected = this.rSelected[0];
    switch (selected) {
      case "all": // Select all cameras search
        this.allCameras();
        this.setState({ reportType: selected, searchType: null, currentSearch: 'all-images' });
        break;

      case "errors": // Select error search
        this.cameraErrors();
        this.setState({ reportType: selected, searchType: null, currentSearch:'image-errors'  });
        break;

      case "dateRange": // date range search
        this.cameraByDates();
        this.setState({ reportType: selected,searchType: null, currentSearch:'images-by-date'  });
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

  // set next page of pagination
  getNextPage(){
    if ( (this.state.page + 1) > this.state.pages) return;
    this.setState({page: this.state.page + 1, isLoading: true});
    this.pageUpdate();
  }

  // set previous page of pagination
  getPreviousPage(){
    if ( (this.state.page -1) < 1) return;
    this.setState({page: this.state.page - 1});
    this.pageUpdate();
  }

  // render next/previous page results
  pageUpdate() {
    let url = '';
    console.log(this.state.startDate);
    if( this.state.currentSearch === 'images-by-date' ) {
       url = `/api/filter/${this.state.currentSearch}?perPage=500&&page=${this.state.page}&startDate=${this.state.startDate}&endDate=${this.state.endDate}`;
    }
    else {
      url = `/api/filter/${this.state.currentSearch}?perPage=500&page=${this.state.page}`;
    }


    fetch(url)
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {

        console.log(data.docs);
          this.setState({ cameras: data.docs, isLoading: false });

          $("#radio1").prop("checked", false);
      })
      .catch(error => console.log("error fetching data from backend", error));
  }


  // Retrieves all cameras from camera database
  // query parameters `page` is what page to begin on and `perPage` number of results per page
  allCameras(e) {
    fetch("/api/filter/all-images?page=1&perPage=500")
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {
                this.setState({
                     cameras:data.docs,
                     total:data.total,
                     limit:data.limit,
                     page:data.page,
                     pages:data.pages
                });
                this.setState({isLoading: false});
                $("#radio1").prop("checked", false);
      })
      .catch(error => console.log("error fetching data from backend", error));
  }

  // Filters the cameras by date
  cameraByDates() {
    console.log("by date ", this.state.startDate, "and ", this.state.endDate);
    fetch(`/api/filter/images-by-date?page=1&perPage=500&startDate=${this.state.startDate}&endDate=${this.state.endDate}`)
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {
                this.setState({
                  cameras:data.docs,
                  total:data.total,
                  limit:data.limit,
                  page:data.page,
                  pages:data.pages
                });
                 this.setState({ isLoading:false });
                 $("#radio3").prop("checked", false);
      })
      .catch(error => console.log("error fetching data from backend", error));
  }

  // gets all cameras that emit errors
  cameraErrors() {
    console.log("search");
    fetch("/api/filter/image-errors?page=1&perPage=500")
      .then(this.handleErrors)
      .then(response => response.json())
      .then(data => {
        this.setState({
          cameras: data.docs,
          total: data.total,
          limit: data.limit,
          page: data.page,
          pages: data.pages
        });
        $("#radio2").prop("checked", false);
        this.setState({ isLoading: false });
      })
      .catch(error => console.log("error fetching data from backend", error));
  }

  // Displays the cameras in a table for viewing
  getResults() {
    console.log("getresults");
    // no cameras available
    if (this.state.cameras === null || this.state.cameras === undefined)
        return (
          <tr key="0"> There are no cameras selected </tr>
        );

    // Loop through cameras object and retrieve properties
    const results = this.state.cameras.map(function(camera) {
        if(camera.headNum === 1) {  // if this is a single head camera prepare UI
          return(
            <Container className="pictureGrid" key={camera._id}>
              <Row>
                <Col xs={6} sm={4}> </Col>
                <Col xs={6} sm={4}>
                  <center>
                      <b>Device Name: </b> {camera.deviceName} <br></br>
                      <b>IP Address: </b>{camera.ip} <br></br>
                      <b>Captured On: </b>{new Date(camera.date).toLocaleDateString("en-US")}
                      <img src={camera.picDetails[0]} width={270} height={210} alt={camera.deviceName}/>
                  </center>
                </Col>
                <Col xs={6} sm={4}> </Col>
              </Row>
            </Container>)
        }

        // if this is a multi head camera prepare UI
        else if(camera.headNum  === 3) {
          return(
            <Container className="pictureGrid" key={camera._id}>
              <Row className="pictureInfos">
                  <Col xs={6} sm={4} > </Col>
                  <Col xs={6} sm={4} className="pInfos" >
                    <center>
                        <b>IP Address:</b>{camera.ip}
                        <br></br>
                        <b>Captured On:</b>{new Date(camera.date).toLocaleDateString("en-US")}
                        <br></br>
                        <b>Device Name:</b> {camera.deviceName}
                    </center>
                    <br></br>
                  </Col>
                  <Col xs={6} sm={4}> </Col>
              </Row>
              <Row>
                  <Col xs={6} sm={4}><img src={camera.picDetails[0]} width={270} height={210} alt="Not Available"/></Col>
                  <Col xs={6} sm={4}><img src={camera.picDetails[1]} width={270} height={210} alt="Not Available"/></Col>
                  <Col sm={4}><img src={camera.picDetails[2]} width={270} height={210} alt="Not Available"/></Col>
              </Row>
            </Container>
          )
        }

        // if camera is not a 1 or 3 head return only camera details or error
        else {
          return(
            <Container className="pictureGrid"key={camera._id}>
              <Row className="pictureInfos">
                <Col xs={4} className="pInfos">
                  <div className="deviceNameInfo"><b>Device Name: </b> {camera.deviceName || 'error'} <br></br></div>
                  <b>IP Address: </b>{camera.ip || 'error'} <br></br>
                  <b>Captured On: </b>{new Date(camera.date).toLocaleDateString("en-US") || 'error'}
                </Col>
              </Row>
            </Container>
          )
        }
      });
      this.isLoading = false;
      return results; // return UI container for output display
  }


  // updates the user's choice with current search type
  handleSearchType = (selected) => {
    if(this.rSelected.length > 0) {
      this.rSelected.splice(0,1);
    }
    this.rSelected.push(selected);
    console.log(this.rSelected);
  };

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

  // deletes all documents from reports database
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

  // delete all the cameras from the camera database
  deleteCameras() {
    if (
      window.confirm(
        "Are you sure you want to delete the camera database?" +
        " All of the cameras recorded will be deleted and you " +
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
        <Row><Col><h1 className="title">Camera Image Reports</h1></Col></Row>
        <Row>
          <Col>
            <div className="box1">
              <Form>
                {/* fetch all cameras */}
                <FormGroup tag="fieldset">
                  <p className="bold">Search Type:</p>
                  <FormGroup check className="marginBottom">
                  <Label check />
                  <Input
                  id="radio1"
                  type="radio"
                  name="search"
                  value="all"
                  onClick={() => this.handleSearchType('all')}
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
                  { this.state.isLoading &&  <span>Loading Data from Server</span> }
                </Button>
                <br/>
                { this.state.errors }
              </Form>
            </div>
          </Col>

          <Col>
            <div className="box2">
              <p className="textColor ">Past Reports: </p>
              <center><ol className="overflow">
              <DisplayReports reports={this.state.lastReports} /></ol>
              </center>

              <ButtonToolbar>
              <Button variant="outline-primary" className="generateReport" size="sm" onClick={this.deleteLastReportRecords}>
                Delete Reports
              </Button>
              </ButtonToolbar>
            </div>
          </Col>

          <Col>
            <div className="box4">
                <p className="files">Files in DB: <b>{this.state.dbCount}</b></p>
                <Button variant="danger"
                        color="danger"
                        size="lg"
                        onClick={this.deleteCameras}
                >
                  Delete Files
                </Button>{" "}
            </div>
          </Col>
        </Row>
        <div>
          {this.state.cameras !== null && this.state.cameras !== undefined ?
            <ImageControls getResults={this.getResults}
                           getNextPage={this.getNextPage}
                           getPreviousPage={this.getPreviousPage}
                           page={this.state.page}
                           pages={this.state.pages}
                           cameras={this.state.cameras}
            /> : ""}
        </div>
      </Container>
    );
  }
}

export default CameraImageReport;