import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthProvider";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const token = localStorage.getItem("access_token");
  const storedRole = localStorage.getItem("role");
  let role = null;
  try {
    const parsed = storedRole ? JSON.parse(storedRole) : null;
    role = Array.isArray(parsed) ? parsed[0] : parsed;
  } catch {
    role = null;
  }

  const getDashboardPath = () => {
    if (role === "Donor") return "/donor";
    if (role === "Receiver") return "/receiver";
    if (role === "Rider") return "/rider";
    if (role === "Admin") return "/admin";
    return "/login";
  };

  const handleLogout = () => {
    if (logout) logout();
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Left: Logo */}
          <Link to="/" className="flex items-center gap-2">
            {/* <div className="h-9 w-9 rounded-lg bg-green-500 flex items-center justify-center text-white font-bold text-lg shadow">
              F
            </div> */}
            <img src="/public/logo.jpeg" alt="Food Donation Logo" className="h-11 w-11 object-contain rounded-xl shadow-sm"/>
            <span className="text-xl font-bold text-gray-800">
              Food Donation
            </span>
          </Link>

          {/* Center: Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-gray-700 hover:text-green-600 font-medium transition">
              Home
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-green-600 font-medium transition">
              About
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-green-600 font-medium transition">
              Contact
            </Link>
          </div>

          {/* Right: Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {token ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-lg transition shadow-sm"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-red-500 hover:text-red-600 font-semibold px-3 py-2 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-green-600 font-semibold px-4 py-2 transition"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-lg transition shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-gray-700 text-2xl"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3 shadow-lg">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block text-gray-700 font-medium">
            Home
          </Link>
          <a href="#about" onClick={() => setMenuOpen(false)} className="block text-gray-700 font-medium">
            About
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)} className="block text-gray-700 font-medium">
            Contact
          </a>

          <div className="pt-2 border-t flex flex-col gap-2">
            {token ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMenuOpen(false)}
                  className="bg-green-500 text-white text-center font-semibold px-4 py-2 rounded-lg"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="text-red-500 font-semibold py-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-gray-700 font-semibold py-2 text-center"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="bg-green-500 text-white text-center font-semibold px-4 py-2 rounded-lg"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;