/**
 * @ProcessReadCameraFile Description: extracts camera data and prepares for processing
 * @packages: fs, path, sockett
 */

const fs = require("fs");
const path = require('path');
const cameraFile = process.env.VMS_INVENTORY_FILE || path.join(__dirname, "../inventory.example.json");
const Sockets = require("../index");

const getCameras = (cameraListOfErrors, ListOfIps) => {

    return new Promise( (resolve, reject) => {

        fs.readFile(cameraFile, (err, data) => {
            if (err) {
                let errors = {
                    code:100,
                    origin: cameraFile,
                    errorDescription: "Error connecting or opening camera file.",
                    userDescription: "Results Not Available"
                };
                resolve(errors);
            }

            if(data) {
                cameraList = JSON.parse(data);
                cameraList.forEach(camera => {
                    cameras = {
                        ip,
                        deviceName,
                        type,
                        headNum,
                        userName,
                        password,
                        modelNumber,
                        serialNumber
                    } = camera;
                    ListOfIps.push(cameras);
                });
            }

            if(ListOfIps.length < 1) {
                resolve(({
                    code:101,
                    origin: cameraFile,
                    errorDescription: "File is empty or no ips to process",
                    userDescription:"No IPs"
                }));
            }
            Sockets.io.emit("NumberOfIps", ListOfIps.length);
            resolve(ListOfIps);
        });
    })
    .catch((err) => {
        console.log("Error caught in module ProcessReadCameraFile ", err);
        reject();
        Sockets.io.emit("NumberOfIps", ListOfIps.length);
    });
};

module.exports = getCameras;