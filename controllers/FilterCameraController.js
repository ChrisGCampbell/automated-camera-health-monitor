const CameraModel = require('../models/CameraDataFromDB');

exports.deleteAllCameras = function(req, res) {
  const mongoose = require("mongoose");
  const cameras = mongoose.model("cameras");

  cameras.remove({}).exec(err => {
    if (err) {
      console.log("There was an error deleting cameras");
    } else {
      res.send([]);
    }
  });
};

exports.getCamerasByDateRange = function(req, res) {
  let cameras = [];
  let end = new Date(
    new Date(req.param("endDate")).getFullYear(),
    new Date().getMonth(),
    new Date().getDate()
  );
  let start = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate()
  );

  let syear = new Date(req.param("startDate")).getFullYear();
  let smonth = new Date(req.param("startDate")).getMonth() + 1;
  let sday = new Date(req.param("startDate")).getDate();

  let eyear = new Date(req.param("endDate")).getFullYear();
  let emonth = new Date(req.param("endDate")).getMonth() + 1;
  let eday = new Date(req.param("endDate")).getDate();

  let formatStart = syear + "," + smonth + "," + sday;
  let formatEnd = eyear + "," + emonth + "," + eday;

  if (formatStart === formatEnd) {
    const day = new Date(req.param("endDate"));
    const nextday = new Date();
    formatEnd = nextday.setDate(day.getDate() + 1);
  }
  CameraModel.find({
    date: {
      $gte: new Date(formatStart),
      $lte: new Date(formatEnd)
    }
  }, 'ip cameraType pingStatus cameraWebPageStatus picStatus date serialNumber modelNumber headNum fullCycleTime')
    .cursor()
    .on('data', function(doc) {
      cameras.push(doc)
    }).
  on('end', function() { res.send(cameras) });
};

exports.getDBCount = function(req, res) {
  CameraModel.count({}, (err, cameras) => {
    if (err) {
      res.json({ error: `Error retrieving data from database` });
    } else {
      res.send({ length: cameras });
    }
  });

};


// exports.getAllCameras = function(req, res) {
//   res.setHeader('Content-Type', 'text/html; charset=utf-8');
//   res.setHeader('Transfer-Encoding', 'chunked');
//   console.log("here");
//   let data = {};
//   CameraModel.find({}).
//     cursor().
//     on('data', function(doc) {
//       res.write(doc);
//     }).
//     on('end', function() { console.log("finished"); });
// };


exports.getAllCameras = function(req, res) {
  let cameras = [];
  CameraModel.find({},'ip cameraType pingStatus cameraWebPageStatus picStatus date serialNumber modelNumber headNum fullCycleTime').
  cursor().
  on('data', function(doc) {
    cameras.push(doc)
  }).
  on('end', function() { res.send(cameras) });
};

// exports.getAllCameras = function(req, res) {
//   console.log("here");
//   CameraModel.find({}, (err, cameras) => {
//     if (err) {
//       res.send("Error retrieving data from database");
//     } else {
//       res.send(cameras);
//     }
//   });
// };

exports.getAllCameraErrors = function(req, res) {
  CameraModel.find({
    $or: [
      { pingStatus: "Not Alive" },
      { cameraWebPageStatus: 401 },
      { picStatus: false }
    ]
  }).exec((err, cameras) => {
    if (err) {
      res.send("Error retrieving data from database");
    } else {
      res.send(cameras);
    }
  });
};

