// Our monitoring service will:
// 1. Retrieve the monitor configuration.
// 2. Resolve its hostname and validate the IP addresses.
// 3. Send an HTTP request to the validated address.
// 4. Measure the response time.
// 5. Compare the received status code with the expected status code.
// 6. Save the result in MonitorCheck.
// 7. Update currentStatus in the Monitor document.


import axios from "axios"; //Sends HTTP requests to the registered API
import dns from "node:dns/promises";//Converts domain names into IP addresses
import http from "node:http";//Creates an HTTP connection agent
import https from "node:https";//Creates an HTTPS connection agent
import ipaddr from "ipaddr.js";//Checks whether an IP address is publicly routable

import Monitor from "../models/Monitor";//Monitor stores the configuration of an API.
import MonitorCheck from "../models/MonitorCheck";//MonitorCheck stores the result every time we check that API.

import User from "../models/User";
import sendEmail from "../utils/sendEmail";

//Our backend should visit a URL, check whether it responds correctly, 
// measure the response time, and save the result.
const checkMonitor = async (monitorId: string) => {
  const monitor = await Monitor.findById(monitorId);

  if (!monitor || !monitor.isActive) {
    throw new Error("Monitor not found or inactive");
  }
const previousStatus = monitor.currentStatus;
  const startTime = Date.now(); //current time in milliseconds

  let status: "UP" | "DOWN" = "DOWN";//initialize status as DOWN
  let statusCode: number | undefined;
  let responseTime: number | undefined;
  let errorMessage: string | undefined;

  try {
    const parsedUrl = new URL(monitor.url);
//new URL() parses a URL into separate components for eg, https://www.google.com/search => 
// parsedUrl.protocol  "https:"
// parsedUrl.hostname  "www.google.com"
// parsedUrl.pathname  "/search"
    const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, "");//removes square brackets around IPv6 hostnames

    // Resolve all IP addresses for the hostname (dns resolution)
    const addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true
    });

    if (addresses.length === 0) {
      throw new Error("Hostname could not be resolved");
    }

    // Reject the hostname if ANY resolved address is not public
    //We don't want our monitoring service to accidentally access private internal servers
    //If even one address is restricted, we reject the request.
    for (const address of addresses) {
      const parsedIp = ipaddr.process(address.address);

      if (parsedIp.range() !== "unicast") {
        throw new Error("Restricted IP address detected");
      }
    }

    // Pin the connection to the validated IP addresses.
    // This prevents a second DNS lookup from returning a different IP.
    const pinnedLookup = ((
      _hostname: string,
      options: any,
      callback: any //callback passes the selected IP address back to Node.js.
    ) => {
      if (options?.all) {
        callback(null, addresses);
      } else {
        callback(
          null,
          addresses[0].address,
          addresses[0].family
        );
      }
    }) as any;

    const httpAgent = new http.Agent({
      lookup: pinnedLookup
    });

    const httpsAgent = new https.Agent({
      lookup: pinnedLookup
    });

    const response = await axios.request({
      url: monitor.url,
      method: monitor.method,
      timeout: 10000,
      maxRedirects: 0,
      proxy: false,
      httpAgent,
      httpsAgent,
      validateStatus: () => true
    });

    statusCode = response.status;
    responseTime = Date.now() - startTime;

    status =
      statusCode === monitor.expectedStatusCode
        ? "UP"
        : "DOWN";

    if (status === "DOWN") {
      errorMessage = `Expected ${monitor.expectedStatusCode}, received ${statusCode}`;
    }

    httpAgent.destroy();
    httpsAgent.destroy();

  } catch (error) {
    responseTime = Date.now() - startTime;

    errorMessage =
      axios.isAxiosError(error)
        ? error.message
        : error instanceof Error
          ? error.message
          : "Unknown monitoring error";
  }

  // Save the monitoring result
  await MonitorCheck.create({
    monitorId: monitor._id,
    userId: monitor.userId,
    status,
    statusCode,
    responseTime,
    errorMessage,
    checkedAt: new Date()
  });

  // Update the monitor's current status
  await Monitor.findByIdAndUpdate(monitor._id, {
    currentStatus: status
  });
  
  // Send email when monitor changes from UP to DOWN
if (previousStatus === "UP" && status === "DOWN") {
  try {
    // Find the monitor owner's email
    const user = await User.findById(monitor.userId)
      .select("name email");

    if (user?.email) {
      await sendEmail(
        user.email,
        `Alert: ${monitor.name} is DOWN`,
        `Hello ${user.name},

Your monitored API is currently DOWN.

Monitor Name: ${monitor.name}
API URL: ${monitor.url}
Expected Status Code: ${monitor.expectedStatusCode}
Received Status Code: ${statusCode ?? "Unavailable"}

Error: ${errorMessage ?? "Unknown error"}

Please check your API.

PulseMonitor - API Monitoring Platform`
      );
    }
  } catch (error) {
    console.error("Failed to process email alert:", error);
  }
}

  return {
    status,
    statusCode,
    responseTime,
    errorMessage
  };
};

export default checkMonitor;
