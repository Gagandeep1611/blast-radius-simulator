import { NavLink } from "react-router-dom";

const navItems = [
  {
    path: "/",
    label: "Dashboard",
  },
  {
    path: "/services",
    label: "Services",
  },
  {
    path: "/dependencies",
    label: "Dependencies",
  },
  {
    path: "/simulations",
    label: "Simulations",
  },
  {
    path: "/history",
    label: "History",
  },
];

/**
 * Primary application navigation.
 */
const Sidebar = () => {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">
          Blast Radius
        </h1>

        <p className="sidebar-subtitle">
          Dependency Simulator
        </p>
      </div>

      <nav className="sidebar-nav">
        <ul className="sidebar-nav-list">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({
                  isActive,
                }) =>
                  `sidebar-link ${
                    isActive
                      ? "active"
                      : ""
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;