import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "./config/db.js";
import { User } from "./models/User.js";
import { FinancialRecord } from "./models/FinancialRecord.js";

async function main() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  await connectDb();

  const adminEmail = "admin@demo.local";
  const analystEmail = "analyst@demo.local";
  const viewerEmail = "viewer@demo.local";
  const password = "demo12345";

  await User.deleteMany({
    email: { $in: [adminEmail, analystEmail, viewerEmail] },
  });
  await FinancialRecord.deleteMany({});

  const hash = await bcrypt.hash(password, 10);
  const [admin, analyst, viewer] = await User.create([
    {
      email: adminEmail,
      passwordHash: hash,
      name: "Demo Admin",
      role: "admin",
      status: "active",
    },
    {
      email: analystEmail,
      passwordHash: hash,
      name: "Demo Analyst",
      role: "analyst",
      status: "active",
    },
    {
      email: viewerEmail,
      passwordHash: hash,
      name: "Demo Viewer",
      role: "viewer",
      status: "active",
    },
  ]);

  const now = new Date();
  const samples = [
    {
      amount: 5000,
      type: "income",
      category: "Salary",
      date: new Date(now.getFullYear(), now.getMonth(), 1),
      notes: "Monthly salary",
      createdBy: admin._id,
    },
    {
      amount: 1200,
      type: "expense",
      category: "Rent",
      date: new Date(now.getFullYear(), now.getMonth(), 3),
      notes: "",
      createdBy: admin._id,
    },
    {
      amount: 350,
      type: "expense",
      category: "Groceries",
      date: new Date(now.getFullYear(), now.getMonth(), 5),
      notes: "",
      createdBy: admin._id,
    },
    {
      amount: 800,
      type: "income",
      category: "Freelance",
      date: new Date(now.getFullYear(), now.getMonth(), 10),
      notes: "Side project",
      createdBy: admin._id,
    },
  ];
  await FinancialRecord.insertMany(samples);

  console.log("Seed complete. Login with any of:");
  console.log(`  ${adminEmail} / ${password}  (admin)`);
  console.log(`  ${analystEmail} / ${password}  (analyst)`);
  console.log(`  ${viewerEmail} / ${password}  (viewer)`);

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
