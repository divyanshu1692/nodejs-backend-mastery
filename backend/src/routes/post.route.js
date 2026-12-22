import { Router } from "express";
import { createPost, deletePost, getAllPosts, updatePosts } from "../controllers/post.controller.js";

const router = Router();

router.route("/create-post").post(createPost);
router.route("/post-list").get(getAllPosts);
router.route("/update/:id").patch(updatePosts);
router.route("/delete/:id").delete(deletePost);

export default router;