import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Ensure we have a JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-123';

const normalizeMobile = (mobile) => {
    // Remove spaces, dashes, parentheses, and plus signs
    const cleanMobile = mobile.replace(/[\s\-+()]/g, '');

    // Remove +91 country code if present
    const normalizedMobile = cleanMobile.replace(/^91/, '');

    // Keep only last 10 digits for Indian mobile numbers
    return normalizedMobile.slice(-10);
};

const registerUser = async (req, res) => {
    try {
        const { username, displayName, mobile, password } = req.body;

        // Validate required fields
        if (!username || !displayName || !mobile || !password) {
            return res.status(400).json({
                success: false,
                message: "Username, display name, mobile, and password are required",
            });
        }

        // Normalize mobile number
        const normalizedMobile = normalizeMobile(mobile);

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ username: username.toLowerCase() }, { mobile: normalizedMobile }],
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists",
                conflict:
                    existingUser.username === username.toLowerCase() ? "username" : "mobile",
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create new user
        const newUser = new User({
            username: username.toLowerCase(),
            displayName,
            mobile: normalizedMobile,
            passwordHash,
            avatarUrl: req.body.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`
        });

        await newUser.save();

        // Omit sensitive data from response
        const userResponse = newUser.toObject();
        delete userResponse.__v;
        delete userResponse.passwordHash;

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: userResponse,
        });
    } catch (err) {
        console.error("Registration error:", err);

        // Handle Mongoose validation errors
        if (err.name === "ValidationError") {
            const errors = Object.values(err.errors).map((el) => el.message);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors,
            });
        }

        // Handle duplicate key error
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            return res.status(409).json({
                success: false,
                message: `${field} already exists`,
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error during registration",
            error: err.message,
        });
    }
};

const loginUser = async (req, res) => {
    const { username, mobile, password } = req.body;

    // Debug logging
    console.log('Login request received:', { username, mobile, password: password ? '***' : 'missing' });

    // Validate input exists
    if ((!username && !mobile) || !password) {
        console.log('Validation failed: Missing required fields');
        return res.status(400).json({
            success: false,
            message: "Username or mobile and password are required",
        });
    }

    // If mobile is provided, validate Indian mobile format
    if (mobile) {
        console.log('Validating mobile number:', mobile);

        // Remove any spaces, dashes, or country codes
        const cleanMobile = mobile.replace(/[\s\-+()]/g, '');

        // Indian mobile number validation
        // Supports: 10 digits starting with 6-9, or with +91 country code
        const indianMobileRegex = /^(\+91)?[6-9]\d{9}$/;

        if (!indianMobileRegex.test(cleanMobile)) {
            console.log('Indian mobile validation failed for:', mobile);
            return res.status(400).json({
                success: false,
                message: "Please enter a valid Indian mobile number (10 digits starting with 6-9)",
            });
        }

        // Normalize to 10 digits (remove +91 if present)
        const normalizedMobile = cleanMobile.replace(/^\+91/, '');
        console.log('Normalized mobile number:', normalizedMobile);
    }

    try {
        // Find user by username or mobile
        let user;
        if (mobile) {
            // Use normalized mobile number for lookup
            const cleanMobile = mobile.replace(/[\s\-+()]/g, '');
            const normalizedMobile = cleanMobile.replace(/^\+91/, '');
            user = await User.findOne({ mobile: normalizedMobile });
            console.log('Looking up user with mobile:', normalizedMobile);
        } else if (username) {
            user = await User.findOne({ username: username.toLowerCase() });
            console.log('Looking up user with username:', username.toLowerCase());
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found. Please register first.",
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid password",
            });
        }

        // Generate JWT token with longer expiration (30 days)
        const tokenPayload = {
            userId: user._id,
            username: user.username,
            mobile: user.mobile,
        };

        const token = jwt.sign(tokenPayload, JWT_SECRET, {
            expiresIn: '30d' // 30 days expiration
        });

        // Prepare user data for response (excluding sensitive data)
        const userData = {
            _id: user._id,
            username: user.username,
            displayName: user.displayName,
            mobile: user.mobile,
            showMobile: user.showMobile,
            friends: user.friends,
            individualPoints: user.individualPoints,
            teamPoints: user.teamPoints,
            stats: user.stats,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };

        res.status(200).json({
            success: true,
            message: "Login successful",
            user: userData,
            token: token
        });
        console.log('Login successful for user:', userData.username || userData.mobile);
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: err.message
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select("-__v -passwordHash");
        res.status(200).json({
            success: true,
            count: users.length,
            users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

const getCurrentUser = async (req, res) => {
    try {
        // The user object is already attached by auth middleware
        const user = req.user;

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Remove sensitive data from response
        const userResponse = user.toObject ? user.toObject() : user;
        delete userResponse.passwordHash;
        delete userResponse.__v;

        res.status(200).json({
            success: true,
            user: userResponse,
        });
    } catch (error) {
        console.error("Error in getCurrentUser:", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: process.env.NODE_ENV === "development" ? error.message : undefined
        });
    }
};

const updateUser = async (req, res) => {
    const { username, displayName, mobile, showMobile, avatarUrl, password } = req.body;
    const userId = req.user._id;

    try {
        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Check for existing username or mobile conflicts
        if (username) {
            const usernameExists = await User.findOne({
                username: username.toLowerCase(),
                _id: { $ne: userId },
            });

            if (usernameExists) {
                return res.status(409).json({
                    success: false,
                    message: "Username is already in use by another user",
                });
            }
        }

        if (mobile) {
            const normalizedMobile = normalizeMobile(mobile);
            const mobileExists = await User.findOne({
                mobile: normalizedMobile,
                _id: { $ne: userId },
            });

            if (mobileExists) {
                return res.status(409).json({
                    success: false,
                    message: "Mobile number is already in use by another user",
                });
            }
        }

        // Update user information
        if (username) user.username = username.toLowerCase();
        if (displayName) user.displayName = displayName;
        if (mobile) user.mobile = normalizeMobile(mobile);
        if (showMobile !== undefined) user.showMobile = showMobile;
        if (avatarUrl) user.avatarUrl = avatarUrl;

        // Update password if provided
        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.passwordHash = await bcrypt.hash(password, salt);
        }

        await user.save();

        // Remove sensitive data from response
        const userResponse = user.toObject();
        delete userResponse.passwordHash;
        delete userResponse.__v;

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            user: userResponse,
        });
    } catch (error) {
        console.error("Error updating user:", error);

        // Handle duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(409).json({
                success: false,
                message: `${field} is already in use by another user`,
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error during update",
            error: error.message,
        });
    }
};

const deleteUser = async (req, res) => {
    const userId = req.user._id;

    try {
        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Delete user
        await User.findByIdAndDelete(userId);

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({
            success: false,
            message: "Server error during deletion",
            error: error.message,
        });
    }
};



export {
    registerUser,
    loginUser,
    getAllUsers,
    getCurrentUser,
    updateUser,
    deleteUser,
};
