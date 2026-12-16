import { User } from "../models/user.model.js";

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All field's are rquired!" })
        }

        let existingEmail = await User.findOne({ email: email.toLowerCase() });
        if (existingEmail) {
            return res.status(400).json({ message: "User already exists!" })
        }

        const user = await User.create({
            username,
            email: email.toLowerCase(),
            password
        });

        res.status(201).json({
            message: "User registered",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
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

        // comapre password
        const isMatch = await user.comparePassword(password);
        console.log(isMatch)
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

export { registerUser, loginUser, logoutUser };