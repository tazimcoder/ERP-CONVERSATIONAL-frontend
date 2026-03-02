// src/components/Navbar.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        {/* Logo as round image */}
        <Link to="/" className="logo">
          <img
            src="https://spng.pngfind.com/pngs/s/424-4245934_erp-icon-transparent-hd-png-download.png"
            alt="ERP Logo"
            style={{
              height: "40px",
              width: "40px",
              borderRadius: "50%", // makes it round
              objectFit: "cover",
            }}
          />
        </Link>
      </div>

      <div className="navbar-right">
        <Link to="/">Home</Link>

        {!user ? (
          <Link to="/login">Login</Link>
        ) : (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <button onClick={logout} className="logout-btn">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
