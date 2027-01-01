const express = require('express');
const router = express.Router();
const Report_Controller = require("../controllers/ReportController");

// Report Routes
router.post("/api/reports/update-reports", Report_Controller.updateReports);
router.get("/api/reports/reports", Report_Controller.getReports);
router.get("/api/reports/delete-reports", Report_Controller.deleteReports);


module.exports = router;