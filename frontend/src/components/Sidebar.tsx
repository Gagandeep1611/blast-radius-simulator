import { NavLink } from "react-router-dom";

const Sidebar = () => {
    return (
        <aside>
            <h2>Blast Radius Simulator</h2>

            <nav>
                <ul>
                    <li>
                        <NavLink to="/">Dashboard</NavLink>
                    </li>

                    <li>
                        <NavLink to="/services">Services</NavLink>
                    </li>

                    <li>
                        <NavLink to="/dependencies">Dependencies</NavLink>
                    </li>

                    <li>
                        <NavLink to="/simulations">Simulations</NavLink>
                    </li>
                    <li>
                        <NavLink to="/history">History</NavLink>
                    </li>
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;