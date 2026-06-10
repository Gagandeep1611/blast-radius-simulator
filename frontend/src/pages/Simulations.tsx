import { useEffect, useState } from "react";
import api from "../api/axios";

interface Service {
  _id: string;
  name: string;
}

interface SimulationResult {
  failedServices: string[];
  impactedServices: string[];
  dependencyPaths: string[][];
  affectedCount: number;
  dependencyDepth: number;
  severityScore: number;
  severityLevel: string;
}

const Simulations = () => {
  // State
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState("");
  const [result, setResult] = useState<SimulationResult | null>(null);

  // Helpers
  const getServiceName = (serviceId: string) => {
    const service = services.find((s) => s._id === serviceId);
    return service?.name || serviceId;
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

  const runSimulation = async () => {
    try {
      const response = await api.post("/simulations", {
        failedServiceId: selectedService,
      });

      const simulation = response.data.data;
      setResult({
        failedServices: simulation.failedServices,
        impactedServices: simulation.impactedServices,
        dependencyPaths: simulation.dependencyPaths,
        affectedCount: simulation.affectedCount,
        dependencyDepth: simulation.dependencyDepth,
        severityScore: simulation.severityScore,
        severityLevel: simulation.severityLevel,
      });
    } catch (fetchError) {
      console.error("Failed to run simulation:", fetchError);
    }
  };

  // Effects
  useEffect(() => {
    fetchServices();
  }, []);

  // Render
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="page-breadcrumb">Simulation</p>
          <h1 className="page-title">Failure Simulation</h1>
        </div>
      </div>

      <div className="page-card page-controls">
        <select
          className="page-select"
          value={selectedService}
          onChange={(e) => setSelectedService(e.target.value)}
        >
          <option value="">Select Service</option>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name}
            </option>
          ))}
        </select>

        <button className="page-button" onClick={runSimulation} disabled={!selectedService}>
          Simulate Failure
        </button>
      </div>

      {result && (
        <div className="page-card">
          <h2>Simulation Analysis</h2>
          <div className="page-grid">
            <div>
              <h3 className="subtle-text">Failure Source</h3>
              <p>{result.failedServices.map(getServiceName).join(", ")}</p>
            </div>

            <div>
              <h3 className="subtle-text">Blast Radius</h3>
              <p>Affected Services: {result.affectedCount}</p>
              <p>Dependency Depth: {result.dependencyDepth}</p>
            </div>

            <div>
              <h3 className="subtle-text">Impacted Services</h3>
              <ul className="detail-list">
                {result.impactedServices.map((serviceId) => (
                  <li key={serviceId}>{getServiceName(serviceId)}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="subtle-text">Severity</h3>
              <span className={`severity-pill ${getSeverityClass(result.severityLevel)}`}>
                {result.severityLevel}
              </span>
              <p>Score: {result.severityScore}</p>
            </div>

            <div>
              <h3 className="subtle-text">Dependency Chains</h3>
              <div className="detail-list">
                {result.dependencyPaths.map((path, index) => (
                  <li key={index}>{path.map(getServiceName).join(" → ")}</li>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Simulations;
