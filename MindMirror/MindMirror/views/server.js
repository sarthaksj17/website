// server.js
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const path = require("path");

// Models
const User = require("../models/User");
const Entry = require("../models/Entry");

const app = express();

// ====== Config ======
const PORT = 4000;
const MONGO_URI = "p";

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => console.error("Mongo error:", err));

// ====== Middlewares ======
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));

// ====== Simple in-memory session (VERY basic) ======
let currentUser = null;

// ====== Routes ======

// Landing page
app.get("/", (req, res) => {
  res.render("index", { user: currentUser });
});

// Register (GET form)
app.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// Register (POST)
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.render("register", { error: "Email already exists" });

    const user = new User({ name, email, password });
    await user.save();
    currentUser = user;
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Something went wrong" });
  }
});

// Login (GET form)
app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// Login (POST)
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (!user) return res.render("login", { error: "Invalid credentials" });

    currentUser = user;
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Something went wrong" });
  }
});

// Logout
app.get("/logout", (req, res) => {
  currentUser = null;
  res.redirect("/");
});

// Dashboard (protected)
app.get("/dashboard", async (req, res) => {
  if (!currentUser) return res.redirect("/login");
  const entries = await Entry.find({ userId: currentUser._id }).sort({ date: -1 });
  res.render("dashboard", { user: currentUser, entries });
});

// Add entry
app.post("/entries", async (req, res) => {
  if (!currentUser) return res.redirect("/login");
  const { date, mood, note } = req.body;
  try {
    const entry = new Entry({ userId: currentUser._id, date, mood, note });
    await entry.save();
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.redirect("/dashboard");
  }
});

// Delete entry
app.post("/entries/:id/delete", async (req, res) => {
  if (!currentUser) return res.redirect("/login");
  try {
    await Entry.deleteOne({ _id: req.params.id, userId: currentUser._id });
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.redirect("/dashboard");
  }
});

app.get("/blog",(req,res)=>{
  res.render("blog");
})

// ====== Start Server ======
app.listen(PORT, '0.0.0.0' => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
