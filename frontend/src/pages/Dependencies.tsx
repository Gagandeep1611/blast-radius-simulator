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

const Dependencies = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  useEffect(() => {
    fetchGraph();
  }, []);

  const fetchGraph = async () => {
    try {
      const servicesResponse = await api.get("/services");
      const dependenciesResponse = await api.get("/dependencies");

      const services = servicesResponse.data.data;
      const dependencies = dependenciesResponse.data.data;

      const generatedNodes: Node[] = services.map(
        (service: any, index: number) => ({
          id: service._id,

          data: {
            label: service.name,
          },

          position: {
            x: (index % 4) * 250,
            y: Math.floor(index / 4) * 150,
          },

          style: {
            background:
              service.status === "healthy"
                ? "#22c55e"
                : service.status === "failed"
                  ? "#ef4444"
                  : "#f59e0b",

            color: "white",
            border: "1px solid black",
          },
        })
      );
      const generatedEdges: Edge[] =
        dependencies.map((dependency: any) => ({
          id: dependency._id,

          source:
            dependency.sourceServiceId._id,

          target:
            dependency.targetServiceId._id,
        }));

      setNodes(generatedNodes);
      setEdges(generatedEdges);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ height: "80vh" }}>
      <h1>Dependencies Graph</h1>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default Dependencies;