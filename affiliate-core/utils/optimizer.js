const Click = require("../models/Click");
const Offer = require("../models/Offer");

const runOptimizer = async () => {
  try {
    console.log("🧠 Optimizer started...");

    // ===============================
    // 📊 GROUP BY OFFER
    // ===============================
    const stats = await Click.aggregate([
      {
        $match: {
          isConverted: true // 🔥 only converted clicks
        }
      },
      {
        $group: {
          _id: "$offer",
          clicks: { $sum: 1 },
          revenue: { $sum: "$revenue" }
        }
      }
    ]);

    // ===============================
    // 🔁 LOOP EACH OFFER
    // ===============================
    for (let item of stats) {
      const clicks = item.clicks || 0;
      const revenue = item.revenue || 0;

      // ===============================
      // 🧠 EPC CALCULATION
      // ===============================
      const epc = clicks > 0 ? revenue / clicks : 0;

      // ===============================
      // 🔥 WEIGHT SYSTEM (OPTIONAL)
      // ===============================
      const weight = Math.max(1, Math.round(epc * 100));

      // ===============================
      // 💾 SAVE TO OFFER
      // ===============================
      await Offer.findByIdAndUpdate(item._id, {
        epc: Number(epc.toFixed(4)), // 🔥 MAIN DATA
        weight, // optional future use
        total_clicks: clicks,
        total_revenue: revenue
      });

      console.log(
        `✅ Offer ${item._id} | EPC: ${epc.toFixed(4)} | Clicks: ${clicks}`
      );
    }

    console.log("🚀 Optimizer completed");
  } catch (err) {
    console.error("❌ Optimizer error:", err);
  }
};

module.exports = runOptimizer;