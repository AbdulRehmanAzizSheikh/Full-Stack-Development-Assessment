import { useState, useEffect } from "react";
import axios from "axios";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [filterTeamId, setFilterTeamId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    team_id: "",
    priority: "medium",
    status: "pending",
  });

  useEffect(() => {
    fetchData();
  }, [filterTeamId, filterStatus]);

  const fetchData = async () => {
    try {
      const [tasksRes, teamsRes] = await Promise.all([
        axios.get("/api/tasks", {
          params: {
            team_id: filterTeamId,
            status: filterStatus,
          },
          withCredentials: true,
        }),
        axios.get("/api/teams", { withCredentials: true }),
      ]);

      setTasks(tasksRes.data);
      setTeams(teamsRes.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch tasks");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        "/api/tasks",
        {
          ...formData,
          team_id: parseInt(formData.team_id),
        },
        { withCredentials: true },
      );

      setTasks([response.data.task, ...tasks]);
      setFormData({
        title: "",
        description: "",
        team_id: "",
        priority: "medium",
        status: "pending",
      });
      setShowModal(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await axios.delete(`/api/tasks/${taskId}`, { withCredentials: true });
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">📋 Tasks</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Create Task
        </button>
      </div>

      {/* Filters */}
      <div className="card flex gap-4 mb-8">
        <select
          value={filterTeamId}
          onChange={(e) => setFilterTeamId(e.target.value)}
          className="input"
        >
          <option value="">All Teams</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className="card">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-xl font-bold">{task.title}</h3>
                <p className="text-gray-600">{task.description}</p>
                <div className="flex gap-4 mt-2 text-sm text-gray-500">
                  <span>👥 {task.team_name}</span>
                  <span>
                    📅 {new Date(task.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 items-start">
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    task.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : task.status === "in_progress"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {task.status}
                </span>

                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    task.priority === "high"
                      ? "bg-red-100 text-red-800"
                      : task.priority === "medium"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                  }`}
                >
                  {task.priority}
                </span>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="btn-danger text-xs"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2 className="text-2xl font-bold mb-4">Create New Task</h2>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <input
                type="text"
                placeholder="Task title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="input"
                required
              />

              <textarea
                placeholder="Task description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="input"
                rows="3"
              />

              <select
                value={formData.team_id}
                onChange={(e) =>
                  setFormData({ ...formData, team_id: e.target.value })
                }
                className="input"
                required
              >
                <option value="">Select Team</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>

              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                className="input"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
