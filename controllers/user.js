const User = require('../models/user');
const{v4:uuidv4}=require('uuid');
const {setUser}=require('../service/auth');

async function handleUserSignUp(req, res) {
    try {
        const { username, email, password } = req.body;
        await User.create({
            username,
            email,
            password,
        });
        return res.redirect("/"); // Redirect to homepage after signup
    } catch (err) {
        console.error("Signup error:", err);
        return res.status(500).send("Signup failed");
    }
}

async function handleUserLogin(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password });
        if (!user) {
            return res.render("login", {
                error: "Invalid email or password",
            });
        }
        const sessionId=uuid(v4);
        setUser(sessionId,user);
        res.cookie('uid',sessionId);


        return res.redirect("/");
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).send("Login failed");
    }
}

module.exports = { handleUserSignUp, handleUserLogin };
