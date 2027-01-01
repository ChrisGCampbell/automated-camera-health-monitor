const proxy = require("http-proxy-middleware");

module.exports = function(app) {
  app.use(
    proxy(["/api", "/socket.io"], {
      target: process.env.VMS_API_ORIGIN || "http://localhost:5001",
      headers: { Connection: "keep-alive" }
    })
  );
};
