import { useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
} from "reactflow";

import type {
  Edge,
  Node,
} from "reactflow";

import "reactflow/dist/style.css";

import api from "../api/axios";

interface Service {
  _id: string;
  name: string;
  owner: string;
  criticality: number;
  status: string;
}

const Dependencies = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [sourceServiceId, setSourceServiceId] =
    useState("");

  const [targetServiceId, setTargetServiceId] =
    useState("");

  const [selectedService, setSelectedService] =
    useState("");

  const [failedServices, setFailedServices] =
    useState<string[]>([]);

  const [impactedServices, setImpactedServices] =
    useState<string[]>([]);

  const [blastRadius, setBlastRadius] =
    useState<any>(null);

  const [dependencyPaths, setDependencyPaths] =
    useState<string[][]>([]);

  const [selectedPath, setSelectedPath] =
    useState<string>("");
  const [dependencies, setDependencies] =
    useState<any[]>([]);

  const selectedPathNodes =
    selectedPath
      ? selectedPath.split(",")
      : [];
  useEffect(() => {
    fetchGraph();
  }, []);

  useEffect(() => {
    updateNodeColors();
  }, [
    failedServices,
    impactedServices,
    selectedPath,
  ]);

  const updateNodeColors = () => {
    setNodes((prevNodes) =>
      prevNodes.map((node) => ({
        ...node,

        style: {
          background: failedServices.includes(node.id)
            ? "#ef4444"
            : impactedServices.includes(node.id)
              ? "#f59e0b"
              : "#22c55e",

          color: "white",
          border: selectedPathNodes.includes(node.id)
            ? "4px solid blue"
            : "1px solid black",
        },
      }))
    );
  };
  const createDependency = async () => {
    try {
      await api.post("/dependencies", {
        sourceServiceId,
        targetServiceId,
      });

      setSourceServiceId("");
      setTargetServiceId("");

      fetchGraph();
    } catch (error) {
      console.error(error);
    }
  };
  const fetchGraph = async () => {
    try {
      const servicesResponse =
        await api.get("/services");

      const dependenciesResponse =
        await api.get("/dependencies");

      const servicesData =
        servicesResponse.data.data;

      const dependencies =
        dependenciesResponse.data.data;

      const generatedNodes: Node[] =
        servicesData.map(
          (service: Service, index: number) => ({
            id: service._id,

            data: {
              label: service.name,
            },

            position: {
              x: (index % 4) * 250,
              y:
                Math.floor(index / 4) *
                150,
            },

            style: {
              background: "#22c55e",
              color: "white",
              border: "1px solid black",
            },
          })
        );

      const generatedEdges: Edge[] =
        dependencies.map(
          (dependency: any) => ({
            id: dependency._id,

            source:
              dependency.sourceServiceId
                ._id,

            target:
              dependency.targetServiceId
                ._id,
          })
        );

      setServices(servicesData);
      setNodes(generatedNodes);
      setEdges(generatedEdges);
      setDependencies(dependencies);
    } catch (error) {
      console.error(error);
    }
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

      setFailedServices(
        simulation.failedServices
      );

      setImpactedServices(
        simulation.impactedServices
      );

      setBlastRadius(
        response.data.blastRadius
      );
      setDependencyPaths(
        simulation.dependencyPaths
      );
    } catch (error) {
      console.error(error);
    }
  };
  const getServiceName = (serviceId: string) => {
    const service = services.find(
      (s) => s._id === serviceId
    );

    return service?.name || serviceId;
  };

  const deleteDependency = async (
    dependencyId: string
  ) => {
    try {
      await api.delete(
        `/dependencies/${dependencyId}`
      );

      fetchGraph();
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <div style={{ height: "80vh" }}>
      <h1>Dependencies Graph</h1>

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
      {selectedPath && (
        <div>
          <h4>Dependency Chain</h4>

          <p>
            {selectedPath
              .split(",")
              .map(getServiceName)
              .join(" → ")}
          </p>
        </div>
      )}
      {blastRadius && (
        <div>
          <h3>Blast Radius</h3>
          <select
            value={selectedPath}
            onChange={(e) =>
              setSelectedPath(e.target.value)
            }
          >
            <option value="">
              Select Impacted Service
            </option>

            {dependencyPaths.map((path) => (
              <option
                key={path.join("-")}
                value={path.join(",")}
              >
                {getServiceName(
                  path[path.length - 1]
                )}
              </option>
            ))}
          </select>
          <p>
            Affected Services:{" "}
            {
              blastRadius.affectedCount
            }
          </p>

          <p>
            Dependency Depth:{" "}
            {
              blastRadius.dependencyDepth
            }
          </p>
        </div>
      )}

      <div
        style={{
          height: "70vh",
          marginTop: "20px",
        }}
      >
        <h3>Create Dependency</h3>

        <select
          value={sourceServiceId}
          onChange={(e) =>
            setSourceServiceId(e.target.value)
          }
        >
          <option value="">
            Source Service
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

        <select
          value={targetServiceId}
          onChange={(e) =>
            setTargetServiceId(e.target.value)
          }
        >
          <option value="">
            Target Service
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
          onClick={createDependency}
          disabled={
            !sourceServiceId ||
            !targetServiceId
          }
        >
          Create Dependency
        </button>
        <h3>Dependencies</h3>

        <ul>
          {dependencies.map((dependency) => (
            <li key={dependency._id}>
              {dependency.sourceServiceId.name}
              {" → "}
              {dependency.targetServiceId.name}

              <button
                onClick={() =>
                  deleteDependency(
                    dependency._id
                  )
                }
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};

export default Dependencies;