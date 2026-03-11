var express = require("express");
var router = express.Router();
let userModel = require("../schemas/users");

// GET all users - with optional username search query
router.get("/", async function (req, res, next) {
    try {
        let query = { isDeleted: false };

        // Add username search if provided (includes/contains)
        if (req.query.username) {
            query.username = { $regex: req.query.username, $options: "i" };
        }

        let data = await userModel.find(query).populate("role");
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// GET user by id
router.get("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await userModel
            .findOne({
                isDeleted: false,
                _id: id,
            })
            .populate("role");

        if (result) {
            res.send(result);
        } else {
            res.status(404).send("ID NOT FOUND");
        }
    } catch (error) {
        res.status(404).send(error.message);
    }
});

// CREATE new user
router.post("/", async function (req, res, next) {
    try {
        let newUser = new userModel({
            username: req.body.username,
            password: req.body.password,
            email: req.body.email,
            fullName: req.body.fullName,
            avatarUrl: req.body.avatarUrl,
            status: req.body.status,
            role: req.body.role,
            loginCount: req.body.loginCount,
        });
        await newUser.save();
        res.send(newUser);
    } catch (error) {
        res.status(400).send(error.message);
    }
});

// ENABLE user account - verify email and username match
router.post("/enable", async function (req, res, next) {
    try {
        let { email, username } = req.body;

        if (!email || !username) {
            return res.status(400).send("Email and username are required");
        }

        // Find user with matching email and username
        let user = await userModel.findOne({
            email: email,
            username: username,
            isDeleted: false,
        });

        if (user) {
            user.status = true;
            await user.save();
            res.send({
                message: "User account enabled successfully",
                user: user,
            });
        } else {
            res.status(404).send("User not found or credentials do not match");
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// DISABLE user account - verify email and username match
router.post("/disable", async function (req, res, next) {
    try {
        let { email, username } = req.body;

        if (!email || !username) {
            return res.status(400).send("Email and username are required");
        }

        // Find user with matching email and username
        let user = await userModel.findOne({
            email: email,
            username: username,
            isDeleted: false,
        });

        if (user) {
            user.status = false;
            await user.save();
            res.send({
                message: "User account disabled successfully",
                user: user,
            });
        } else {
            res.status(404).send("User not found or credentials do not match");
        }
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// UPDATE user by id
router.put("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await userModel.findByIdAndUpdate(id, req.body, { new: true }).populate("role");

        if (result) {
            res.send(result);
        } else {
            res.status(404).send("ID NOT FOUND");
        }
    } catch (error) {
        res.status(404).send(error.message);
    }
});

// SOFT DELETE user by id
router.delete("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await userModel.findById(id);

        if (result) {
            result.isDeleted = true;
            await result.save();
            res.send(result);
        } else {
            res.status(404).send("ID NOT FOUND");
        }
    } catch (error) {
        res.status(404).send(error.message);
    }
});

module.exports = router;
