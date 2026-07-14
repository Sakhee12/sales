require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const salesRoutes = require("./routes/salesRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ message: "Sales Management API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 5000;

const seedAdmin = async () => {
  const User = require("./models/User");
  const bcrypt = require("bcryptjs");
  try {
    const adminEmail = "admin@gmail.com";
    
    // Remove any existing admin accounts that are not the single admin
    await User.deleteMany({ role: "admin", email: { $ne: adminEmail } });

    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("Admin@123", 10);
      await User.create({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        status: "approved"
      });
      console.log("Admin account seeded successfully.");
    }
  } catch (err) {
    console.error("Error seeding admin:", err);
  }
};

connectDB().then(async () => {
  await seedAdmin();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
});
