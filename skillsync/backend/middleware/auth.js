const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifies the JWT and attaches the user to req.user
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token provided" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Not authorized, user no longer exists or is disabled" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, token invalid or expired" });
  }
};

// Restricts a route to a set of roles, e.g. authorize("admin", "recruiter")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Access denied for role: ${req.user ? req.user.role : "unknown"}` });
    }
    next();
  };
};

// Recruiters must be verified by an admin before posting/managing internships
const requireVerifiedRecruiter = (req, res, next) => {
  if (req.user.role === "recruiter" && !req.user.isVerified) {
    return res.status(403).json({ message: "Your recruiter account is pending admin verification" });
  }
  next();
};

module.exports = { protect, authorize, requireVerifiedRecruiter };
