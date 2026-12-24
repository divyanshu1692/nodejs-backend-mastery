import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All field's are rquired!" })
        }

        let isAlreadyExists = await User.findOne({
            $or: [
                { username },
                { email }
            ]
        });

        if (isAlreadyExists) {
            return res.status(409).json({ message: "User already exists!" })
        }

        const user = await User.create({
            username,
            email: email.toLowerCase(),
            password
        });

        const accessToken = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET, {
            expiresIn: "15min"
        });

        const refreshToken = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(201).json({
            message: "User registered",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            },
            accessToken
        });

    } catch (error) {
        res.status(500).json({ message: "Internal server error!", error: error.message })
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // checking if user exists
        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) return res.status(400).json({ message: "User not found!" });

        // comapre password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });

        res.status(200).json({
            message: "User loggedin",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            }
        })
    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

const logoutUser = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({
            email: email.toLowerCase()
        })
        if (!user) return res.status(400).json({ message: "User not found!" });

        res.status(200).json({ message: "User logged out!" })
    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

const getMe = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Token not found!" })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        res.status(200).json({
            message: "User fetched successfully",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            }
        })
    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

const refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json("Refresh token not found!");
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        const accessToken = jwt.sign({
            id: decoded.id
        }, process.env.JWT_SECRET, {
            expiresIn: "15m"
        });

        const newRefreshToken = jwt.sign({
            id: decoded.id
        }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(200).json({ message: "Access token refreshed successfully", accessToken });

    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

export { registerUser, loginUser, logoutUser, getMe, refreshToken };