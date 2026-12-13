
import mongoose, { Document, Schema } from "mongoose";

interface IMonitorCheck extends Document {
  monitorId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  status: string;
  statusCode?: number;
  responseTime?: number;
  errorMessage?: string;
  checkedAt: Date;
}

const monitorCheckSchema = new Schema<IMonitorCheck>(
  {
    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["UP", "DOWN"],
      required: true
    },

    statusCode: {
      type: Number
    },

    responseTime: { //Time taken to receive the response, in milliseconds
      type: Number,
       required: true
    },

    errorMessage: {
      type: String
    },

    checkedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

monitorCheckSchema.index({ monitorId: 1, checkedAt: -1 });

const MonitorCheck = mongoose.model<IMonitorCheck>(
  "MonitorCheck",
  monitorCheckSchema
);

export default MonitorCheck;
