import React, { Component } from "react";
import { Container, Col } from 'react-bootstrap';
//import socketIOClient from "socket.io-client";
import "../Home/Login.css";

export default class Login extends Component {
    render() {
        return (
            <div >
                <Container>
                    <Col xs={12} sm={8} smOffset={2}>

                        <h1>Automated Camera Health Monitor Signin</h1>
                        <p>
                            <label for="status">Status: </label>
                            <input type="text" id="status"
                                   name="status" value="Disconnected"
                                   readonly="readonly"
                            />
                        </p>
                        <p>
                            <label for="token">My Token: </label>
                            <input type="text" id="token" name="token" defaultValue="" />
                        </p>
                        <p>
                            <button id="connect" onclick="connect()">
                                Connect
                            </button>
                            <button id="disconnect" onclick="disconnect()" disabled>
                                Disconnect
                            </button>
                        </p>
                    </Col>
                </Container>
            </div>
        );
    }
}