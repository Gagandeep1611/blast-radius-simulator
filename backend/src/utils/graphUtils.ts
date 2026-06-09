import Dependency from "../models/Dependency.js";

export const calculateDependencyDepth = (
  dependencyPaths: string[][]
): number => {
  if (dependencyPaths.length === 0) {
    return 0;
  }

  return Math.max(
    ...dependencyPaths.map((path) => path.length - 1)
  );
};

export const buildAdjacencyList = async () => {
  const dependencies = await Dependency.find();

  const graph = new Map<string, string[]>();

  dependencies.forEach((dependency) => {
    const source = dependency.sourceServiceId.toString();
    const target = dependency.targetServiceId.toString();

    if (!graph.has(source)) {
      graph.set(source, []);
    }

    graph.get(source)?.push(target);
  });

  return graph;
};

export const buildReverseGraph = async () => {
  const dependencies = await Dependency.find();

  const graph = new Map<string, string[]>();

  dependencies.forEach((dependency) => {
    const source = dependency.sourceServiceId.toString();
    const target = dependency.targetServiceId.toString();

    if (!graph.has(target)) {
      graph.set(target, []);
    }

    graph.get(target)?.push(source);
  });

  return graph;
};

export const getImpactedServicesWithPaths = async (
  failedServiceId: string
) => {
  const reverseGraph = await buildReverseGraph();

  const impactedServices = new Set<string>();

  const dependencyPaths: string[][] = [];

  const dfs = (
    currentService: string,
    currentPath: string[]
  ) => {
    const dependents =
      reverseGraph.get(currentService) || [];

    for (const dependent of dependents) {
      if (!impactedServices.has(dependent)) {
        impactedServices.add(dependent);

        const path = [...currentPath, dependent];

        dependencyPaths.push([...path]);

        dfs(dependent, path);
      }
    }
  };

  dfs(failedServiceId, [failedServiceId]);

  return {
    impactedServices: [...impactedServices],
    dependencyPaths,
  };
};
export const hasCycle = async (
  sourceServiceId: string,
  targetServiceId: string
): Promise<boolean> => {
  const dependencies = await Dependency.find();

  const graph = new Map<string, string[]>();

  dependencies.forEach((dependency) => {
    const source = dependency.sourceServiceId.toString();
    const target = dependency.targetServiceId.toString();

    if (!graph.has(source)) {
      graph.set(source, []);
    }

    graph.get(source)?.push(target);
  });

  const dfs = (
    currentNode: string,
    targetNode: string,
    visited: Set<string>
  ): boolean => {
    if (currentNode === targetNode) {
      return true;
    }

    visited.add(currentNode);

    const neighbors = graph.get(currentNode) || [];

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor, targetNode, visited)) {
          return true;
        }
      }
    }

    return false;
  };

  return dfs(targetServiceId, sourceServiceId, new Set());
};