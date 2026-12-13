import mongoose from "mongoose";
import dns from 'node:dns'
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async (): Promise<void> => {

    try {

        const connection = await mongoose.connect(
            process.env.MONGO_URI as string
        );

        console.log(`MongoDB Connected: ${connection.connection.host}`);

    } catch (error) {

        console.log("MongoDB connection failed:", error);

        process.exit(1);
    }
};

export default connectDB;