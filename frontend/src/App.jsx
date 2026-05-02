import React, { useState, useEffect } from "react";
import axios from "axios";

// Change this to your deployed Railway backend URL later
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [projects, setProjects] = useState([]);
  const [authForm, setAuthForm] = useState({
    email: "",
    password: "",
    role: "MEMBER",
  });
  const [newProjectName, setNewProjectName] = useState("");
  const [newTask, setNewTask] = useState({ title: "", projectId: "" });

  const api = axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    if (token) fetchProjects();
  }, [token]);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (e) {
      alert("Session expired");
      logout();
    }
  };

  const handleAuth = async (action) => {
    try {
      const res = await axios.post(`${API_URL}/${action}`, authForm);
      if (action === "login") {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        setToken(res.data.token);
        setRole(res.data.role);
      } else {
        alert("Signup successful. Please login.");
      }
    } catch (e) {
      alert("Authentication failed");
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
  };

  const createProject = async () => {
    await api.post("/projects", { name: newProjectName });
    setNewProjectName("");
    fetchProjects();
  };

  const createTask = async () => {
    await api.post("/tasks", {
      title: newTask.title,
      projectId: parseInt(newTask.projectId),
    });
    setNewTask({ title: "", projectId: "" });
    fetchProjects();
  };

  const updateTaskStatus = async (taskId, status) => {
    await api.patch(`/tasks/${taskId}`, { status });
    fetchProjects();
  };

  if (!token)
    return (
      <div
        style={{
          maxWidth: "400px",
          margin: "auto",
          background: "white",
          padding: "20px",
          borderRadius: "8px",
        }}
      >
        <h2>Login / Signup</h2>
        <input
          placeholder="Email"
          style={inputStyle}
          onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
        />
        <input
          placeholder="Password"
          type="password"
          style={inputStyle}
          onChange={(e) =>
            setAuthForm({ ...authForm, password: e.target.value })
          }
        />
        <select
          style={inputStyle}
          onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
        >
          <option value="MEMBER">Member</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button style={btnStyle} onClick={() => handleAuth("login")}>
          Login
        </button>
        <button
          style={{ ...btnStyle, background: "#666" }}
          onClick={() => handleAuth("signup")}
        >
          Signup
        </button>
      </div>
    );

  return (
    <div style={{ maxWidth: "800px", margin: "auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Task Dashboard ({role})</h2>
        <button
          style={{ ...btnStyle, background: "red", width: "auto" }}
          onClick={logout}
        >
          Logout
        </button>
      </div>

      {role === "ADMIN" && (
        <div style={cardStyle}>
          <h3>Admin Controls</h3>
          <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            <input
              placeholder="New Project Name"
              style={inputStyle}
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
            />
            <button style={btnStyle} onClick={createProject}>
              Create Project
            </button>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              placeholder="Task Title"
              style={inputStyle}
              value={newTask.title}
              onChange={(e) =>
                setNewTask({ ...newTask, title: e.target.value })
              }
            />
            <select
              style={inputStyle}
              value={newTask.projectId}
              onChange={(e) =>
                setNewTask({ ...newTask, projectId: e.target.value })
              }
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button style={btnStyle} onClick={createTask}>
              Add Task
            </button>
          </div>
        </div>
      )}

      {projects.map((project) => (
        <div key={project.id} style={cardStyle}>
          <h3>📁 {project.name}</h3>
          {project.tasks.map((task) => (
            <div
              key={task.id}
              style={{
                borderBottom: "1px solid #ddd",
                padding: "10px 0",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>{task.title}</span>
              <select
                value={task.status}
                onChange={(e) => updateTaskStatus(task.id, e.target.value)}
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  boxSizing: "border-box",
};
const btnStyle = {
  width: "100%",
  padding: "10px",
  background: "#007bff",
  color: "white",
  border: "none",
  cursor: "pointer",
  marginBottom: "5px",
};
const cardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "8px",
  marginBottom: "20px",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
};
