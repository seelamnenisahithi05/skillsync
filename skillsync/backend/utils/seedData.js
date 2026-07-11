/**
 * Run with: npm run seed
 * Creates one admin account, one sample verified recruiter with two
 * internships, and one sample student with a partial skill set - so you
 * can log in and see a populated dashboard immediately.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const RecruiterProfile = require("../models/RecruiterProfile");
const Internship = require("../models/Internship");

async function seed() {
  await connectDB();

  console.log("Clearing existing demo data...");
  await Promise.all([
    User.deleteMany({ email: /@skillsync-demo\.com$/ }),
  ]);

  console.log("Creating admin...");
  const admin = await User.create({
    name: "Platform Admin",
    email: "admin@skillsync-demo.com",
    password: "Admin@123",
    role: "admin",
  });

  console.log("Creating recruiter...");
  const recruiterUser = await User.create({
    name: "Priya Sharma",
    email: "recruiter@skillsync-demo.com",
    password: "Recruit@123",
    role: "recruiter",
    isVerified: true,
  });
  await RecruiterProfile.create({
    user: recruiterUser._id,
    companyName: "NimbusTech Solutions",
    companyWebsite: "https://example.com",
    companyDescription: "A mid-size product company building cloud tools.",
    industry: "Software",
  });

  console.log("Creating student...");
  const studentUser = await User.create({
    name: "Arjun Rao",
    email: "student@skillsync-demo.com",
    password: "Student@123",
    role: "student",
  });
  const studentProfile = await StudentProfile.create({
    user: studentUser._id,
    bio: "Final year CS student interested in full-stack development.",
    careerGoal: "Full-stack developer internship",
    skills: [
      { name: "javascript", level: 3, source: "manual" },
      { name: "react", level: 2, source: "manual" },
      { name: "html", level: 3, source: "manual" },
      { name: "css", level: 2, source: "manual" },
      { name: "git", level: 2, source: "manual" },
    ],
    education: [
      { institution: "State Institute of Technology", degree: "B.Tech", fieldOfStudy: "Computer Science", startYear: 2022, endYear: 2026 },
    ],
    projects: [
      { title: "Campus Event Tracker", description: "A MERN app for managing college events.", techStack: ["React", "Node", "MongoDB"], link: "" },
    ],
  });
  studentProfile.recalculateCompleteness();
  await studentProfile.save();

  console.log("Creating sample internships...");
  await Internship.create({
    recruiter: recruiterUser._id,
    title: "Full-Stack Developer Intern",
    description: "Work on our customer dashboard using React and Node.js. Great mentorship and real production exposure.",
    requiredSkills: [
      { name: "javascript", weight: 3, mandatory: true },
      { name: "react", weight: 3, mandatory: true },
      { name: "node", weight: 2, mandatory: false },
      { name: "mongodb", weight: 2, mandatory: false },
      { name: "git", weight: 1, mandatory: false },
    ],
    location: "Bengaluru",
    mode: "hybrid",
    duration: "6 months",
    stipend: 15000,
    openings: 2,
  });

  await Internship.create({
    recruiter: recruiterUser._id,
    title: "Data Analyst Intern",
    description: "Support the analytics team with dashboards, SQL queries, and Python-based reporting.",
    requiredSkills: [
      { name: "python", weight: 3, mandatory: true },
      { name: "sql", weight: 3, mandatory: true },
      { name: "machine learning", weight: 1, mandatory: false },
    ],
    location: "Remote",
    mode: "remote",
    duration: "3 months",
    stipend: 10000,
    openings: 1,
  });

  console.log("\nSeed complete! Demo accounts:");
  console.log("  Admin:     admin@skillsync-demo.com     / Admin@123");
  console.log("  Recruiter: recruiter@skillsync-demo.com / Recruit@123");
  console.log("  Student:   student@skillsync-demo.com   / Student@123");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
