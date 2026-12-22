import { Router } from "express";
import { createPost, getAllPosts } from "../controllers/post.controller.js";

const router = Router();

router.route("/create-post").post(createPost);
router.route("/post-list").get(getAllPosts);

export default router;