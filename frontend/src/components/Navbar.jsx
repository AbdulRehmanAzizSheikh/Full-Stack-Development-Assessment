import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
      onLogout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-bold">
            🎯 Task Manager
          </Link>
          <div className="flex gap-6">
            <Link to="/dashboard" className="hover:text-blue-200">
              Dashboard
            </Link>
            <Link to="/teams" className="hover:text-blue-200">
              Teams
            </Link>
            <Link to="/tasks" className="hover:text-blue-200">
              Tasks
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
