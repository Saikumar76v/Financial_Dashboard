import bcrypt from "bcryptjs";
import { User, ROLES, USER_STATUSES } from "../models/User.js";

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        email: u.email,
        name: u.name,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt,
      })),
    });
  } catch (e) {
    next(e);
  }
}

export async function createUser(req, res, next) {
  try {
    const { email, password, name, role, status } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      name,
      role: role || "viewer",
      status: status || "active",
    });
    res.status(201).json({ user: user.toSafeObject() });
  } catch (e) {
    next(e);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, role, status, password } = req.body;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (name !== undefined) user.name = name;
    if (role !== undefined) {
      if (!ROLES.includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
      }
      user.role = role;
    }
    if (status !== undefined) {
      if (!USER_STATUSES.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      user.status = status;
    }
    if (password) {
      user.passwordHash = await bcrypt.hash(password, 10);
    }
    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (e) {
    next(e);
  }
}
