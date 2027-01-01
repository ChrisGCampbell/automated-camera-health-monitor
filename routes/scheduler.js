const express = require('express');
const router = express.Router();
const Scheduler = require("../controllers/SchedulerController");

router.put("/api/scheduler/updateSchedulerStatus/",Scheduler.updateSchedulerStatus);
router.post("/api/scheduler/createScheduler/",Scheduler.createScheduler);
router.get("/api/scheduler/currentStatus", Scheduler.currentStatus);
router.get("/api/scheduler/start-timer", Scheduler.startTimer);
router.get("/api/scheduler/timer-status", Scheduler.getTimerStatus);
router.put("/api/scheduler/reset-timer", Scheduler.resetTimer);
router.put("/api/scheduler/updateTime", Scheduler.updateTime);
router.put("/api/scheduler/reset-timer-state", Scheduler.resetTimerState);
router.put("/api/scheduler/force-timer-start", Scheduler.forceTimerStart);
router.put("/api/scheduler/timerOff", Scheduler.timerOff);
router.put("/api/scheduler/timerOn", Scheduler.timerOn);
module.exports = router;