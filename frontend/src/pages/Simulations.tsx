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
}

const Simulations = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] =
    useState("");

  const [result, setResult] =
    useState<SimulationResult | null>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get("/services");

      setServices(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const getServiceName = (
    serviceId: string
  ) => {
    const service = services.find(
      (s) => s._id === serviceId
    );

    return service?.name || serviceId;
  };

  const runSimulation = async () => {
    try {
      const response = await api.post(
        "/simulations",
        {
          failedServiceId:
            selectedService,
        }
      );

      const simulation =
        response.data.data;

      setResult({
        failedServices:
          simulation.failedServices,
        impactedServices:
          simulation.impactedServices,
        dependencyPaths:
          simulation.dependencyPaths,
        affectedCount:
          simulation.affectedCount,
        dependencyDepth:
          simulation.dependencyDepth,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h1>Failure Simulation</h1>

      <select
        value={selectedService}
        onChange={(e) =>
          setSelectedService(
            e.target.value
          )
        }
      >
        <option value="">
          Select Service
        </option>

        {services.map((service) => (
          <option
            key={service._id}
            value={service._id}
          >
            {service.name}
          </option>
        ))}
      </select>

      <button
        onClick={runSimulation}
        disabled={!selectedService}
      >
        Simulate Failure
      </button>

      {result && (
        <div>
          <h2>
            Simulation Result
          </h2>

          <p>
            Affected Count:
            {" "}
            {result.affectedCount}
          </p>

          <p>
            Dependency Depth:
            {" "}
            {result.dependencyDepth}
          </p>

          <h3>
            Failed Services
          </h3>

          <ul>
            {result.failedServices.map(
              (serviceId) => (
                <li
                  key={serviceId}
                >
                  {getServiceName(
                    serviceId
                  )}
                </li>
              )
            )}
          </ul>

          <h3>
            Impacted Services
          </h3>

          <ul>
            {result.impactedServices.map(
              (serviceId) => (
                <li
                  key={serviceId}
                >
                  {getServiceName(
                    serviceId
                  )}
                </li>
              )
            )}
          </ul>

          <h3>
            Dependency Paths
          </h3>

          {result.dependencyPaths.map(
            (path, index) => (
              <p key={index}>
                {path
                  .map(
                    getServiceName
                  )
                  .join(" → ")}
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default Simulations;