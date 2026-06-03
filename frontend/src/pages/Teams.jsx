import { useState, useEffect } from "react";
import axios from "axios";

function Teams() {
  const [teams, setTeams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await axios.get("/api/teams", { withCredentials: true });
      setTeams(response.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch teams");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("/api/teams", formData, {
        withCredentials: true,
      });

      setTeams([response.data.team, ...teams]);
      setFormData({ name: "", description: "" });
      setShowModal(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create team");
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;

    try {
      await axios.delete(`/api/teams/${teamId}`, { withCredentials: true });
      setTeams(teams.filter((t) => t.id !== teamId));
    } catch (err) {
      setError("Failed to delete team");
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <p>Loading teams...</p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">👥 Teams</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Create Team
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teams.map((team) => (
          <div key={team.id} className="card">
            <h3 className="text-xl font-bold mb-2">{team.name}</h3>
            <p className="text-gray-600 mb-4">
              {team.description || "No description"}
            </p>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1 text-sm">View</button>
              <button
                onClick={() => handleDeleteTeam(team.id)}
                className="btn-danger text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2 className="text-2xl font-bold mb-4">Create New Team</h2>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <input
                type="text"
                placeholder="Team name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="input"
                required
              />

              <textarea
                placeholder="Team description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="input"
                rows="3"
              />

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

export default Teams;
