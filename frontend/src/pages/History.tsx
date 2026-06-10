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
  const [simulations, setSimulations] = useState<
    Simulation[]
  >([]);
  const [selectedSimulation, setSelectedSimulation] =
    useState<Simulation | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  useEffect(() => {
    fetchSimulations();
    fetchServices();
  }, []);
  const [largestBlastRadius, setLargestBlastRadius] =
    useState(0);

  const [latestSimulation, setLatestSimulation] =
    useState<Simulation | null>(null);
  const getServiceName = (serviceId: string) => {
    const service = services.find(
      (s) => s._id === serviceId
    );

    return service?.name || serviceId;
  };
  const getServiceOwner = (
    serviceId: string
  ) => {
    const service = services.find(
      (s) => s._id === serviceId
    );

    return service?.owner || "Unknown";
  };
  const fetchServices = async () => {
    try {
      const response = await api.get("/services");
      setServices(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };
  const fetchSimulations = async () => {
    try {
      const response = await api.get(
        "/simulations"
      );

      const data = response.data.data;

      setSimulations(data);

      if (data.length > 0) {
        setLatestSimulation(data[0]);

        const largest =
          Math.max(
            ...data.map(
              (simulation: Simulation) =>
                simulation.affectedCount
            )
          );

        setLargestBlastRadius(largest);
      }
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <div>
      <h1>Simulation History</h1>
      <div>
        <h2>Simulation Summary</h2>

        <p>
          Total Simulations:{" "}
          {simulations.length}
        </p>

        <p>
          Largest Blast Radius:{" "}
          {largestBlastRadius} Services
        </p>

        <p>
          Most Recent Simulation:{" "}
          {latestSimulation
            ? new Date(
              latestSimulation.createdAt
            ).toLocaleString()
            : "N/A"}
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Failed Service</th>
            <th>Owner</th>
            <th>Impacted Services</th>
            <th>Affected Count</th>
            <th>Dependency Depth</th>
            <th>Actions</th>
            <th>Severity</th>
            <th>Score</th>
          </tr>
        </thead>

        <tbody>
          {simulations.map(
            (simulation) => (
              <tr key={simulation._id}>
                <td>
                  {new Date(
                    simulation.createdAt
                  ).toLocaleString()}
                </td>

                <td>
                  {simulation.failedServices
                    .map(getServiceName)
                    .join(", ")}
                </td>
                <td>
                  {simulation.failedServices
                    .map(getServiceOwner)
                    .join(", ")}
                </td>
                <td>
                  {
                    simulation
                      .impactedServices
                      .length
                  }
                </td>

                <td>
                  {
                    simulation
                      .affectedCount
                  }
                </td>

                <td>
                  {
                    simulation
                      .dependencyDepth
                  }
                </td>
                <td>
                  <button
                    onClick={() =>
                      setSelectedSimulation(simulation)
                    }
                  >
                    View
                  </button>
                </td>
                <td>
                  {simulation.severityLevel}
                </td>

                <td>
                  {simulation.severityScore}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
      {selectedSimulation && (
        <div>
          <h2>Simulation Details</h2>

          <p>
            Failed Services:
            {" "}
            {selectedSimulation.failedServices
              .map(getServiceName)
              .join(", ")}
          </p>

          <p>
            Impacted Services:
            {selectedSimulation.impactedServices
              .map(getServiceName)
              .join(", ")}
          </p>

          <h3>Dependency Paths</h3>

          {selectedSimulation.dependencyPaths.map(
            (path, index) => (
              <p key={index}>
                {path
                  .map(getServiceName)
                  .join(" → ")}
              </p>
            )
          )}
          <h3>Severity</h3>

          <p>
            Level:
            {" "}
            {selectedSimulation.severityLevel}
          </p>

          <p>
            Score:
            {" "}
            {selectedSimulation.severityScore}
          </p>
        </div>
      )}
    </div>
  );
};

export default History;