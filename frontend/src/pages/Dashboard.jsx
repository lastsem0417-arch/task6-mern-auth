import { useEffect, useState } from "react";

const Dashboard = () => {
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const token = localStorage.getItem("token");

  const fetchTasks = async () => {
    const res = await fetch("http://localhost:5000/api/tasks", {
      headers: { authorization: token }
    });

    if (res.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
      return;
    }

    const data = await res.json();
    setTasks(Array.isArray(data) ? data : []);
  };

  const addTask = async () => {
    if (!title) return;

    await fetch("http://localhost:5000/api/tasks/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ title })
    });

    setTitle("");
    fetchTasks();
  };

  const updateTask = async (id) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        authorization: token
      },
      body: JSON.stringify({ title })
    });

    setEditId(null);
    setTitle("");
    fetchTasks();
  };

  const toggleTask = async (id) => {
    await fetch(`http://localhost:5000/api/tasks/toggle/${id}`, {
      method: "PUT",
      headers: { authorization: token }
    });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: "DELETE",
      headers: { authorization: token }
    });
    fetchTasks();
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = tasks
    .filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter((t) => {
      if (filter === "completed") return t.completed;
      if (filter === "pending") return !t.completed;
      return true;
    });

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  return (
    <div className="dashboard">
      <h1>Task Management App</h1>

      {/* STATS */}
      <div className="stats">
        <div className="stat-box">📋 Total: {total}</div>
        <div className="stat-box">✅ Completed: {completed}</div>
        <div className="stat-box">⏳ Pending: {pending}</div>
      </div>

      {/* SEARCH */}
      <input
        className="search-box"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* FILTERS */}
      <div className="filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className={filter === "completed" ? "active" : ""}
          onClick={() => setFilter("completed")}
        >
          Completed
        </button>
        <button
          className={filter === "pending" ? "active" : ""}
          onClick={() => setFilter("pending")}
        >
          Pending
        </button>
      </div>

      {/* ADD / UPDATE */}
      <div className="task-input">
        <input
          placeholder="Enter task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button onClick={editId ? () => updateTask(editId) : addTask}>
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* TASK LIST */}
      <ul className="task-list">
        {filteredTasks.map((t) => (
          <li key={t._id}>
            <span
              className={`task-title ${t.completed ? "completed" : ""}`}
            >
              {t.title}
            </span>

            <div className="task-actions">
              <button onClick={() => toggleTask(t._id)}>
                {t.completed ? "↩ Undo" : "✔ Complete"}
              </button>
              <button
                onClick={() => {
                  setEditId(t._id);
                  setTitle(t.title);
                }}
              >
                ✏️
              </button>
              <button onClick={() => deleteTask(t._id)}>❌</button>
            </div>
          </li>
        ))}
      </ul>

      <button
        className="logout-btn"
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default Dashboard;
