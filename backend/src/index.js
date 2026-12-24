import dotenv from "dotenv";
import connectDB from "./config/database.js";
import app from "./app.js";

dotenv.config({
    path: "./.env"
})

if(!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in env.")
}

const startServer = async () => {
    try {
        await connectDB();

        app.on("error", (error) => {
            console.log("Error", error)
            throw error;
        });

        app.listen(process.env.PORT || "8000", () => {
            console.log("Sever is listening on port: ", process.env.PORT);
        })

    } catch (error) {
        console.log("connection failed", error)
    }
}

startServer();