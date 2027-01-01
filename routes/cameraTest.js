/* Camera Test Routes */
const express = require('express');
const router = express.Router();
const Camera_Test_Controller = require("../controllers/CameraTestController");

router.get("/api/cameraTest", Camera_Test_Controller.index);

module.exports = router;