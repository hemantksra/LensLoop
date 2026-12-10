import { useState } from "react";

// This component displays the top navigation bar for logged-in users.
function Navbar({ activePage, onNavigate, onLogout, currentUser }) {
  // Controls whether the mobile hamburger menu is open or closed.
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Navigates to a page and closes the mobile menu.
  function handleNavClick(page) {
    setIsMenuOpen(false);
    onNavigate(page);
  }

  // Logs out the user and closes the mobile menu.
  function handleLogoutClick() {
    setIsMenuOpen(false);
    onLogout();
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-top">
          {/* Application brand logo and name */}
          <button
            type="button"
            className="brand-button"
            onClick={() => handleNavClick("home")}
          >
            <span className="brand-name">LensLoop</span>
            <span className="brand-tagline">A community through the lens.</span>
          </button>

          {/* Hamburger button shown on small/mobile screens */}
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Navigation links to switch between views */}
        <nav
          className={`nav-links ${isMenuOpen ? "open" : ""}`}
          aria-label="Main navigation"
        >
          <button
            type="button"
            className={`nav-button ${activePage === "home" ? "active" : ""}`}
            onClick={() => handleNavClick("home")}
          >
            Home
          </button>

          <button
            type="button"
            className={`nav-button ${activePage === "create" ? "active" : ""}`}
            onClick={() => handleNavClick("create")}
          >
            Create Post
          </button>

          <button
            type="button"
            className={`nav-button ${activePage === "profile" ? "active" : ""}`}
            onClick={() => handleNavClick("profile")}
          >
            My Profile (@{currentUser.username})
          </button>

          <button
            type="button"
            className="nav-button logout-button"
            onClick={handleLogoutClick}
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
