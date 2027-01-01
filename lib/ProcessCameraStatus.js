async function getStatusCodesOfCameras(ip, cameraType, index, cameraErrors, userName, passWord) {
  const request = require("request");
  let username = userName;
  let password = passWord;


  try {
    return (results = await new Promise((resolve, reject) => {
      request.get(
        "http://" + ip,
        {
          auth: {
            user: username,
            pass: password,
            sendImmediately: false
          },
          timeout:15000
        },
        function(error, response, body) {
          console.log("Checking Status of Webpage for camera# ", index, " IP: ", ip);

          if (error) {
            cameraErrors.cameraWebPageStatus = "Unknown";
            cameraErrors.cameraWebPageStatusDetails = error.code;
          } else {
            console.log(`Retrieving Status Code: ${response.statusCode}`);
            cameraErrors.cameraWebPageStatus = response.statusCode;
            cameraErrors.cameraWebPageStatusDetails =
              response && response.statusCode;
          }
          resolve();
          reject();
        }
      );
    }).then((result) => {
    }).catch(err => {
      console.log("Getting Status Unsuccessful")
    }));
  } catch (err) {
    console.log("There was an error inside method `getStatusCodesOfCameras`");
    if (err) {
      cameraErrors.cameraWebPageStatus = "Unable to process status code";
      cameraErrors.cameraWebPageStatusDetails = "Error in getting Details..";
    } else {
      cameraErrors.WebPageStatus = response && response.statusCode;
      cameraErrors.WebPageStatusDetails = response && response.statusCode;
    }
  }
}

module.exports = getStatusCodesOfCameras;
