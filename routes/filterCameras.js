/* Routes file
   Routes for image reports and camera reports
*/
const express = require('express');
const router = express.Router();

const Report_Controller = require("../controllers/FilterCameraController");
const Report_Image_Controller = require("../controllers/FilterImageController");

router.get("/api/filter/getdbCount", Report_Controller.getDBCount);
router.get("/api/filter", Report_Controller.getAllCameras);
router.get("/api/filter/errors", Report_Controller.getAllCameraErrors);
router.get("/api/filter/image-errors", Report_Image_Controller.getAllCameraErrors);
router.get("/api/filter/by-date", Report_Controller.getCamerasByDateRange);
router.get("/api/filter/delete-cameras", Report_Controller.deleteAllCameras);
router.get("/api/filter/all-images", Report_Image_Controller.getAllCameraImages);
router.get("/api/filter/images-by-date", Report_Image_Controller.getCamerasByDateRange);

module.exports = router;