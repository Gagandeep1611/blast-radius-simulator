# Dependency Blast Radius Simulator

## Overview

The Dependency Blast Radius Simulator is a full-stack web application designed to help engineering teams model service dependencies, simulate service failures, and understand how failures propagate through distributed systems.

Modern software architectures consist of numerous interconnected services where failures in one component can impact many downstream systems. This platform enables engineers to visualize service relationships, perform failure simulations, analyze dependency chains, and evaluate the resilience of their systems before incidents occur.

### Features

- Service management
- Dependency mapping
- Interactive dependency graph visualization
- Failure simulation
- Blast radius analysis
- Dependency path exploration
- Severity scoring
- Historical simulation tracking

---

# System Architecture

```text
┌─────────────────────┐
│   React Frontend    │
└──────────┬──────────┘
           │ REST API
           ▼
┌─────────────────────┐
│ Node.js + Express   │
│      Backend        │
└──────────┬──────────┘
           │ Mongoose
           ▼
┌─────────────────────┐
│      MongoDB        │
└─────────────────────┘
```

The frontend communicates with the backend through REST APIs. The backend handles business logic, graph traversal algorithms, dependency validation, and simulation execution. MongoDB stores services, dependencies, and simulation history.

---

# Component Interaction

```text
User
  │
  ▼
React Frontend
  │
  ▼
Axios Client
  │
  ▼
Express API
  │
  ├── Service Controller
  ├── Dependency Controller
  └── Simulation Controller
  │
  ▼
MongoDB
```

### Workflow Example

```text
User selects a service failure
            │
            ▼
Simulation API
            │
            ▼
Graph Traversal Engine
            │
            ▼
Impacted Services Identified
            │
            ▼
Blast Radius Calculated
            │
            ▼
Simulation Stored
            │
            ▼
Results Returned to Frontend
```

---

# Data Model

## Service

Represents a service within the distributed system.

### Attributes

- name
- owner
- criticality
- status
- timestamps

### Example

```json
{
  "name": "Frontend Service",
  "owner": "Platform Team",
  "criticality": 5,
  "status": "healthy"
}
```

---

## Dependency

Represents a directed dependency relationship between two services.

### Attributes

- sourceServiceId
- targetServiceId
- timestamps

### Example

```json
{
  "sourceServiceId": "Payment Service",
  "targetServiceId": "Frontend Service"
}
```

Meaning:

```text
Payment Service depends on Frontend Service
```

---

## Simulation

Represents a historical failure simulation.

### Attributes

- failedServices
- impactedServices
- dependencyPaths
- affectedCount
- dependencyDepth
- severityScore
- severityLevel
- timestamps

---

# API Design

## Service APIs

| Method | Endpoint | Description |
|----------|----------|----------|
| GET | `/api/services` | Get all services |
| GET | `/api/services/:id` | Get service by ID |
| POST | `/api/services` | Create service |
| PUT | `/api/services/:id` | Update service |
| DELETE | `/api/services/:id` | Delete service |

---

## Dependency APIs

| Method | Endpoint | Description |
|----------|----------|----------|
| GET | `/api/dependencies` | Get all dependencies |
| POST | `/api/dependencies` | Create dependency |
| DELETE | `/api/dependencies/:id` | Delete dependency |

---

## Simulation APIs

| Method | Endpoint | Description |
|----------|----------|----------|
| GET | `/api/simulations` | Get simulation history |
| GET | `/api/simulations/:id` | Get simulation details |
| POST | `/api/simulations` | Run failure simulation |

---

# Graph Representation Strategy

The system models service relationships as a directed graph.

## Nodes

Each service is represented as a graph node.

```text
Frontend Service
Payment Service
Auth Service
```

## Edges

Dependencies are represented as directed edges.

```text
Payment Service ──► Frontend Service
Auth Service ─────► Payment Service
```

This structure enables efficient traversal and impact analysis.

---

# Simulation Algorithm

The simulation engine uses graph traversal to determine the blast radius of service failures.

### Process

1. Select failed service
2. Build reverse dependency graph
3. Traverse impacted services
4. Collect dependency paths
5. Calculate dependency depth
6. Calculate severity score
7. Store simulation results

### Example

```text
Frontend Failure

Frontend
    ▲
Payment
    ▲
Auth
```

Result:

```text
Impacted Services:
- Payment
- Auth

Affected Count:
2

Dependency Depth:
2
```

---

# Circular Dependency Detection

Circular dependencies can create invalid dependency chains and infinite traversal loops.

Before creating a dependency:

1. A graph is generated from existing dependencies.
2. DFS traversal is performed.
3. The proposed dependency is evaluated.
4. If a cycle is detected, creation is rejected.

### Example

```text
Auth → Payment
Payment → Frontend

Attempt:

Frontend → Auth
```

Result:

```text
Cycle Detected
Dependency Rejected
```

---

# Blast Radius Analysis

Blast radius analysis identifies every service impacted by a failure.

The analysis determines:

- Directly impacted services
- Indirectly impacted services
- Dependency paths
- Dependency depth
- Severity score

### Example

```text
Frontend Failure

Frontend
   ▲
Payment
   ▲
Auth
```

Blast Radius:

```text
Impacted Services:
Payment
Auth

Affected Count:
2

Dependency Depth:
2
```

---

# Severity Scoring

Severity is calculated using:

```text
Severity Score =
(Affected Count × 2)
+
(Dependency Depth × 3)
+
(Service Criticality)
```

### Severity Levels

| Score | Level |
|---------|---------|
| 0 - 7 | Low |
| 8 - 14 | Medium |
| 15 - 19 | High |
| 20+ | Critical |

This provides a measurable assessment of failure impact.

---

# Design Decisions

## Why MERN?

The MERN stack provides a consistent JavaScript ecosystem across frontend and backend, reducing context switching and improving development velocity.

### Benefits

- Single language across stack
- Rapid development
- Strong ecosystem
- Large community support

---

## Why MongoDB?

MongoDB was selected because:

- Flexible schema design
- Easy modeling of graph relationships
- Fast development iteration
- Native JSON document structure

---

## Why React Flow?

React Flow provides:

- Interactive graph visualization
- Zooming and panning
- Node and edge rendering
- Extensibility for future enhancements

It significantly reduced the complexity of building graph visualizations from scratch.

---

## Why DFS?

Depth First Search was selected because:

- Efficient graph traversal
- Natural path discovery
- Simple cycle detection
- Low implementation complexity

DFS works well for dependency exploration and blast radius analysis.

---

# Failure Handling

Global error handling middleware is used to provide consistent API responses and centralized error management.

A fallback 404 handler is implemented for unknown routes.

## Invalid Dependencies

The system validates:

- Missing services
- Self-referencing dependencies
- Duplicate dependencies

Invalid requests return descriptive error messages.

---

## Circular Dependencies

Cycle detection prevents invalid graph structures.

The system rejects dependency creation when a cycle would be introduced.

---

## Simulation Errors

Simulation requests are validated before execution.

Failures return standardized API responses without exposing internal implementation details.

---

# Scalability Considerations

## Current Limitations

- Single application instance
- MongoDB document storage
- In-memory graph generation during simulation
- No caching layer

These are acceptable trade-offs for the current scale and assessment requirements.

---

## Future Scaling Strategies

### Caching

Introduce Redis for:

- Dependency graph caching
- Simulation result caching

### Message Queues

Use Kafka or RabbitMQ for:

- Large simulation workloads
- Asynchronous processing

### Graph Databases

Replace MongoDB dependency storage with Neo4j for:

- Native graph traversal
- Faster relationship queries
- Advanced graph analytics

### Horizontal Scaling

Deploy backend services behind a load balancer with multiple instances.

---

# Future Improvements

- Multiple service failure simulation
- Real-time collaboration
- Live health monitoring integrations
- Graph database integration
- Advanced dependency analytics
- Service ownership dashboards
- Severity trend analysis
- Simulation comparison reports
- Exportable incident reports
- Predictive impact analysis using AI