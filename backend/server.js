const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET || "supersecretkey";

app.use(cors());
app.use(express.json());

// --- MIDDLEWARE ---
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN")
    return res.status(403).json({ error: "Forbidden" });
  next();
};

// --- AUTH ROUTES ---
app.post("/api/signup", async (req, res) => {
  const { email, password, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, role },
    });
    res.json({ message: "User created" });
  } catch (err) {
    res.status(400).json({ error: "Email exists" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET);
  res.json({ token, role: user.role });
});

// --- PROJECT & TASK ROUTES ---
app.get("/api/projects", authenticate, async (req, res) => {
  const projects = await prisma.project.findMany({ include: { tasks: true } });
  res.json(projects);
});

app.post("/api/projects", authenticate, requireAdmin, async (req, res) => {
  const project = await prisma.project.create({
    data: { name: req.body.name },
  });
  res.json(project);
});

app.post("/api/tasks", authenticate, requireAdmin, async (req, res) => {
  const { title, projectId, assigneeId } = req.body;
  const task = await prisma.task.create({
    data: { title, projectId, assigneeId },
  });
  res.json(task);
});

app.patch("/api/tasks/:id", authenticate, async (req, res) => {
  const { status } = req.body;
  const task = await prisma.task.update({
    where: { id: parseInt(req.params.id) },
    data: { status },
  });
  res.json(task);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
