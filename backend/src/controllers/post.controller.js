import { Post } from "../models/post.model.js";

// create post
const createPost = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title || !description) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        const post = await Post.create({ title, description });

        res.status(201).json({
            message: "Post Created",
            post: {
                id: post._id,
                title: post.title,
                description: post.description
            }
        })
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error!", error: error.message });
    }
}

const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find();
        res.status(200).json({ message: "All Posts fetched successfully!", data: posts })
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error!", error: error.message });
    }
}

const updatePosts = async (req, res) => {
    try {
        if (Object.keys(req.body).length === 0) {
            return res.status(500).json({ message: "No data provided for update" });
        }

        const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });

        if (!post) {
            return res.status(404).json({ message: "Post not found! " });
        }

        return res.status(200).json({ message: "Post Updated successfully!", data: post });

    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error!", error: error.message });
    }
}

const deletePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post not found! ", data: post });
        }

        return res.status(200).json({ message: "Post deleted successfully!" });

    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error!", error: error.message });
    }
}

export { createPost, getAllPosts, updatePosts, deletePost };