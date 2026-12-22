import express from "express";

const app = express(); // create an express app

app.use(express.json());

import userRouter from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/posts", postRoute);

export default app;