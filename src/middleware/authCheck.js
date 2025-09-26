import prisma from "../config/prisma.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const authCheck = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    if (!process.env.JWT_SEDRET) {
      throw new Error("JWT_SECRET is not defined");
    }

    const decoded = jwt.verify(token, process.env.JWT_SEDRET);

    const user = await prisma.user.findFirst({
      where: { email: decoded.email },
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);
    return res.status(401).json({ message: "Invalid token" });
  }
};
export const adminCheck = async(req, res, next) => {
    try {
      const {email} = req.user; // Assuming user is attached to req in authCheck
      const user = await prisma.user.findFirst({
        where: { email },
      });
      if(!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied: Only admin users are allowed" });
      }
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("Authorization error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};