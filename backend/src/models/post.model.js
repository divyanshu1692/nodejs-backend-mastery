import mongoose, { Schema } from "mongoose";

const postSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
        }
    },
    {
        timestamps: true
    }
);

export const Post = mongoose.model("Post", postSchema);