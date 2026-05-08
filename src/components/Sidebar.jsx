import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⚡', end: true },
  { to: '/tenants', label: 'Tenants', icon: '👥' },
  { to: '/meter-reading', label: 'Meter Reading', icon: '🔌' },
  { to: '/billing', label: 'Billing & Payments', icon: '💰' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">⚡</span>
        <h1>BH Billing</h1>
        <span>Electricity Submeter System</span>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-label">Menu</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}