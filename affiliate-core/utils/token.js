const jwt = require("jsonwebtoken");

// 🔥 MUST be same as login secret
const SECRET = process.env.JWT_SECRET;

// 🔥 generate token (optional, যদি smartlink এ লাগে)
const generateToken = (userId) => {
  return jwt.sign(
    {
      id: userId // 🔥 IMPORTANT (userId না, id)
    },
    SECRET,
    { expiresIn: "7d" }
  );
};

// 🔥 verify token (SMARTLINK এ use হবে)
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, SECRET);

    console.log("✅ TOKEN VERIFIED:", decoded);

    return decoded;
  } catch (err) {
    console.log("❌ TOKEN ERROR:", err.message);
    return null;
  }
};

module.exports = {
  generateToken,
  verifyToken
};