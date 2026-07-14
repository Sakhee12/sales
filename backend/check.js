require('dotenv').config();
const mongoose = require('mongoose');
const Sale = require('./models/Sale');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const sales = await Sale.find().limit(5);
  console.log("Sample Sales:");
  console.log(sales);
  
  const agg = await Sale.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$saleDate" } },
        total: { $sum: "$amount" },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: -1 } }
  ]);
  console.log("\nAggregation Result:");
  console.log(agg);
  process.exit(0);
});
