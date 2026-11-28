const express = require("express");
const router = express.Router();

const { create, getAll } = require("../controls/transactionContorl");
const authenticate = require("../middlwares/authenticate");
const { givePermission } = require("../permissions/permision");

router
  .route("/")
  .post(authenticate, givePermission(["admin", "manager"]), create)
  .get(getAll);

module.exports = router;
