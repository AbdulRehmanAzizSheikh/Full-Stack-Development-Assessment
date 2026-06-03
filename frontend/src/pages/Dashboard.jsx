import { useState, useEffect } from "react";
import axios from "axios";

function Dashboard({ user }) {
  const [teams, setTeams] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [teamsRes, tasksRes] = await Promise.all([
        axios.get("/api/teams", { withCredentials: true }),
        axios.get("/api/tasks", { withCredentials: true }),
      ]);

      setTeams(teamsRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <p>Loading...</p>
      </div>
    );
  }

  // Get pending and in-progress tasks
  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold mb-8">
        Welcome back, {user?.name}! 👋
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="text-gray-600 text-sm font-semibold">Teams</div>
          <div className="text-3xl font-bold text-blue-600">{teams.length}</div>
        </div>

        <div className="card">
          <div className="text-gray-600 text-sm font-semibold">Total Tasks</div>
          <div className="text-3xl font-bold text-purple-600">
            {tasks.length}
          </div>
        </div>

        <div className="card">
          <div className="text-gray-600 text-sm font-semibold">Pending</div>
          <div className="text-3xl font-bold text-orange-600">
            {pendingTasks.length}
          </div>
        </div>

        <div className="card">
          <div className="text-gray-600 text-sm font-semibold">Completed</div>
          <div className="text-3xl font-bold text-green-600">
            {completedTasks.length}
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">📋 Your Tasks</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="card p-4 mb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="text-sm text-gray-600">{task.team_name}</p>
                  </div>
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
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">👥 Your Teams</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {teams.map((team) => (
              <div key={team.id} className="card p-4 mb-2">
                <h3 className="font-semibold">{team.name}</h3>
                <p className="text-sm text-gray-600">
                  {team.description || "No description"}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Created {new Date(team.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
