const express = require("express");
const router = express.Router();
const { requestAccess, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/request-access", requestAccess);
router.post("/login", login);
router.get("/me", protect, getMe);

module.exports = router;
