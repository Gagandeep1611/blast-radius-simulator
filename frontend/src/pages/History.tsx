import { useEffect, useState } from "react";
import api from "../api/axios";


interface Service {
  _id: string;
  name: string;
}

interface Simulation {
  _id: string;
  failedServices: string[];
  impactedServices: string[];
  dependencyPaths: string[][];
  affectedCount: number;
  dependencyDepth: number;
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
  const getServiceName = (serviceId: string) => {
    const service = services.find(
      (s) => s._id === serviceId
    );

    return service?.name || serviceId;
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

      setSimulations(
        response.data.data
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h1>Simulation History</h1>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Failed Services</th>
            <th>Impacted Services</th>
            <th>Affected Count</th>
            <th>Dependency Depth</th>
            <th>Actions</th>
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
                  {
                    simulation
                      .failedServices
                      .length
                  }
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
        </div>
      )}
    </div>
  );
};

export default History;