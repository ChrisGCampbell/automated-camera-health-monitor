const express = require("express");
const http = require("http");
const timeout = require("connect-timeout");
const mongoose = require("mongoose");
const keys = require("./config/keys");
const socketIo = require("socket.io");
const bodyParser = require("body-parser");
const reportsRoute = require('./routes/reports');
const filterCamerasRoute = require('./routes/filterCameras');
const cameraTestRoute = require('./routes/cameraTest');
const schedulerRoute = require('./routes/scheduler');

require("./models/User");
require("./models/CameraDataFromDB");

global.terminateTest = "false";

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(reportsRoute);
app.use(filterCamerasRoute);
app.use(cameraTestRoute);
app.use(schedulerRoute);

mongoose.connect(keys.mongoURL, { useNewUrlParser: true });
mongoose.set('useFindAndModify', false);

const PORT = process.env.PORT || 5001;
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});

const io = socketIo(server);

/* socket to send data back to frontend when process has completed **/
io.on("connection", function(socket) {
  console.log(`New socket with socket id : ${socket.id} connected`);
  socket.on("stop", function(data) {
    if (data.message === "terminate") { terminateTest = "true";}
  });
  socket.on("disconnect", () => { console.log(`Socket ${socket.id} disconnected.`); })
});

server.keepAliveTimeout = 11000000;
server.timeout = 11000000;
server.setTimeout = 11000000;
console.log("global", terminateTest);
exports.app = app;
exports.io = io;

const { exec } = require("child_process");

exec("find . -type f | wc -l", (err, stdout, stderr) => {
  if (err) {
    console.error(`exec error: ${err}`);
    return;
  }

  console.log(`Number of files ${stdout}`);
});