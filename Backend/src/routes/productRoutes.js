const express = require("express");
const router = express.Router();

// Permission/Auth
const authenticate = require("../middlwares/authenticate");
const { givePermission } = require("../permissions/permision");

// Import Controle
const {
  create,
  getSingle,
  getAll,
  getLowStock,
  updateproduct,
  deactivate,
} = require("../controls/productControl");

router
  .route("/")
  .post(authenticate, givePermission(["admin", "manager"]), create)
  .get(getAll);

router.route("/lowstock").get(getLowStock);
router
  .route("/:id")
  .get(getSingle)
  .patch(authenticate, givePermission(["admin", "manager"]), updateproduct);

router
  .route("/stash/:id")
  .delete(authenticate, givePermission(["admin", "manager"]), deactivate);

module.exports = router;
