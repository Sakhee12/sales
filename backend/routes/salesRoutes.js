const express = require("express");
const router = express.Router();
const { addSale, getMySales, getMySummary, updateSale, deleteSale } = require("../controllers/salesController");
const { protect, developerOnly } = require("../middleware/auth");

router.use(protect, developerOnly);

router.post("/", addSale);
router.get("/", getMySales);
router.get("/summary", getMySummary);
router.put("/:id", updateSale);
router.delete("/:id", deleteSale);

module.exports = router;
