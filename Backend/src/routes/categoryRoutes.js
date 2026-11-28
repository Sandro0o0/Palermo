const express = require("express");
const router = express.Router();

// Controles
const { create, getAll, getSingle } = require("../controls/categoryControl");

router.route("/").post(create).get(getAll);

router.route("/:id").get(getSingle);

module.exports = router;
