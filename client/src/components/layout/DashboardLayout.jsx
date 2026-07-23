import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiHome, FiUsers, FiInbox, FiTag, FiBarChart2, FiFileText,
  FiSettings, FiLogOut, FiHeart, FiPlusCircle, FiImage, FiStar,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const NAV_BY_ROLE = {
  superadmin: [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/dashboard/properties', label: 'Property Approvals', icon: FiHome },
    { to: '/dashboard/users', label: 'User Management', icon: FiUsers },
    { to: '/dashboard/packages', label: 'Packages', icon: FiTag },
    { to: '/dashboard/ads', label: 'Advertisements', icon: FiImage },
    { to: '/dashboard/cms', label: 'CMS & Blog', icon: FiFileText },
    { to: '/dashboard/reports', label: 'Reports', icon: FiBarChart2 },
  ],
  owner: [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/dashboard/my-listings', label: 'My Listings', icon: FiHome },
    { to: '/dashboard/add-property', label: 'Add Property', icon: FiPlusCircle },
    { to: '/dashboard/leads', label: 'Leads & Enquiries', icon: FiInbox },
    { to: '/dashboard/subscription', label: 'Subscription', icon: FiTag },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: FiSettings },
  ],
  agent: [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/dashboard/my-listings', label: 'My Listings', icon: FiHome },
    { to: '/dashboard/add-property', label: 'Add Property', icon: FiPlusCircle },
    { to: '/dashboard/leads', label: 'Leads & Enquiries', icon: FiInbox },
    { to: '/dashboard/reviews', label: 'Reviews', icon: FiStar },
    { to: '/dashboard/subscription', label: 'Subscription', icon: FiTag },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: FiSettings },
  ],
  builder: [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/dashboard/my-listings', label: 'My Projects', icon: FiHome },
    { to: '/dashboard/add-property', label: 'Add Project', icon: FiPlusCircle },
    { to: '/dashboard/leads', label: 'Leads & Enquiries', icon: FiInbox },
    { to: '/dashboard/reviews', label: 'Reviews', icon: FiStar },
    { to: '/dashboard/subscription', label: 'Subscription', icon: FiTag },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: FiSettings },
  ],
  customer: [
    { to: '/dashboard', label: 'Overview', icon: FiGrid, end: true },
    { to: '/wishlist', label: 'Saved Properties', icon: FiHeart },
    { to: '/dashboard/enquiries', label: 'My Enquiries', icon: FiInbox },
    { to: '/dashboard/profile', label: 'Profile Settings', icon: FiSettings },
  ],
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV_BY_ROLE[user?.role] || [];

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-ink/8 bg-white px-4 py-6 lg:flex">
          <Link to="/" className="mb-8 flex items-center gap-2 px-2 font-display text-lg font-semibold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-brass">E</span>
            Esteva
          </Link>

          <div className="mb-6 flex items-center gap-3 rounded-lg bg-ink/[0.03] px-3 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brass/20 font-display text-ink">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
              <p className="truncate text-xs capitalize text-charcoal/50">{user?.role}</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-ink text-paper' : 'text-charcoal/70 hover:bg-ink/5'
                  }`
                }
              >
                <item.icon size={17} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={() => { logout(); navigate('/'); }}
            className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-danger hover:bg-danger/5"
          >
            <FiLogOut size={17} />
            Sign out
          </button>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
