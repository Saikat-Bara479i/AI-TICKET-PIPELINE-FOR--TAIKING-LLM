import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { inngest } from "../inngest/client.js";

const signToken = (user) =>
  jwt.sign(
    {
      _id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
  );

const sanitizeUser = (user) => {
  const nextUser = user.toObject ? user.toObject() : { ...user };
  delete nextUser.password;
  return nextUser;
};

export const singup = async (req, res) => {
  const { email, password, skills = [] } = req.body;

  try {
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ error: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: normalizedEmail,
      password: hash,
      skills,
    });

    try {
      await inngest.send({
        name: "user/signup",
        data: {
          userId: user._id.toString(),
          email: user.email,
        },
      });
    } catch (inngestError) {
      console.warn(`signup warning: failed to publish user/signup event: ${inngestError.message}`);
    }

    const token = signToken(user);

    console.log(`signup success for ${user.email}`);
    return res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    console.log(`signup error ${err.message}`);
    return res.status(500).json({ error: "SignUp failed", message: err.message });
  }
};

export const signup = singup;

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const normalizedEmail = email?.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const token = signToken(user);

    return res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    return res.status(500).json({ error: "login failed", message: err.message });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        error: "No token provided",
      });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err) => {
      if (err) {
        return res.status(401).json({
          error: "Invalid token",
        });
      }
    });

    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    return res.status(500).json({ error: "logout failed", details: err.message });
  }
};

export const updateUser = async (req, res) => {
  const { skills = [], role, email } = req.body;

  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        error: "only admin can update user role and skills",
      });
    }

    const normalizedEmail = email?.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        error: "user not found",
      });
    }

    await User.updateOne(
      { email: normalizedEmail },
      { skills: skills.length ? skills : user.skills, role },
    );

    return res.json({ message: "User updated successfully" });
  } catch (err) {
    return res.status(500).json({ error: "update failed", details: err.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const users = await User.find().select("-password");
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ error: "Update failed", details: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch user", details: error.message });
  }
};

export const getAdminStatus = async (_req, res) => {
  try {
    const adminCount = await User.countDocuments({ role: "admin" });
    return res.json({
      hasAdmin: adminCount > 0,
      adminCount,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to check admin status",
      details: error.message,
    });
  }
};

export const bootstrapAdmin = async (req, res) => {
  const { email, password, skills = [] } = req.body;

  try {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount > 0) {
      return res.status(409).json({
        error: "An admin already exists. Ask an existing admin to update roles.",
      });
    }

    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const hash = await bcrypt.hash(password, 10);
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      user.password = hash;
      user.role = "admin";
      user.skills = skills;
      await user.save();
    } else {
      user = await User.create({
        email: normalizedEmail,
        password: hash,
        skills,
        role: "admin",
      });

      try {
        await inngest.send({
          name: "user/signup",
          data: {
            userId: user._id.toString(),
            email: user.email,
          },
        });
      } catch (inngestError) {
        console.warn(
          `bootstrap admin warning: failed to publish user/signup event: ${inngestError.message}`,
        );
      }
    }

    const token = signToken(user);
    return res.status(201).json({ user: sanitizeUser(user), token });
  } catch (error) {
    return res.status(500).json({
      error: "Admin setup failed",
      details: error.message,
    });
  }
};
