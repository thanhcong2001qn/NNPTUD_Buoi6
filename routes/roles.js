var express = require("express");
var router = express.Router();
let roleModel = require("../schemas/roles");
let userModel = require("../schemas/users");

// GET all roles
router.get("/", async function (req, res, next) {
    try {
        let data = await roleModel.find({
            isDeleted: false,
        });
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// GET all users with specific role
router.get("/:id/users", async function (req, res, next) {
    try {
        let roleId = req.params.id;

        console.log("Searching for users with role:", roleId);

        // Check if role exists
        let role = await roleModel.findOne({
            isDeleted: false,
            _id: roleId,
        });

        if (!role) {
            console.log("Role not found");
            return res.status(404).send({
                message: "Role not found",
                roleId: roleId,
            });
        }

        console.log("Role found:", role.name);

        // Find all users with this role
        let users = await userModel
            .find({
                isDeleted: false,
                role: roleId,
            })
            .populate("role");

        console.log("Found", users.length, "users");
        res.send(users);
    } catch (error) {
        console.error("Error in /:id/users:", error.message);
        res.status(500).send({ message: error.message });
    }
});

// GET role by id
router.get("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await roleModel.findOne({
            isDeleted: false,
            _id: id,
        });

        if (result) {
            res.send(result);
        } else {
            res.status(404).send("ID NOT FOUND");
        }
    } catch (error) {
        res.status(404).send(error.message);
    }
});

// CREATE new role
router.post("/", async function (req, res, next) {
    try {
        let newRole = new roleModel({
            name: req.body.name,
            description: req.body.description,
        });
        await newRole.save();
        res.send(newRole);
    } catch (error) {
        res.status(400).send(error.message);
    }
});

// UPDATE role by id
router.put("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await roleModel.findByIdAndUpdate(id, req.body, { new: true });

        if (result) {
            res.send(result);
        } else {
            res.status(404).send("ID NOT FOUND");
        }
    } catch (error) {
        res.status(404).send(error.message);
    }
});

// SOFT DELETE role by id
router.delete("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await roleModel.findById(id);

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
