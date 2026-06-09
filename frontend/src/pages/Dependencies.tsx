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

  const [selectedService, setSelectedService] =
    useState("");

  const [failedServices, setFailedServices] =
    useState<string[]>([]);

  const [impactedServices, setImpactedServices] =
    useState<string[]>([]);

  const [blastRadius, setBlastRadius] =
    useState<any>(null);

  useEffect(() => {
    fetchGraph();
  }, []);

  useEffect(() => {
    updateNodeColors();
  }, [failedServices, impactedServices]);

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
          border: "1px solid black",
        },
      }))
    );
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

      {blastRadius && (
        <div>
          <h3>Blast Radius</h3>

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