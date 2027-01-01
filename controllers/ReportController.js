/** ReportController.js
*  queries reports database
**/

const ReportModel = require("../models/Report");


// gets all documents from reports database
exports.getReports = function(req, res) {
  ReportModel.find({}).exec((err, reports) => {
    if (err) {
      res.send("Error retrieving data from database");
    } else {
      res.send(reports);
    }
  });
};

// updates the reports database
exports.updateReports = function(req, res) {
  console.log("report type is", req.body.reportType);
  new ReportModel({
    reportType: req.body.reportType.toUpperCase(),
    date: new Date()
  })
    .save(res.send({ data: "success" }))
    .catch(e => {
      console.log("Error saving last report status to database ", e);
    });
};

// deletes all documents in reports database
exports.deleteReports = function(req, res) {
    ReportModel.remove({}).exec(err => {
    if (err) {
      console.log("There was an error deleting records");
    } else {
      res.send([]);
    }
  });
};