import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { PawLogo, Menu, Close } from './Icons.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="Sarasota Coyote Sightings home">
          <PawLogo />
          <span>
            Sarasota
            <br />
            Coyote Sightings
          </span>
        </Link>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <Close /> : <Menu />}
        </button>
        <nav id="site-nav" className={`site-nav${open ? ' open' : ''}`} aria-label="Main">
          <NavLink to="/about">About</NavLink>
          <NavLink to="/map">Interactive Map</NavLink>
          <NavLink to="/recent">Recent Reports</NavLink>
          <NavLink to="/living-with-coyotes">Living with Coyotes FAQ</NavLink>
          <Link to="/report" className="btn btn--accent">
            Report a Sighting
          </Link>
        </nav>
      </div>
    </header>
  );
}
