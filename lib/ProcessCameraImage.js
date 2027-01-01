/**
 * ProcessCameraImage
 * setup urls for specific camera types (Avgilion or Pelco)
 * Uses an async Foreach looop to loop through multiple camera heads
 * @returns {Promise<void>}
 */

async function asyncForEach(array, callback) {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index, array)
  }
}

async function getImages(currentIP, cameraType, index, cameraErrors, numOfHeads, Username, Password ) {
  let urlImages = [];

  switch(cameraType)
  {
    case "A":
      for (let i = 0; i < numOfHeads; i++) { urlImages.push(`http://${currentIP}/media/cam${i}/still.jpg?res=max`) }
      break;

    case "P": case "PA":
    urlImages.push("http://" + currentIP + "/jpeg");
    break;

    default:
      cameraErrors.picStatus = false;
      cameraErrors.picDetails.push('Unable to fetch picture');
      return;
  }

  // Filter urlImages based on number of camera heads
  const urls = urlImages.filter(function(url, index) {
    return index < numOfHeads;
  });

  await tryUserPass(Username, Password, cameraErrors, currentIP, urls);

  async function tryUserPass(Username, Password, cameraErrors, currentIP, urls) {
    console.log("Fetching image. Username: ", Username, " for IP: ", currentIP);

    await asyncForEach(urls, async (url) => {
      return new Promise( (resolve, reject) => {
        const request = require('request');
        let base64Str = null;

        const options = {
          uri: url, method: "GET", timeout: 15000, gzip: true, encoding: "binary", auth: { user: Username, pass: Password, sendImmediately: false }
        };

        request(options,
          function(error, response, body) {
              if (error || response.status === 404) {
                console.log(console.log("Capturing image unsucessful."));
                cameraErrors.picStatus = false;
                cameraErrors.picDetails.push('Unable to fetch picture');
                resolve()
              }
              else {
                try {
                  let mimeType = response.headers["content-type"];
                  let b64encoded = Buffer.from(body, "binary").toString("base64");
                  let image = "data:" + mimeType + ";base64," + b64encoded;
                  let data = { mimeType: mimeType, image: image };
                  base64Str = data.image;

                  if ( data.mimeType === "text/html; charset=utf-8" || data.mimeType === "text/html" )
                    resolve();

                  if (data.mimeType === "image/jpeg")
                  {
                    console.log(base64Str);
                    console.log("Image Captured")
                    cameraErrors.picDetails.push(base64Str);
                    cameraErrors.picStatus = true;
                    resolve();
                  }
                  resolve();
                }catch(err) {
                  console.log(console.log("Capturing image unsucessful."));
                  cameraErrors.picStatus = false;
                  cameraErrors.picDetails.push('Unable to fetch picture');
                  resolve();
                }
              }
          }
        );
      }).catch(error => {
        console.log(console.log("Capturing image unsucessful."));
        cameraErrors.picStatus = false;
        cameraErrors.picDetails.push('Unable to fetch picture');
      });
    })
  }
}

module.exports = getImages;