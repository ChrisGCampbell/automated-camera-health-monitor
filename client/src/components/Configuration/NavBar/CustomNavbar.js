/**
 * Navigation bar for front-end. Serves as page navigation
 * This module implements react-bootstrap
 */
import React, { Component } from "react";
import { Navbar, Nav, NavDropdown } from "react-bootstrap";
import "./CustomNavbar.css";

export default class CustomNavbar extends Component {
  render() {
    return (
      <Navbar  expand="lg">
          <Navbar.Brand className="brand">
            <a href="/">Automated Camera Health Monitor</a>
            <p className="subtitle">Video Management System</p>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
            <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="mr-auto">
              <NavDropdown id="nav-dropdown" title="Reports">
                <NavDropdown.Item href="/camera-detail-report">Camera Detail Report</NavDropdown.Item>
              {  <NavDropdown.Item href="/camera-image-report">Camera Image Report</NavDropdown.Item>}
              </NavDropdown>
            <NavDropdown id="nav-dropdown" title="System">
                <NavDropdown.Item href="/cameraTest">Camera Test</NavDropdown.Item>
                <NavDropdown.Item href="/schedule-cameraTest">Schedule Test</NavDropdown.Item>
            </NavDropdown>
            <NavDropdown id="nav-dropdown" title="More">
              <NavDropdown.Item href="/about-vms">About &#169;Automated Camera Health Monitor</NavDropdown.Item>
            </NavDropdown>
            <Nav.Link href="/login">Login</Nav.Link>
      </Nav>
      </Navbar.Collapse>
      </Navbar>
    );
  }
}