import bcrypt from "bcrypt";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/user.js";

dotenv.config();

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD?.trim();
const skills = (process.env.ADMIN_SKILLS || "")
  .split(",")
  .map((skill) => skill.trim())
  .filter(Boolean);

if (!process.env.MONGO_URL) {
  console.error("MONGO_URL is required to seed an admin user.");
  process.exit(1);
}

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in your environment before seeding.");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URL);

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    existingUser.role = "admin";
    if (skills.length) {
      existingUser.skills = skills;
    }
    existingUser.password = await bcrypt.hash(password, 10);
    await existingUser.save();
    console.log(`Updated existing admin user: ${email}`);
  } else {
    const hash = await bcrypt.hash(password, 10);
    await User.create({
      email,
      password: hash,
      role: "admin",
      skills,
    });
    console.log(`Created admin user: ${email}`);
  }
} catch (error) {
  console.error("Admin seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
