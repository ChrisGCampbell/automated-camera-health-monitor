const Sockets = require("../index");
const CameraModel = require('../models/CameraDataFromDB');

exports.getAllCameraImages = async function(req, res) {
  let cameras = [];
  let i = 0;
  console.log("getallcameraimage controller");

  try{
    const { page, perPage } = req.query;
    const options = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(perPage, 10) || 500,
    };
    const cameras = await CameraModel.paginate({},options);
    return res.json(cameras);
  } catch(err) {
    console.log(err);
    return res.status(500).send(err);
  }
};

exports.getAllCameraErrors = async function(req, res) {
  let cameras = [];
  let i = 0;
  console.log("getAllCameraErrors controller");

  try{
    const { page, perPage } = req.query;
    const options = {
      page: parseInt(page, 10) || 1,
      limit: parseInt(perPage, 10) || 500,
    };
    const query = CameraModel.find({
      $or: [
        { pingStatus: "Not Alive" },
        { cameraWebPageStatus: 401 },
        { picStatus: false }
      ]
    });

    cameras = await CameraModel.paginate(query, options);
    return res.json(cameras);
  } catch(err) {
    console.log(err);
    return res.status(500).send(err);
  }
};


exports.getCamerasByDateRange = async function(req, res) {
  let cameras = [];
  let i = 0;
  console.log("get All Images By Date Range controller");

  try {
  const { page, perPage } = req.query;
  const options = {
    page: parseInt(page, 10) || 1,
    limit: parseInt(perPage, 10) || 500,
  };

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
  const query = CameraModel.find({
    date: {
      $gte: new Date(formatStart),
      $lte: new Date(formatEnd)
    }
  });
  //   .cursor()
  //   //   .on('data', function(doc) {
  //   //     console.log("cameras ", i);
  //   //     i++;
  //   //     cameras.push(doc)
  //   //   }).
  //   // on('end', function() { console.log("done");
  //   //   Sockets.io.emit("CameraImageApi", cameras);
  //   //   console.log("end");
  //   // res.send(cameras) });

    cameras = await CameraModel.paginate(query, options);
    return res.json(cameras);
  } catch(err) {
    console.log(err);
    return res.status(500).send(err);
  }
};