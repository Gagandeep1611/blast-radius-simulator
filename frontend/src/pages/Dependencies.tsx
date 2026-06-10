import { useEffect, useState } from "react";
import ReactFlow, { Background, Controls } from "reactflow";
import { applyNodeChanges} from "reactflow";
import type { Edge, Node , NodeChange } from "reactflow";
import "reactflow/dist/style.css";
import api from "../api/axios";

interface Service {
  _id: string;
  name: string;
  owner: string;
  criticality: number;
  status: string;
}

interface BlastRadius {
  affectedCount: number;
  dependencyDepth: number;
  severityScore?: number;
  severityLevel?: string;
}

interface Dependency {
  _id: string;
  sourceServiceId: {
    _id: string;
    name: string;
  };
  targetServiceId: {
    _id: string;
    name: string;
  };
}

const Dependencies = () => {
  // Component state
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [sourceServiceId, setSourceServiceId] = useState<string>("");
  const [targetServiceId, setTargetServiceId] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const [failedServices, setFailedServices] = useState<string[]>([]);
  const [impactedServices, setImpactedServices] = useState<string[]>([]);
  const [blastRadius, setBlastRadius] = useState<BlastRadius | null>(null);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [dependencyPaths, setDependencyPaths] = useState<string[][]>([]);
  const [selectedPath, setSelectedPath] = useState<string>("");

  // Derived state
  const selectedPathNodes = selectedPath ? selectedPath.split(",") : [];

  // Helpers
  const getServiceName = (serviceId: string) => {
    const service = services.find((s) => s._id === serviceId);
    return service?.name || serviceId;
  };

  // Graph functions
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
          border: selectedPathNodes.includes(node.id) ? "4px solid blue" : "1px solid black",
        },
      }))
    );
  };

  // API functions
  const fetchGraph = async () => {
    try {
      const [servicesResponse, dependenciesResponse] = await Promise.all([
        api.get("/services"),
        api.get("/dependencies"),
      ]);

      const servicesData = servicesResponse.data.data;
      const dependencyData = dependenciesResponse.data.data;

      const generatedNodes: Node[] = servicesData.map((service: Service, index: number) => ({
        id: service._id,
        data: { label: service.name },
        position: {
          x: (index % 4) * 250,
          y: Math.floor(index / 4) * 150,
        },
        style: {
          background: "#22c55e",
          color: "white",
          border: "1px solid black",
        },
      }));

      const generatedEdges: Edge[] = dependencyData.map((dependency: any) => ({
        id: dependency._id,
        source: dependency.sourceServiceId._id,
        target: dependency.targetServiceId._id,
      }));

      setServices(servicesData);
      setNodes(generatedNodes);
      setEdges(generatedEdges);
      setDependencies(dependencyData);
    } catch (error) {
      console.error(error);
      setError("Failed to load dependency graph.");
    }
  };

  const createDependency = async () => {
    try {
      setError("");
      setSuccess("");

      await api.post("/dependencies", {
        sourceServiceId,
        targetServiceId,
      });

      setSuccess("Dependency created successfully.");
      setSourceServiceId("");
      setTargetServiceId("");
      fetchGraph();
    } catch (error: any) {
      console.error(error);
      setError(error.response?.data?.message || "Failed to create dependency.");
    }
  };

  const deleteDependency = async (dependencyId: string) => {
    try {
      setError("");
      setSuccess("");

      await api.delete(`/dependencies/${dependencyId}`);
      setSuccess("Dependency deleted successfully.");
      fetchGraph();
    } catch (error: any) {
      console.error(error);
      setError("Failed to delete dependency.");
    }
  };

  const runSimulation = async () => {
    try {
      const response = await api.post("/simulations", {
        failedServiceId: selectedService,
      });

      const simulation = response.data.data;
      setFailedServices(simulation.failedServices);
      setImpactedServices(simulation.impactedServices);
      setBlastRadius(response.data.blastRadius);
      setDependencyPaths(simulation.dependencyPaths);
    } catch (error: any) {
      console.error(error);
      setError(error.response?.data?.message || "Failed to run simulation.");
    }
  };

  // Effects
  useEffect(() => {
    fetchGraph();
  }, []);

  useEffect(() => {
    updateNodeColors();
  }, [failedServices, impactedServices, selectedPath]);

  const onNodesChange = (
    changes: NodeChange[]
  ) => {
    setNodes((nds) =>
      applyNodeChanges(changes, nds)
    );
  };
  // Render
  return (
    <div style={{ minHeight: "80vh" }}>
      <h1>Dependencies Graph</h1>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
        <select value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>
          <option value="">Select Service</option>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name}
            </option>
          ))}
        </select>

        <button onClick={runSimulation} disabled={!selectedService}>
          Simulate Failure
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      {selectedPath && (
        <section>
          <h4>Dependency Chain</h4>
          <p>{selectedPath.split(",").map(getServiceName).join(" → ")}</p>
        </section>
      )}

      {blastRadius && (
        <section>
          <h3>Blast Radius</h3>
          <select value={selectedPath} onChange={(e) => setSelectedPath(e.target.value)}>
            <option value="">Select Impacted Service</option>
            {dependencyPaths.map((path) => (
              <option key={path.join("-")} value={path.join(",")}>
                {getServiceName(path[path.length - 1])}
              </option>
            ))}
          </select>
          <p>Affected Services: {blastRadius.affectedCount}</p>
          <p>Dependency Depth: {blastRadius.dependencyDepth}</p>
        </section>
      )}

      <section style={{ marginTop: "24px" }}>
        <h3>Create Dependency</h3>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
          <select value={sourceServiceId} onChange={(e) => setSourceServiceId(e.target.value)}>
            <option value="">Source Service</option>
            {services.map((service) => (
              <option key={service._id} value={service._id}>
                {service.name}
              </option>
            ))}
          </select>

          <select value={targetServiceId} onChange={(e) => setTargetServiceId(e.target.value)}>
            <option value="">Target Service</option>
            {services.map((service) => (
              <option key={service._id} value={service._id}>
                {service.name}
              </option>
            ))}
          </select>

          <button onClick={createDependency} disabled={!sourceServiceId || !targetServiceId}>
            Create Dependency
          </button>
        </div>

        <h3>Dependencies</h3>
        <ul style={{ paddingLeft: 0, listStyle: "none" }}>
          {dependencies.map((dependency) => (
            <li
              key={dependency._id}
              style={{
                marginBottom: "10px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>
                {dependency.sourceServiceId.name} → {dependency.targetServiceId.name}
              </span>
              <button onClick={() => deleteDependency(dependency._id)}>Delete</button>
            </li>
          ))}
        </ul>

        <div
          style={{
            marginTop: "24px",
            height: "500px",
            border:
              "1px solid rgba(148, 163, 184, 0.2)",
            borderRadius: "18px",
            overflow: "hidden",
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            fitView
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>
      </section>
    </div>
  );
};

export default Dependencies;
