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

  return (
    <div>
      <h1>Dashboard</h1>

      <div>
        <h2>Total Services</h2>
        <p>{totalServices}</p>
      </div>

      <div>
        <h2>Total Dependencies</h2>
        <p>{totalDependencies}</p>
      </div>

      <div>
        <h2>Total Simulations</h2>
        <p>{totalSimulations}</p>
      </div>

      {latestSimulation && (
        <div>
          <h2>Latest Simulation</h2>

          <p>
            Affected Count:
            {" "}
            {
              latestSimulation.affectedCount
            }
          </p>

          <p>
            Dependency Depth:
            {" "}
            {
              latestSimulation.dependencyDepth
            }
          </p>

          <p>
            Date:
            {" "}
            {new Date(
              latestSimulation.createdAt
            ).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;