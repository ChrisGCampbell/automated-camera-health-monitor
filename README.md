# Automated Camera Health Monitor

Automated Camera Health Monitor checks the cameras across a facility and flags the ones that need attention. A camera can answer a network ping even when it has stopped delivering images, so the monitor also checks the camera’s web interface and tries to retrieve a snapshot.

## From a camera check to a service ticket

1. **Run the checks.** An operator can start a check from the dashboard or schedule one. The monitor works through the configured camera inventory and records when each camera was checked.
2. **Identify the fault.** For each camera, the dashboard shows whether it responded to a ping, what status its web interface returned, and whether it supplied an image. For example, a successful ping followed by a failed snapshot tells a technician that the camera was reachable when the image check failed.
3. **Document the cameras that need service.** An operator can generate a printable PDF of the diagnostic results. The report includes camera identifiers, such as the IP address and available serial and model numbers, alongside the check results and an error indicator.
4. **Create a service ticket.** In the facility workflow, a failed check triggers a service ticket. The technician needs three details: **where the camera is located, when it was last checked, and what error it returned**. The camera identifier links the diagnostic report to its location in the facility inventory. This repository supplies the monitoring and reporting components. Automatic ticket submission requires an integration with the facility’s service desk.

## Technology stack

The original application was built with Python, JavaScript, MongoDB, Node.js, React.js, and Express. In this public repository, the React.js dashboard displays camera status and reports. The JavaScript backend runs on Node.js, serves the API through Express, and uses Mongoose to store check results in MongoDB.

## Running locally

Install the server and client dependencies and run `npm run dev` from the project root. Configure the server database with `MONGODB_URI`. Set `VMS_INVENTORY_FILE` to a local JSON inventory outside the repository. With no inventory configured, the dashboard has no devices to check.

The development proxy defaults to http://localhost:5001. Set `VMS_API_ORIGIN` to override the proxy target and `REACT_APP_SOCKET_ORIGIN` to override the browser socket endpoint. Keep credentials and real device inventories outside source control.
