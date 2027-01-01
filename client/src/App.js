import React, { Component } from "react";
import Header from "./components/Configuration/Header/Header";
import { BrowserRouter as Router, Route } from "react-router-dom";
import About from "./components/About/About-VMS";
import Navbar from "./components/Configuration/NavBar/CustomNavbar";
import Test from "./components/System/Test";
import CameraDetailReports from "./components/Reports/Camera-Detail-Report";
import CameraImageReports from "./components/Reports/Camera-Image-Report";
import Scheduler from "./components/System/Scheduler";
import Home from "./components/Configuration/Home/Home";
import Login from "./components/Configuration/Home/Login";
import "./App.css";

class App extends Component {
  render() {
    return (
      <main>
        <header>
          <div className="headerWrap">
              <Header/>
          </div>
        </header>

        <nav>
          <div className="navWrap">
              <Navbar/>
          </div>
        </nav>


        <Router>

                  <Route exact path="/" component={Home} />
                  <Route path="/about-vms" component={About} />
                  <Route path="/camera-detail-report" component={CameraDetailReports} />
                  <Route path="/camera-image-report" component={CameraImageReports} />
                  <Route path="/cameraTest" component={Test} />
                  <Route path="/schedule-cameraTest" component={Scheduler} />
                  <Route path="/login" component={Login} />
          </Router>
      </main>
    );
  }
}

export default App;
