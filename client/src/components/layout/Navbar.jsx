import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiHeart, FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/properties?listingType=sell', label: 'Buy' },
  { to: '/properties?listingType=rent', label: 'Rent' },
  { to: '/agents', label: 'Agents' },
  { to: '/builders', label: 'Builders' },
  { to: '/blog', label: 'Insights' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-brass">E</span>
          Esteva
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.label} to={link.to} className="text-sm font-medium text-charcoal/80 transition hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link to="/wishlist" className="rounded-full p-2 text-charcoal/70 hover:bg-ink/5 hover:text-ink" aria-label="Wishlist">
                <FiHeart size={18} />
              </Link>
              <Link to="/dashboard" className="rounded-full p-2 text-charcoal/70 hover:bg-ink/5 hover:text-ink" aria-label="Dashboard">
                <FiUser size={18} />
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn-outline !py-2 !px-4 text-xs">Sign out</button>
              <Link to="/list-property" className="btn-accent !py-2 !px-4 text-xs">Post Property</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-charcoal/80 hover:text-ink">Sign in</Link>
              <Link to="/register" className="btn-accent !py-2 !px-4 text-xs">Post Property Free</Link>
            </>
          )}
        </div>

        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink/8 bg-paper px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.to} onClick={() => setOpen(false)} className="text-sm font-medium text-charcoal/80">
                {link.label}
              </Link>
            ))}
            <hr className="border-ink/10" />
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium">My Dashboard</Link>
                <Link to="/wishlist" onClick={() => setOpen(false)} className="text-sm font-medium">Wishlist</Link>
                <button onClick={() => { logout(); setOpen(false); navigate('/'); }} className="text-left text-sm font-medium text-danger">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium">Sign in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-accent w-full">Post Property Free</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
