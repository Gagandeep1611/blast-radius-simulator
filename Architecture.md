# Dependency Blast Radius Simulator

## Overview

A web application for modeling service dependencies, simulating service failures, and analyzing blast radius impact across distributed systems.

---

## System Architecture

```text
Frontend (React)
        |
        |
Backend (Node.js + Express)
        |
        |
Database (MongoDB)
```

---

## Component Interaction

```text
User
  |
  v
React Frontend
  |
  v
Express API
  |
  v
MongoDB
```

---

## Data Model

### Service

### Dependency

### Simulation

---

## API Design

### Service APIs

### Dependency APIs

### Simulation APIs

---

## Graph Representation Strategy

Services are modeled as graph nodes.

Dependencies are modeled as directed edges.

The dependency graph is constructed using data stored in the Dependency collection.

---

## Simulation Algorithm

The simulation engine uses graph traversal to identify impacted services and determine the blast radius of a failure event.

---

## Circular Dependency Detection

The system prevents the creation of circular dependencies by validating dependency relationships before insertion.

---

## Blast Radius Analysis

When a service fails, the system traverses the dependency graph to identify all directly and indirectly impacted services.

---

## Design Decisions

### Why MERN?

### Why MongoDB?

### Why React Flow?

### Why DFS?

---

## Failure Handling

A global error handling middleware is used to provide consistent error responses and prevent duplication of error handling logic across controllers.

A fallback 404 handler is used for undefined routes.

### Invalid Dependencies

### Circular Dependencies

### Simulation Errors

---

## Scalability Considerations

### Current Limitations

### Future Scaling Strategies

---

## Future Improvements

* Severity Scoring
* Real-Time Updates
* Multiple Failure Simulation
* Graph Database Integration
