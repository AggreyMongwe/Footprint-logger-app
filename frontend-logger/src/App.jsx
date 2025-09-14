import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/activities";
const AUTH_URL = "http://localhost:5000/api/auth";

export default function App() {
  // Safely get user from localStorage
  let savedUser;
  let savedToken;
  try {
    savedUser = JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    savedUser = null;
  }
  savedToken = localStorage.getItem("token") || "";

  const [user, setUser] = useState(savedUser);
  const [token, setToken] = useState(savedToken);

  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState({ activity: "", carbon: "" });
  const [editingId, setEditingId] = useState(null);

  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({ username: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");

  // Fetch activities from backend
  const fetchActivities = async () => {
    if (!token) return;
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setActivities(res.data || []);
    } catch (err) {
      console.error("Error fetching activities:", err);
      setActivities([]);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [token]);

  const handleSubmitActivity = async (e) => {
    e.preventDefault();
    if (!form.activity || !form.carbon) return;

    try {
      let res;
      if (editingId) {
        res = await axios.put(`${API_URL}/${editingId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setActivities((prev) =>
          prev.map((a) => (a._id === editingId ? res.data : a))
        );
      } else {
        res = await axios.post(API_URL, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setActivities((prev) => [...prev, res.data]);
      }
      setForm({ activity: "", carbon: "" });
      setEditingId(null);
    } catch (err) {
      console.error("Error adding/updating activity:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setActivities((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Error deleting activity:", err);
    }
  };

  const handleEdit = (activity) => {
    setForm({ activity: activity.activity, carbon: activity.carbon });
    setEditingId(activity._id);
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await axios.post(`${AUTH_URL}/login`, loginData);
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("token", res.data.token);
      setLoginData({ username: "", password: "" });
    } catch (err) {
      console.error(err);
      setAuthError("Error logging in");
    }
  };

  // Register
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await axios.post(`${AUTH_URL}/register`, registerData);
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("token", res.data.token);
      setRegisterData({ username: "", email: "", password: "" });
    } catch (err) {
      console.error("Register error:", err.response?.data || err.message);
      setAuthError(err.response?.data?.message || "Error registering");
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setActivities([]);
  };

  if (!user) {
    return (
      <div style={styles.fullScreen}>
        <div style={styles.overlay}>
          <div style={styles.container}>
            <h1 style={styles.title}>🌍 Footprint Logger</h1>
            <div style={styles.formsWrapper}>
              {/* Login Form */}
              <div style={styles.formBox}>
                <h2>Login</h2>
                <form style={styles.form} onSubmit={handleLogin}>
                  <input
                    type="text"
                    placeholder="Username"
                    value={loginData.username}
                    onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                    style={styles.input}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    style={styles.input}
                    required
                  />
                  <button type="submit" style={styles.button}>Login</button>
                </form>
              </div>

              {/* Register Form */}
              <div style={styles.formBox}>
                <h2>Register</h2>
                <form style={styles.form} onSubmit={handleRegister}>
                  <input
                    type="text"
                    placeholder="Username"
                    value={registerData.username}
                    onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                    style={styles.input}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    style={styles.input}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    style={styles.input}
                    required
                  />
                  <button type="submit" style={styles.button}>Register</button>
                </form>
              </div>
            </div>
            {authError && <p style={styles.authError}>{authError}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.fullScreen}>
      <div style={styles.overlay}>
        <div style={styles.container}>
          <div style={styles.welcome}>
            <h1 style={styles.title}>🌍 Footprint Logger</h1>
            <button style={styles.logoutButton} onClick={handleLogout}>Logout</button>
          </div>

          <form style={styles.form} onSubmit={handleSubmitActivity}>
            <input
              type="text"
              placeholder="Activity"
              value={form.activity}
              onChange={(e) => setForm({ ...form, activity: e.target.value })}
              style={styles.input}
              required
            />
            <input
              type="number"
              placeholder="Carbon (kg)"
              value={form.carbon}
              onChange={(e) => setForm({ ...form, carbon: e.target.value })}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.button}>{editingId ? "Update" : "Add"}</button>
          </form>

          <ul style={styles.list}>
            {activities.length === 0 ? (
              <li style={styles.noActivities}>No activities yet</li>
            ) : (
              activities.map((a) => (
                <li key={a._id} style={styles.listItem}>
                  <strong>{a.activity}</strong> - {a.carbon} kg CO₂
                  <div>
                    <button onClick={() => handleEdit(a)} style={styles.editButton}>Edit</button>
                    <button onClick={() => handleDelete(a._id)} style={styles.deleteButton}>Delete</button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

// Styles
const styles = {
  fullScreen: {
    minHeight: "100vh",
    width: "100vw",
    background: `url("https://images.unsplash.com/photo-1508780709619-79562169bc64?auto=format&fit=crop&w=1950&q=80") center/cover no-repeat`,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
  },
  overlay: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
  },
  container: {
    width: "100%",
    maxWidth: "900px",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: "2rem",
    borderRadius: "20px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
    color: "#fff",
  },
  title: {
    textAlign: "center",
    marginBottom: "2rem",
    fontSize: "2.5rem",
    textShadow: "2px 2px 10px rgba(0,0,0,0.7)",
  },
  formsWrapper: {
    display: "flex",
    gap: "2rem",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: "2rem",
  },
  formBox: {
    flex: "1 1 300px",
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "2rem",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    outline: "none",
  },
  button: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#27ae60",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "0.3s",
  },
  list: {
    listStyle: "none",
    padding: 0,
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 15px",
    marginBottom: "10px",
    background: "rgba(255,255,255,0.2)",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
    backdropFilter: "blur(5px)",
  },
  editButton: {
    marginRight: "10px",
    backgroundColor: "#2980b9",
    color: "#fff",
    border: "none",
    padding: "5px 10px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  deleteButton: {
    backgroundColor: "#c0392b",
    color: "#fff",
    border: "none",
    padding: "5px 10px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  logoutButton: {
    marginLeft: "10px",
    padding: "5px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#e67e22",
    color: "#fff",
    cursor: "pointer",
  },
  welcome: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  authError: {
    color: "red",
    textAlign: "center",
    marginTop: "1rem",
  },
  noActivities: {
    textAlign: "center",
    fontStyle: "italic",
    color: "#ecf0f1",
  },
};
