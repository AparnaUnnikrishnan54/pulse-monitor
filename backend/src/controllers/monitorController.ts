import { Request, Response } from "express";
import Monitor from "../models/Monitor";
import mongoose from "mongoose";
import validateMonitorUrl from "../utils/validateMonitorUrl";
import checkMonitor from "../services/monitorService";
import MonitorCheck from "../models/MonitorCheck";


export const createMonitor = async (req: Request, res: Response) => {

    try {

        const {
            name,
            url,
            method,
            expectedStatusCode,
            interval
        } = req.body;

        // Validate required fields
        if (!name || !url) {
            return res.status(400).json({
                message: "Name and URL are required"
            });
        }

        // Validate URL

        const isValidUrl = await validateMonitorUrl(url);

if (!isValidUrl) {
  return res.status(400).json({
    message: "Invalid or restricted URL"
  });
}

        // Validate HTTP method
        const allowedMethods = ["GET", "POST", "PUT", "PATCH", "DELETE"];

        const selectedMethod = method || "GET";

        if (!allowedMethods.includes(selectedMethod)) {
            return res.status(400).json({
                message: "Invalid HTTP method"
            });
        }

        // Validate status code
        const statusCode = expectedStatusCode ?? 200;

        if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
            return res.status(400).json({
                message: "Invalid expected status code"
            });
        }

        // Validate interval
        const checkInterval = interval ?? 5;

        if (!Number.isInteger(checkInterval) || checkInterval < 1 || checkInterval > 60) {
            return res.status(400).json({
                message: "Interval must be between 1 and 60 minutes"
            });
        }

        // Create monitor
        const monitor = await Monitor.create({
            userId: req.userId,
            name,
            url,
            method: selectedMethod,
            expectedStatusCode: statusCode,
            interval: checkInterval
        });

        return res.status(201).json({
            message: "Monitor created successfully",
            monitor
        });

    } catch (error) {

        console.error("Create monitor error:", error);

        return res.status(500).json({
            message: "Failed to create monitor"
        });

    }
};

export const getAllMonitors = async (req: Request, res: Response) => {

    try {

        const monitors = await Monitor.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Monitors retrieved successfully",
            count: monitors.length,
            monitors
        });

    } catch (error) {

        console.error("Get monitors error:", error);

        return res.status(500).json({
            message: "Failed to retrieve monitors"
        });

    }
};

export const getMonitorById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        const monitor = await Monitor.findOne({
            _id: id,
            userId: req.userId
        });

        if (!monitor) {
            return res.status(404).json({
                message: "Monitor not found"
            });
        }

        return res.status(200).json({
            message: "Monitor retrieved successfully",
            monitor
        });

    } catch (error) {
        console.error("Get monitor error:", error);

        return res.status(500).json({
            message: "Failed to retrieve monitor"
        });
    }
};

export const updateMonitor = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        const { name, url, method, expectedStatusCode, interval } = req.body;

        const monitor = await Monitor.findOne({
            _id: id,
            userId: req.userId
        });

        if (!monitor) {
            return res.status(404).json({
                message: "Monitor not found"
            });
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Monitor name cannot be empty"
                });
            }
            monitor.name = name.trim();
        }

        if (url !== undefined) {
  const isValidUrl = await validateMonitorUrl(url);

  if (!isValidUrl) {
    return res.status(400).json({
      message: "Invalid or restricted URL"
    });
  }

  monitor.url = url.trim();
}

        if (method !== undefined) {
            const allowedMethods = ["GET", "POST", "PUT", "PATCH", "DELETE"];

            if (!allowedMethods.includes(method)) {
                return res.status(400).json({
                    message: "Invalid HTTP method"
                });
            }

            monitor.method = method;
        }

        if (expectedStatusCode !== undefined) {
            if (
                !Number.isInteger(expectedStatusCode) ||
                expectedStatusCode < 100 ||
                expectedStatusCode > 599
            ) {
                return res.status(400).json({
                    message: "Invalid expected status code"
                });
            }

            monitor.expectedStatusCode = expectedStatusCode;
        }

        if (interval !== undefined) {
            if (!Number.isInteger(interval) || interval < 1 || interval > 60) {
                return res.status(400).json({
                    message: "Interval must be between 1 and 60 minutes"
                });
            }

            monitor.interval = interval;
        }

        await monitor.save();

        return res.status(200).json({
            message: "Monitor updated successfully",
            monitor
        });

    } catch (error) {
        console.error("Update monitor error:", error);

        return res.status(500).json({
            message: "Failed to update monitor"
        });
    }
};

export const deleteMonitor = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid monitor ID"
            });
        }

        const monitor = await Monitor.findOneAndDelete({
            _id: id,
            userId: req.userId
        });

        if (!monitor) {
            return res.status(404).json({
                message: "Monitor not found"
            });
        }

        return res.status(200).json({
            message: "Monitor deleted successfully"
        });

    } catch (error) {
        console.error("Delete monitor error:", error);

        return res.status(500).json({
            message: "Failed to delete monitor"
        });
    }
};


export const runMonitorCheck = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    // Verify that this monitor belongs to the logged-in user
    const monitor = await Monitor.findOne({
      _id: id,
      userId: req.userId
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    if (!monitor.isActive) {
      return res.status(400).json({
        message: "Monitor is inactive"
      });
    }

    const result = await checkMonitor(id);

    return res.status(200).json({
      message: "Monitor check completed",
      result
    });

  } catch (error) {
    console.error("Manual monitor check error:", error);

    return res.status(500).json({
      message: "Failed to execute monitor check"
    });
  }
};

export const getMonitorHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    // Validate monitor ID
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    // Check whether the monitor belongs to the logged-in user
    const monitor = await Monitor.findOne({
      _id: id,
      userId: req.userId
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    // Retrieve the latest 50 monitoring records
    const history = await MonitorCheck.find({
      monitorId: id,
      userId: req.userId
    })
      .sort({ checkedAt: -1 })
      .limit(50);

    return res.status(200).json({
      message: "Monitor history retrieved successfully",
      count: history.length,
      history
    });

  } catch (error) {
    console.error("Get monitor history error:", error);

    return res.status(500).json({
      message: "Failed to retrieve monitor history"
    });
  }
};


//Uptime tells us how reliably an API is working.
//uptime=(successful checks/totalcheck)* 100
export const getMonitorUptime = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    // Validate monitor ID
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    // Verify monitor ownership
    const monitor = await Monitor.findOne({
      _id: id,
      userId: req.userId
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    // Calculate the last 24 hours
    const since = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const filter = {
      monitorId: monitor._id,
      userId: req.userId,
      checkedAt: { $gte: since }
    };

    // Count all checks
    const totalChecks = await MonitorCheck.countDocuments(filter);

    // Count successful checks
    const successfulChecks = await MonitorCheck.countDocuments({
      ...filter,
      status: "UP"
    });

    const failedChecks = totalChecks - successfulChecks;

    // Calculate uptime percentage
    const uptimePercentage =
      totalChecks === 0
        ? null
        : Number(
            ((successfulChecks / totalChecks) * 100).toFixed(2)
          );

    return res.status(200).json({
      message: "Uptime statistics retrieved successfully",
      period: "Last 24 hours",
      totalChecks,
      successfulChecks,
      failedChecks,
      uptimePercentage
    });

  } catch (error) {
    console.error("Get monitor uptime error:", error);

    return res.status(500).json({
      message: "Failed to calculate monitor uptime"
    });
  }
};


export const pauseMonitor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      {
        isActive: false
      },
      {
        new: true
      }
    );

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    return res.status(200).json({
      message: "Monitor paused successfully",
      monitor
    });

  } catch (error) {
    console.error("Pause monitor error:", error);

    return res.status(500).json({
      message: "Failed to pause monitor"
    });
  }
};

export const resumeMonitor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      {
        isActive: true
      },
      {
        new: true
      }
    );

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    return res.status(200).json({
      message: "Monitor resumed successfully",
      monitor
    });

  } catch (error) {
    console.error("Resume monitor error:", error);

    return res.status(500).json({
      message: "Failed to resume monitor"
    });
  }
};



export const getMonitorResponseStats = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    // Validate monitor ID
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    // Verify monitor ownership
    const monitor = await Monitor.findOne({
      _id: id,
      userId: req.userId
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    // Get successful checks from the last 24 hours
    const since = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const checks = await MonitorCheck.find({
      monitorId: monitor._id,
      userId: req.userId,
      status: "UP",
      checkedAt: { $gte: since }
    }).select("responseTime");

    // Extract response times
    const responseTimes: number[] = checks.map(
  (check) => Number(check.responseTime)
);
    const totalChecks = responseTimes.length;

    if (totalChecks === 0) {
      return res.status(200).json({
        message: "No response time data available",
        period: "Last 24 hours",
        totalChecks: 0,
        averageResponseTime: null,
        fastestResponseTime: null,
        slowestResponseTime: null
      });
    }

    // Calculate average response time
    const totalResponseTime = responseTimes.reduce<number>(
  (sum: number, time: number) => sum + time,
  0
);

    const averageResponseTime = Number(
      (totalResponseTime / totalChecks).toFixed(2)
    );

    const fastestResponseTime = Math.min(...responseTimes);

    const slowestResponseTime = Math.max(...responseTimes);

    return res.status(200).json({
      message: "Response statistics retrieved successfully",
      period: "Last 24 hours",
      totalChecks,
      averageResponseTime,
      fastestResponseTime,
      slowestResponseTime
    });

  } catch (error) {
    console.error("Response statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve response statistics"
    });
  }
};
