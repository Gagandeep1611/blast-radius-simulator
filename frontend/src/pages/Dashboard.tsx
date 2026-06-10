import { useEffect, useState } from "react";
import api from "../api/axios";
import ErrorMessage from "../components/Error";

interface Simulation {
  affectedCount: number;
  dependencyDepth: number;
  severityLevel: string;
  severityScore: number;
  createdAt: string;
}

const Dashboard = () => {
  // State
  const [totalServices, setTotalServices] = useState(0);
  const [totalDependencies, setTotalDependencies] = useState(0);
  const [totalSimulations, setTotalSimulations] = useState(0);
  const [latestSimulation, setLatestSimulation] = useState<Simulation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Helper
  const getSeverityClass = (severity: string) => {
    if (severity === "Critical") return "severity-critical";
    if (severity === "High") return "severity-high";
    if (severity === "Medium") return "severity-medium";
    return "severity-low";
  };

  // API function
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [servicesResponse, dependenciesResponse, simulationsResponse] = await Promise.all([
        api.get("/services"),
        api.get("/dependencies"),
        api.get("/simulations"),
      ]);

      setTotalServices(servicesResponse.data.count);
      setTotalDependencies(dependenciesResponse.data.count);
      setTotalSimulations(simulationsResponse.data.count);

      if (simulationsResponse.data.data.length > 0) {
        setLatestSimulation(simulationsResponse.data.data[0]);
      }
    } catch (fetchError) {
      console.error("Failed to load dashboard:", fetchError);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  // Effects
  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // Render
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="page-breadcrumb">Overview</p>
          <h1 className="page-title">Dashboard</h1>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="summary-grid">
        <div className="page-card">
          <h2>Total Services</h2>
          <p className="stat-value">{totalServices}</p>
        </div>

        <div className="page-card">
          <h2>Total Dependencies</h2>
          <p className="stat-value">{totalDependencies}</p>
        </div>

        <div className="page-card">
          <h2>Total Simulations</h2>
          <p className="stat-value">{totalSimulations}</p>
        </div>
      </div>

      {latestSimulation ? (
        <div className="page-card">
          <h2>Latest Simulation</h2>
          <div className="page-section">
            <div>
              <h3 className="subtle-text">Affected Count</h3>
              <p>{latestSimulation.affectedCount}</p>
            </div>
            <div>
              <h3 className="subtle-text">Dependency Depth</h3>
              <p>{latestSimulation.dependencyDepth}</p>
            </div>
            <div>
              <h3 className="subtle-text">Date</h3>
              <p>{new Date(latestSimulation.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <h3 className="subtle-text">Severity</h3>
              <span className={`severity-pill ${getSeverityClass(latestSimulation.severityLevel)}`}>
                {latestSimulation.severityLevel}
              </span>
            </div>
            <div>
              <h3 className="subtle-text">Severity Score</h3>
              <p>{latestSimulation.severityScore}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="page-card">
          <p>No simulations have been run yet.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
