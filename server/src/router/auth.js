const express = require("express");
const { User } = require("../model/auth");
const bcrypt = require('bcrypt');
const { validateLogin, validateSignup } = require("../lib/utils");

const authRouter = express.Router();

authRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        validateLogin(req)
        const user = await User.findOne({ email })
        if (!user) {
            throw new Error("Invalid email or password")
        }
        const isPasswordMatch = await user.validatePassword(password);
        if (!isPasswordMatch) {
            throw new Error("Invalid email or password")
        }
        const token = await user.getJwt()
        console.log("Generated Token :", token);
        res.cookie('token', token, {
            expires: new Date(Date.now() + 24 * 3600000), // 24 hours
        })
        res.status(200).json({ message: "User logged in successfully", data: user })
    } catch (error) {
        res.status(400).json({ message: "Bad Request", error: error.message })
    }
})


authRouter.post('/logout', (req, res) => {
    try {
        res.cookie('token', null, {
            expires: new Date(Date.now() * 0),
        })

        res.json("Logout Successfully !")
    } catch (error) {
        res.status(400).json({ message: "Bad Request", error: error.message })
    }
})


module.exports = {
    authRouter
}