const PingCameraModule = require("../lib/ProcessPingIps");
const getStatusOfCamerasModule = require("../lib/ProcessCameraStatus");
const getCameraImageModule = require("../lib/ProcessCameraImage");
const getCamerasModule = require("../lib/ProcessReadCameraFile");
const path = require("path");
const Sockets = require("../index");
const sleep = require('sleep');

exports.index = function(req, res) {
  let cameraListOfErrors = [];
  let ListOfIps = [];

  async function asyncForEach(array, callback) {
    for (let index = 0; index < array.length; index++) {
      await callback(array[index], index, array).catch(e =>
        console.log("Error while cycling ", e)
      );
    }
  }

  const processAllRequests = async () => {
    await asyncForEach(ListOfIps, async (host, index) => {
      try {
        console.log("Camera#: ", index, " has IP Address: ", host.ip);
        let cameraErrors = {
          host: "",
          deviceName: host.deviceName,
          pingStatus: "",
          pingStatusDetails: "",
          cameraWebPageStatus: "",
          cameraWebPageStatusDetails: "",
          picStatus: false,
          picDetails: [],
          headNum: host.headNum,
          userName: host.userName,
          password: host.password,
          modelNumber: host.modelNumber,
          serialNumber: host.serialNumber,
          cameraType: host.type,
          fullCycleTime:0
        };

        // Being cycle
        const cycleStartTime = Date.now();

        cameraErrors.host = host.ip;
        await PingCameraModule(host.ip, cameraErrors);
        await getStatusOfCamerasModule(host.ip, host.type, index, cameraErrors, host.userName, host.password);
        await getCameraImageModule(host.ip, host.type, index, cameraErrors, host.headNum, host.userName, host.password);

        // End cycle
        const cycleEndTime = cameraErrors.fullCycleTime = Date.now() - cycleStartTime;
        cameraListOfErrors.push(cameraErrors); //Push all errors into error Array

        // Push data to database
        await addRecordToDB(index, cycleEndTime);

        // Push data to display
        if(index > 300) {
          setTimeout(delayedProcess, 5000);
        }
        else {
          Sockets.io.emit("Processing", cameraListOfErrors[cameraListOfErrors.length-1]);
        }
        console.log("======================================");
        await terminateProcess(index);
      } catch (error) {
        console.log("Error inside method `processAllRequests` ", error);
      }
    });
  };


  function delayedProcess() {
    Sockets.io.emit("Processing", cameraListOfErrors[cameraListOfErrors.length-1]);
  }

  function terminateProcess(index) {
    if (terminateTest === "true") {
      ListOfIps.splice(index);
      Sockets.io.emit("FromApi", cameraListOfErrors);
      global.terminateTest = "false";
    }
  }

  async function addRecordToDB(index, cycleEndTime) {
    const mongoose = require("mongoose");
    const Camera = mongoose.model("cameras");
    console.log("ip is ", cameraListOfErrors[index].host);
    console.log("serial Number: " + cameraListOfErrors[index].serialNumber);

    let wps;
    let status;
    //for the cameras that function but receive 401 errors
    if(cameraListOfErrors[index].cameraWebPageStatus === 401 &&
       cameraListOfErrors[index].picDetails.length > 0) {
        wps = 200;
        status = true;
       } else  {
        wps = cameraListOfErrors[index].cameraWebPageStatus;
        status = false;
       }
    if(cameraListOfErrors[index].picDetails.length > 0) {
      status = true;
    }

    new Camera({
      ip: cameraListOfErrors[index].host,
      deviceName: cameraListOfErrors[index].deviceName,
      pingStatus: cameraListOfErrors[index].pingStatus,
      pingStatusDetails: cameraListOfErrors[index].pingStatusDetails,
      cameraWebPageStatus: wps,
      cameraWebPageStatusDetails: cameraListOfErrors[index].cameraWebPageStatusDetails,
      headNum: cameraListOfErrors[index].headNum,
      modelNumber: cameraListOfErrors[index].modelNumber,
      serialNumber: cameraListOfErrors[index].serialNumber,
      picStatus: status,
      picDetails: cameraListOfErrors[index].picDetails,
      cameraType: cameraListOfErrors[index].cameraType,
      date: new Date(),
      fullCycleTime: cycleEndTime
    })
      .save()
      .catch(e => {
        console.log("error saving camera to database ", e);
      });
  }

  res.json([]);

  let cameraResult = getCamerasModule(cameraListOfErrors, ListOfIps);
    cameraResult.then( (result) => {
      if( result.hasOwnProperty('code') ) { throw result; }

      else {
        console.log("Camera List Processed.\nProceeding with processing IP list.\n\n");

        result = processAllRequests();
        return result;
      }
    })
    .then(() => {
      console.log("Data Stored In Database... Process Complete.");
      Sockets.io.emit("FromApi", cameraListOfErrors);
    })
    .catch((errors) => {
        console.log(`There were unexpected errors: ${errors.errorDescription}`);
        Sockets.io.emit("FromApi", errors);
    });
};
