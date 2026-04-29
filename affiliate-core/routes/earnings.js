const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Commission = require("../models/Commission");

const auth = require("../middleware/auth");

const router = express.Router();

// ===============================
// 📊 GET USER BALANCE
// ===============================
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      data: {
        balance: user.balance || 0,
        total_earned: user.total_earned || 0
      }
    });

  } catch (err) {
    console.error("❌ BALANCE ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// ===============================
// 📊 COMMISSION HISTORY (FIXED)
// ===============================
router.get("/history", auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const commissions = await Commission.find({
      user_id: userId
    })
      .sort({ created_at: -1 }) // 🔥 latest first
      .lean();

    res.json({
      success: true,
      data: commissions
    });

  } catch (err) {
    console.error("❌ HISTORY ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// ===============================
// 📈 DAILY GRAPH (FULL FIX)
// ===============================
router.get("/graph", auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const data = await Commission.aggregate([
      {
        $match: {
          user_id: userId
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$created_at"
            }
          },

          // 🔥 FIXED FIELD
          total: { $sum: "$affiliate_earning" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data
    });

  } catch (err) {
    console.error("❌ GRAPH ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

module.exports = router;