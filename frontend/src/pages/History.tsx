import { useEffect, useState } from "react";
import api from "../api/axios";

interface Service {
  _id: string;
  name: string;
  owner: string;
}

interface Simulation {
  _id: string;
  failedServices: string[];
  impactedServices: string[];
  dependencyPaths: string[][];
  affectedCount: number;
  dependencyDepth: number;
  severityScore: number;
  severityLevel: string;
  createdAt: string;
}

const History = () => {
  // State
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [selectedSimulation, setSelectedSimulation] = useState<Simulation | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [largestBlastRadius, setLargestBlastRadius] = useState(0);
  const [latestSimulation, setLatestSimulation] = useState<Simulation | null>(null);

  // Helpers
  const getServiceName = (serviceId: string) => {
    const service = services.find((s) => s._id === serviceId);
    return service?.name || serviceId;
  };

  const getServiceOwner = (serviceId: string) => {
    const service = services.find((s) => s._id === serviceId);
    return service?.owner || "Unknown";
  };

  const getSeverityClass = (severity: string) => {
    if (severity === "Critical") return "severity-critical";
    if (severity === "High") return "severity-high";
    if (severity === "Medium") return "severity-medium";
    return "severity-low";
  };

  // API functions
  const fetchServices = async () => {
    try {
      const response = await api.get("/services");
      setServices(response.data.data);
    } catch (fetchError) {
      console.error("Failed to fetch services:", fetchError);
    }
  };

  const fetchSimulations = async () => {
    try {
      const response = await api.get("/simulations");
      const data: Simulation[] = response.data.data;
      setSimulations(data);

      if (data.length > 0) {
        setLatestSimulation(data[0]);
        const largest = Math.max(...data.map((simulation: Simulation) => simulation.affectedCount));
        setLargestBlastRadius(largest);
      }
    } catch (fetchError) {
      console.error("Failed to fetch simulations:", fetchError);
    }
  };

  // Effects
  useEffect(() => {
    fetchServices();
    fetchSimulations();
  }, []);

  // Render
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="page-breadcrumb">History</p>
          <h1 className="page-title">Simulation History</h1>
        </div>
      </div>

      <div className="page-grid">
        <div className="page-card">
          <h2>Simulation Summary</h2>
          <div className="page-section">
            <p>Total Simulations: {simulations.length}</p>
            <p>Largest Blast Radius: {largestBlastRadius} services</p>
            <p>Most Recent Simulation: {latestSimulation ? new Date(latestSimulation.createdAt).toLocaleString() : "N/A"}</p>
          </div>
        </div>

        {selectedSimulation && (
          <div className="page-card">
            <h2>Selected Simulation</h2>
            <div className="page-section">
              <p>
                <strong>Failed Services:</strong> {selectedSimulation.failedServices.map(getServiceName).join(", ")}
              </p>
              <p>
                <strong>Impacted Services:</strong> {selectedSimulation.impactedServices.map(getServiceName).join(", ")}
              </p>
              <div>
                <h3 className="subtle-text">Dependency Paths</h3>
                <div className="detail-list">
                  {selectedSimulation.dependencyPaths.map((path, index) => (
                    <li key={index}>{path.map(getServiceName).join(" → ")}</li>
                  ))}
                </div>
              </div>
              <div className="page-controls">
                <span className={`severity-pill ${getSeverityClass(selectedSimulation.severityLevel)}`}>
                  {selectedSimulation.severityLevel}
                </span>
                <span>Score: {selectedSimulation.severityScore}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="page-card">
        <h2>All Simulations</h2>
        <table className="page-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Failed Service</th>
              <th>Owner</th>
              <th>Impacted</th>
              <th>Affected</th>
              <th>Depth</th>
              <th>Actions</th>
              <th>Severity</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {simulations.map((simulation) => (
              <tr key={simulation._id}>
                <td>{new Date(simulation.createdAt).toLocaleString()}</td>
                <td>{simulation.failedServices.map(getServiceName).join(", ")}</td>
                <td>{simulation.failedServices.map(getServiceOwner).join(", ")}</td>
                <td>{simulation.impactedServices.length}</td>
                <td>{simulation.affectedCount}</td>
                <td>{simulation.dependencyDepth}</td>
                <td>
                  <button className="page-button" onClick={() => setSelectedSimulation(simulation)}>
                    View
                  </button>
                </td>
                <td>{simulation.severityLevel}</td>
                <td>{simulation.severityScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default History;
