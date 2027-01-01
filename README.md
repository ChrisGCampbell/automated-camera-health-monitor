# Automated Camera Health Monitor

A camera maintenance dashboard that schedules health checks and produces printable fault reports. Maintenance teams can use the last check, camera location, and reported error to follow up on a service ticket.

Install the server and client dependencies and run `npm run dev` from the project root. Configure the server database with `MONGODB_URI`. Set `VMS_INVENTORY_FILE` to a local JSON inventory outside the repository. With no inventory configured, the dashboard has no devices to check.

The development proxy defaults to http://localhost:5001. Set `VMS_API_ORIGIN` to override the proxy target and `REACT_APP_SOCKET_ORIGIN` to override the browser socket endpoint. Keep credentials and real device inventories outside source control.
