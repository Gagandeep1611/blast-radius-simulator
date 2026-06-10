import { useEffect, useState } from "react";
import api from "../api/axios";

const Dashboard = () => {
  const [totalServices, setTotalServices] =
    useState(0);

  const [totalDependencies, setTotalDependencies] =
    useState(0);

  const [totalSimulations, setTotalSimulations] =
    useState(0);

  const [latestSimulation, setLatestSimulation] =
    useState<any>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [
        servicesResponse,
        dependenciesResponse,
        simulationsResponse,
      ] = await Promise.all([
        api.get("/services"),
        api.get("/dependencies"),
        api.get("/simulations"),
      ]);

      setTotalServices(
        servicesResponse.data.count
      );

      setTotalDependencies(
        dependenciesResponse.data.count
      );

      setTotalSimulations(
        simulationsResponse.data.count
      );

      if (
        simulationsResponse.data.data.length >
        0
      ) {
        setLatestSimulation(
          simulationsResponse.data.data[0]
        );
      }
    } catch (error) {
      console.error(error);
    }
  };
  const getSeverityColor = (
    severity: string
  ) => {
    switch (severity) {
      case "Critical":
        return "red";

      case "High":
        return "orange";

      case "Medium":
        return "gold";

      default:
        return "green";
    }
  };
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="page-breadcrumb">Overview</p>
          <h1 className="page-title">Dashboard</h1>
        </div>
      </div>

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

      {latestSimulation && (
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
              <span
                className={`severity-pill ${
                  latestSimulation.severityLevel === "Critical"
                    ? "severity-critical"
                    : latestSimulation.severityLevel === "High"
                    ? "severity-high"
                    : latestSimulation.severityLevel === "Medium"
                    ? "severity-medium"
                    : "severity-low"
                }`}
              >
                {latestSimulation.severityLevel}
              </span>
            </div>
            <div>
              <h3 className="subtle-text">Severity Score</h3>
              <p>{latestSimulation.severityScore}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;