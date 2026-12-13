
import cron from "node-cron";

import Monitor from "../models/Monitor";
import MonitorCheck from "../models/MonitorCheck";

import checkMonitor from "./monitorService";

// Prevent overlapping scheduler executions
let isRunning = false;

const startMonitoringScheduler = () => {

  // Execute this function every minute
  cron.schedule("* * * * *", async () => {
    //minute hour dayofmonth month dayofweek

    if (isRunning) {
      return;
    }

    isRunning = true;

    try {
      console.log("Automatic monitoring started...");

      // Get all active monitors
      const monitors = await Monitor.find({
        isActive: true
      });

      for (const monitor of monitors) {
        try {
          // Find the latest check for this monitor
          const lastCheck = await MonitorCheck.findOne({
            monitorId: monitor._id
          }).sort({ checkedAt: -1 });

          // Use the latest check time, or creation time for the first check
          const lastCheckedAt = lastCheck
            ? lastCheck.checkedAt
            : monitor.createdAt;

            //calculates how many milliseconds have passed since the previous check
          const elapsedTime =
            Date.now() - new Date(lastCheckedAt).getTime();

          // Convert the configured interval from minutes to milliseconds
          const intervalInMilliseconds =
            monitor.interval * 60 * 1000;

          // Check whether this monitor is due
          if (elapsedTime >= intervalInMilliseconds) {
            console.log(`Checking monitor: ${monitor.name}`);

            await checkMonitor(monitor._id.toString());
          }

        } catch (error) {
          console.error(
            `Failed to check monitor ${monitor.name}:`,
            error
          );
        }
      }

      console.log("Automatic monitoring completed.");

    } catch (error) {
      console.error("Scheduler error:", error);

    } finally {
      isRunning = false;
    }
  });

  console.log("Monitoring scheduler initialized.");
};

export default startMonitoringScheduler;
