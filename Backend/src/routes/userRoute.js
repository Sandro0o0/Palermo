const express = require("express");
const router = express.Router();

// Controles
const {
  register,
  login,
  refresh,
  getUsers,
  deactivateUser,
} = require("../controls/userControl");
const authenticate = require("../middlwares/authenticate");
const { givePermission } = require("../permissions/permision");

router
  .route("/all")
  .get(authenticate, givePermission(["admin", "manager"]), getUsers);
router.route("/register").post(register);
router.route("/login").post(login);

router.route("/refresh/:refresh").post(refresh);
router
  .route("/stash/:id")
  .delete(authenticate, givePermission(["admin", "manager"]), deactivateUser);
module.exports = router;
