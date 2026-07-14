const User = require("../models/User");
const Sale = require("../models/Sale");

// @route GET /api/admin/developers
// List all developers under this admin, with quick stats
const getDevelopers = async (req, res) => {
  try {
    const developers = await User.find({ adminId: req.user._id, role: "developer", status: "approved" })
      .select("-password")
      .sort({ createdAt: -1 });

    const stats = await Sale.aggregate([
      { $match: { adminId: req.user._id } },
      { $group: { _id: "$developer", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]);
    const statsMap = {};
    stats.forEach((s) => {
      statsMap[s._id.toString()] = { total: s.total, count: s.count };
    });

    const result = developers.map((dev) => ({
      id: dev._id,
      name: dev.name,
      email: dev.email,
      isActive: dev.isActive,
      joinedAt: dev.createdAt,
      totalSales: statsMap[dev._id.toString()]?.total || 0,
      totalRecords: statsMap[dev._id.toString()]?.count || 0,
    }));

    return res.status(200).json({ adminKey: req.user.adminKey, count: result.length, developers: result });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching developers" });
  }
};

// @route PATCH /api/admin/developers/:id/toggle-active
// Activate/deactivate a developer account
const toggleDeveloperActive = async (req, res) => {
  try {
    const developer = await User.findOne({ _id: req.params.id, adminId: req.user._id, role: "developer", status: "approved" });
    if (!developer) {
      return res.status(404).json({ message: "Developer not found under your team" });
    }
    developer.isActive = !developer.isActive;
    await developer.save();
    return res.status(200).json({ message: `Developer ${developer.isActive ? "activated" : "deactivated"}`, developer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while updating developer" });
  }
};

// @route GET /api/admin/developers/:id/sales
// All sale records of one specific developer
const getDeveloperSales = async (req, res) => {
  try {
    const developer = await User.findOne({ _id: req.params.id, adminId: req.user._id, role: "developer", status: "approved" });
    if (!developer) {
      return res.status(404).json({ message: "Developer not found under your team" });
    }

    const sales = await Sale.find({ developer: developer._id }).sort({ saleDate: -1 });
    const totalAmount = sales.reduce((sum, s) => sum + s.amount, 0);

    return res.status(200).json({
      developer: { id: developer._id, name: developer.name, email: developer.email },
      count: sales.length,
      totalAmount,
      sales,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching developer sales" });
  }
};

// @route GET /api/admin/sales
// All sales records across the team, optional ?from=&to=&developerId=
const getAllSales = async (req, res) => {
  try {
    const { from, to, developerId } = req.query;
    const filter = { adminId: req.user._id };
    if (developerId) filter.developer = developerId;
    if (from || to) {
      filter.saleDate = {};
      if (from) filter.saleDate.$gte = new Date(from);
      if (to) filter.saleDate.$lte = new Date(to);
    }

    const sales = await Sale.find(filter).populate("developer", "name email").sort({ saleDate: -1 });
    const totalAmount = sales.reduce((sum, s) => sum + s.amount, 0);

    return res.status(200).json({ count: sales.length, totalAmount, sales });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching all sales" });
  }
};

// @route GET /api/admin/dashboard
// Team-wide daily, monthly and all-time totals + per developer breakdown for today
const getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [daily, monthly, allTime, todayByDeveloper, developerCount, salesByDate] = await Promise.all([
      Sale.aggregate([
        { $match: { adminId: req.user._id, saleDate: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { adminId: req.user._id, saleDate: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { adminId: req.user._id } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Sale.aggregate([
        { $match: { adminId: req.user._id, saleDate: { $gte: startOfDay } } },
        {
          $group: {
            _id: "$developer",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "developerInfo",
          },
        },
        { $unwind: "$developerInfo" },
        {
          $project: {
            developerId: "$_id",
            name: "$developerInfo.name",
            email: "$developerInfo.email",
            total: 1,
            count: 1,
            _id: 0,
          },
        },
        { $sort: { total: -1 } },
      ]),
      User.countDocuments({ adminId: req.user._id, role: "developer", status: "approved" }),
      Sale.aggregate([
        { $match: { adminId: req.user._id } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$saleDate" } },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          }
        },
        { $sort: { _id: -1 } },
        { $limit: 14 }
      ])
    ]);

    return res.status(200).json({
      adminKey: req.user.adminKey,
      developerCount,
      daily: { total: daily[0]?.total || 0, count: daily[0]?.count || 0 },
      monthly: { total: monthly[0]?.total || 0, count: monthly[0]?.count || 0 },
      allTime: { total: allTime[0]?.total || 0, count: allTime[0]?.count || 0 },
      todayByDeveloper,
      salesByDate,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching dashboard" });
  }
};

// @route GET /api/admin/requests
// List all pending developer access requests
const getRequests = async (req, res) => {
  try {
    const requests = await User.find({ adminId: req.user._id, role: "developer", status: "pending" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: requests.length, requests });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while fetching requests" });
  }
};

// @route PATCH /api/admin/requests/:id/approve
// Approve a developer access request
const approveRequest = async (req, res) => {
  try {
    const developer = await User.findOne({ _id: req.params.id, adminId: req.user._id, role: "developer", status: "pending" });
    if (!developer) {
      return res.status(404).json({ message: "Pending request not found" });
    }
    developer.status = "approved";
    await developer.save();
    return res.status(200).json({ message: "Developer request approved", developer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while approving request" });
  }
};

// @route PATCH /api/admin/requests/:id/reject
// Reject a developer access request
const rejectRequest = async (req, res) => {
  try {
    const developer = await User.findOne({ _id: req.params.id, adminId: req.user._id, role: "developer", status: "pending" });
    if (!developer) {
      return res.status(404).json({ message: "Pending request not found" });
    }
    developer.status = "rejected";
    await developer.save();
    return res.status(200).json({ message: "Developer request rejected", developer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error while rejecting request" });
  }
};

module.exports = { getDevelopers, toggleDeveloperActive, getDeveloperSales, getAllSales, getDashboard, getRequests, approveRequest, rejectRequest };
