import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <span className="logo-icon">🍕</span>
          <span className="logo-text">FoodExpress</span>
        </Link>

        <div className="navbar-hamburger" onClick={toggleMobileMenu}>
          <span className={isMobileMenuOpen ? 'bar open' : 'bar'}></span>
          <span className={isMobileMenuOpen ? 'bar open' : 'bar'}></span>
          <span className={isMobileMenuOpen ? 'bar open' : 'bar'}></span>
        </div>

        <ul className={isMobileMenuOpen ? 'navbar-menu active' : 'navbar-menu'}>
          <li className="navbar-item">
            <Link
              to="/"
              className={location.pathname === '/' ? 'navbar-link active' : 'navbar-link'}
              onClick={closeMobileMenu}
            >
              Home
            </Link>
          </li>
          <li className="navbar-item">
            <Link
              to="/orders"
              className={location.pathname === '/orders' ? 'navbar-link active' : 'navbar-link'}
              onClick={closeMobileMenu}
            >
              Orders
            </Link>
          </li>
          <li className="navbar-item">
            <Link
              to="/soap"
              className={location.pathname === '/soap' ? 'navbar-link active' : 'navbar-link'}
              onClick={closeMobileMenu}
            >
              SOAP Demo
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
