import Dependency from "../models/Dependency.js";

type DependencyGraph = Map<
  string,
  string[]
>;

/**
 * Calculates the maximum dependency depth
 * from all discovered dependency paths.
 */
export const calculateDependencyDepth = (
  dependencyPaths: string[][]
): number => {
  if (dependencyPaths.length === 0) {
    return 0;
  }

  return Math.max(
    ...dependencyPaths.map(
      (path) => path.length - 1
    )
  );
};

/**
 * Builds a graph using the provided
 * dependency direction.
 */
const buildGraph = (
  dependencies: any[],
  reverse = false
): DependencyGraph => {
  const graph: DependencyGraph =
    new Map();

  dependencies.forEach(
    (dependency) => {
      const source =
        dependency.sourceServiceId.toString();

      const target =
        dependency.targetServiceId.toString();

      const from = reverse
        ? target
        : source;

      const to = reverse
        ? source
        : target;

      if (!graph.has(from)) {
        graph.set(from, []);
      }

      graph.get(from)?.push(to);
    }
  );

  return graph;
};

/**
 * Builds a forward dependency graph.
 *
 * Example:
 * Payment → Frontend
 */
export const buildAdjacencyList =
  async (): Promise<DependencyGraph> => {
    const dependencies =
      await Dependency.find();

    return buildGraph(
      dependencies
    );
  };

/**
 * Builds a reverse dependency graph.
 *
 * Example:
 * Frontend → Payment
 */
export const buildReverseGraph =
  async (): Promise<DependencyGraph> => {
    const dependencies =
      await Dependency.find();

    return buildGraph(
      dependencies,
      true
    );
  };

/**
 * Performs DFS traversal starting from
 * a failed service to identify all
 * directly and indirectly impacted
 * services.
 *
 * Also captures dependency chains for
 * blast radius analysis.
 */
export const getImpactedServicesWithPaths =
  async (
    failedServiceId: string
  ): Promise<{
    impactedServices: string[];
    dependencyPaths: string[][];
  }> => {
    const reverseGraph =
      await buildReverseGraph();

    const impactedServices =
      new Set<string>();

    const dependencyPaths:
      string[][] = [];

    const dfs = (
      currentService: string,
      currentPath: string[]
    ): void => {
      const dependents =
        reverseGraph.get(
          currentService
        ) || [];

      for (const dependent of dependents) {
        if (
          !impactedServices.has(
            dependent
          )
        ) {
          impactedServices.add(
            dependent
          );

          const path = [
            ...currentPath,
            dependent,
          ];

          dependencyPaths.push(
            [...path]
          );

          dfs(dependent, path);
        }
      }
    };

    dfs(
      failedServiceId,
      [failedServiceId]
    );

    return {
      impactedServices: [
        ...impactedServices,
      ],
      dependencyPaths,
    };
  };

/**
 * Determines whether creating a new
 * dependency would introduce a cycle
 * into the graph.
 */
export const hasCycle = async (
  sourceServiceId: string,
  targetServiceId: string
): Promise<boolean> => {
  const graph =
    await buildAdjacencyList();

  const dfs = (
    currentNode: string,
    targetNode: string,
    visited: Set<string>
  ): boolean => {
    if (
      currentNode === targetNode
    ) {
      return true;
    }

    visited.add(currentNode);

    const neighbors =
      graph.get(currentNode) ||
      [];

    for (const neighbor of neighbors) {
      if (
        !visited.has(neighbor)
      ) {
        if (
          dfs(
            neighbor,
            targetNode,
            visited
          )
        ) {
          return true;
        }
      }
    }

    return false;
  };

  return dfs(
    targetServiceId,
    sourceServiceId,
    new Set()
  );
};