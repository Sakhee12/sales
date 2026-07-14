const Sale = require("../models/Sale");

// @route POST /api/sales
// Developer adds their own sale record
const addSale = async (req, res) => {
  try {
    const { customerName, product, amount, quantity, status, notes, saleDate } = req.body;

    if (!customerName || !product || amount === undefined) {
      return res.status(400).json({ message: "customerName, product and amount are required" });
    }

    const sale = await Sale.create({
      developer: req.user._id,
      adminId: req.user.adminId,
      customerName,
      product,
      amount,
      quantity: quantity || 1,
      status: status || "completed",
      notes: notes || "",
      saleDate: saleDate ? new Date(saleDate) : new Date(),
    });

    return res.status(201).json({ message: "Sale added successfully", sale });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while adding sale" });
  }
};

// @route GET /api/sales
// Developer views their own sales, optional ?from=&to= date filters
const getMySales = async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { developer: req.user._id };

    if (from || to) {
      filter.saleDate = {};
      if (from) filter.saleDate.$gte = new Date(from);
      if (to) filter.saleDate.$lte = new Date(to);
    }

    const sales = await Sale.find(filter).sort({ saleDate: -1 });

    const totalAmount = sales.reduce((sum, s) => sum + s.amount, 0);

    return res.status(200).json({ count: sales.length, totalAmount, sales });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching sales" });
  }
};

// @route GET /api/sales/summary
// Developer's own daily/monthly totals
const getMySummary = async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [daily, monthly, allTime] = await Promise.all([
      Sale.aggregate([
        { $match: { developer: req.user._id, saleDate: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { developer: req.user._id, saleDate: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { developer: req.user._id } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
    ]);

    return res.status(200).json({
      daily: { total: daily[0]?.total || 0, count: daily[0]?.count || 0 },
      monthly: { total: monthly[0]?.total || 0, count: monthly[0]?.count || 0 },
      allTime: { total: allTime[0]?.total || 0, count: allTime[0]?.count || 0 },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching summary" });
  }
};

// @route PUT /api/sales/:id
// Developer can only edit their own record
const updateSale = async (req, res) => {
  try {
    const sale = await Sale.findOne({ _id: req.params.id, developer: req.user._id });
    if (!sale) {
      return res.status(404).json({ message: "Sale record not found" });
    }

    const fields = ["customerName", "product", "amount", "quantity", "status", "notes", "saleDate"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        sale[field] = field === "saleDate" ? new Date(req.body[field]) : req.body[field];
      }
    });

    await sale.save();
    return res.status(200).json({ message: "Sale updated successfully", sale });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while updating sale" });
  }
};

// @route DELETE /api/sales/:id
const deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findOneAndDelete({ _id: req.params.id, developer: req.user._id });
    if (!sale) {
      return res.status(404).json({ message: "Sale record not found" });
    }
    return res.status(200).json({ message: "Sale deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while deleting sale" });
  }
};

module.exports = { addSale, getMySales, getMySummary, updateSale, deleteSale };
