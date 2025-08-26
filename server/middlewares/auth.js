import { clerkClient } from "@clerk/express";

export const auth = async (req, res, next) => {
  try {
    const userId = req.auth.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized Access" });
    }
    req.user = { _id: userId };
    next();
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};
