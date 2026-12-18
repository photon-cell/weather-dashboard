import { CloudSun, MapPin } from "lucide-react";

function Navbar({ onLocationClick, loading }) {
  return (
    <nav className="navbar">
      <div className="logo">
        <CloudSun size={30} />
        <span>Weatherly</span>
      </div>

      <div className="nav-right">
        <span className="live-status">
          <span className="status-dot"></span>
          Live Weather
        </span>

        <button
          className="location-btn"
          onClick={onLocationClick}
          disabled={loading}
        >
          <MapPin size={16} />
          {loading ? "Loading..." : "My Location"}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;