import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGO_DB_URI}`);
        console.log(`\n MongoDB connected !! ${connectionInstance.connection.host}`);
    } catch (error) {
        console.log("Mongo DB connection failed", error);
        process.exit(1);
    }
}

export default connectDB;