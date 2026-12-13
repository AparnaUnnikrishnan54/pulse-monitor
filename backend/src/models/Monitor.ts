import mongoose, { Document, Schema } from "mongoose";

interface IMonitor extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  url: string;
  method: string;
  expectedStatusCode: number;
  interval: number;
  isActive: boolean;
  currentStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

const monitorSchema = new Schema<IMonitor>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        url: {
            type: String,
            required: true,
            trim: true
        },

        method: {
            type: String,
            enum: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            default: "GET"
        },

        expectedStatusCode: {
            type: Number,
            default: 200
        },

        interval: {
            type: Number,
            default: 5
        },

        isActive: {
            type: Boolean,
            default: true
        },

        currentStatus: {
            type: String,
            enum: ["UP", "DOWN", "UNKNOWN"],
            default: "UNKNOWN"
        }
    },
    {
        timestamps: true
    }
);

const Monitor = mongoose.model<IMonitor>("Monitor", monitorSchema);

export default Monitor;