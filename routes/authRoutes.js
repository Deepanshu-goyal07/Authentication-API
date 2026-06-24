const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");

// Import the auth middleware
const auth = require("../middleware/auth");
const router = express.Router();
const SECRET_KEY = "mysecretkey";
const FILE = "./user.json";

// Helper function to read users from user.json 
function getUsers() {
    try {
        // If file doesn't exist, create it with an empty array
        if (!fs.existsSync(FILE)) {
            fs.writeFileSync(FILE, "[]");
            return [];
        }

        const data = fs.readFileSync(FILE, "utf-8");

        // If file is empty, return an empty array
        if (!data.trim()) {
            return [];
        }

        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading users file:", error);
        return [];
    }
}

// Helper function to save users to user.json safely
function saveUsers(users) {
    try {
        fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
    } catch (error) {
        console.error("Error writing users file:", error);
    }
}

// 1. REGISTER ROUTE

router.post("/register", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }
    const users = getUsers();
    const userExists = users.find(u => u.email === email);

    if (userExists) {
        return res.status(400).json({ message: "User Already Exists" });
    }

    // Hash the password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
        id: Date.now(),
        email: email,
        password: hashedPassword
    };

    users.push(newUser);
    saveUsers(users);

    res.status(201).json({ message: "Registration Successful" });
});

// 2. LOGIN ROUTE
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }
    const users = getUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
        return res.status(404).json({ message: "User Not Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(401).json({ message: "Wrong Password" });
    }
    const token = jwt.sign(
        { id: user.id, email: user.email },
        SECRET_KEY,
        { expiresIn: "1h" }
    );

    res.status(200).json({
        message: "Login Success",
        token: token
    });
});

// 3. PROTECTED PROFILE ROUTE
router.get("/profile", auth, (req, res) => {
    res.status(200).json({
        message: "Protected Route Accessed",
        user: req.user // Decoded user info added by auth middleware
    });
});

// 4. LOGOUT ROUTE
router.post("/logout", (req, res) => {
    res.status(200).json({
        message: "Logout Success. Please delete the token on the client side."
    });
});

module.exports = router;