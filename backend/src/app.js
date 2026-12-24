import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";

const app = express(); // create an express app

app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser())

import userRouter from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/posts", postRoute);

export default app;