import sessionModel from "../models/session.model.js";
import { User } from "../models/user.model.js";
import otpModel from "../models/otp.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendEmail } from "../service/email.service.js";
import { genrateOtp, getOtpHtml } from "../utils/utils.js";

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

        const otp = genrateOtp();
        const html = getOtpHtml(otp);

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
        await otpModel.create({
            email,
            user: user._id,
            otpHash
        })

        await sendEmail(email, "OTP Verification", `Your otp is ${otp}`, html);


        res.status(201).json({
            message: "User registered",
            user: {
                id: user._id,
                email: user.email,
                username: user.username,
                verified: user.verified
            }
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

        if (!user.verified) return res.status(401).json({ message: "Email not verified" })

        // comapre password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });

        const refreshToken = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

        const session = await sessionModel.create({
            user: user._id,
            refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })

        const accessToken = jwt.sign({
            id: user._id,
            sessionId: session._id,
        }, process.env.JWT_SECRET, {
            expiresIn: "15min"
        });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(200).json({
            message: "User loggedin",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            },
            accessToken
        })
    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(400).json({ message: "Refresh token not found!" });
        }

        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

        const session = await sessionModel.findOne({
            refreshTokenHash,
            revoked: false
        });

        if (!session) {
            return res.status(400).json({ message: "Invalid refresh token" });
        }

        session.revoked = true;
        await session.save();

        res.clearCookie("refreshToken");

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

        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

        const session = await sessionModel.findOne({
            refreshTokenHash,
            revoked: false
        });

        if (!session) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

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

        const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

        session.refreshTokenHash = newRefreshTokenHash;
        await session.save();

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

const logoutAll = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json("Refresh token not found!");
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        await sessionModel.updateMany({
            user: decoded.id,
            revoked: false,
        }, {
            revoked: true
        });

        res.clearCookie("refreshToken")

        res.status(200).json({ message: "Logout from all devices succssfully!" })

    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

const verifyEmail = async (req, res) => {
    try {
        const { otp, email } = req.body;

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

        const otpDoc = await otpModel.findOne({
            email,
            otpHash
        });


        if (!otpDoc) {
            return res.status(400).json({
                message: "Invalid otp!"
            })
        }

        const user = await User.findByIdAndUpdate(otpDoc.user, {
            verified: true
        })

        await otpModel.deleteMany({
            user: otpDoc.user
        });

        return res.status(200).json({
            message: "Email verified successfully",
            user: {
                username: user.username,
                email: user.email,
                verified: user.verified
            }
        })

    } catch (error) {
        res.status(500).json({ message: "Internal server error!" })
    }
}

export { registerUser, loginUser, logoutUser, getMe, refreshToken, logoutAll, verifyEmail };