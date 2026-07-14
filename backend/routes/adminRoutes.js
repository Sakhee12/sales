const express = require("express");
const router = express.Router();
const {
  getDevelopers,
  toggleDeveloperActive,
  getDeveloperSales,
  getAllSales,
  getDashboard,
  getRequests,
  approveRequest,
  rejectRequest
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);
router.get("/developers", getDevelopers);
router.patch("/developers/:id/toggle-active", toggleDeveloperActive);
router.get("/developers/:id/sales", getDeveloperSales);
router.get("/sales", getAllSales);

router.get("/requests", getRequests);
router.patch("/requests/:id/approve", approveRequest);
router.patch("/requests/:id/reject", rejectRequest);

module.exports = router;
