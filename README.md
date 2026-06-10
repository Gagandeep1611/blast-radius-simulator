# Dependency Blast Radius Simulator

A full-stack web application for modeling service dependencies, simulating service failures, and analyzing blast radius impact across distributed systems.

---

## Overview

Modern distributed systems consist of multiple interconnected services. A failure in one service can cascade across dependent systems, resulting in widespread outages.

The Dependency Blast Radius Simulator enables engineering teams to:

- Model service relationships
- Visualize dependency graphs
- Simulate service failures
- Analyze blast radius impact
- Explore dependency chains
- Track simulation history
- Evaluate failure severity

---

## Tech Stack

### Frontend

- React
- TypeScript
- React Router
- Axios
- React Flow
- Tailwind CSS

### Backend

- Node.js
- Express
- TypeScript
- Mongoose

### Database

- MongoDB

---

## Features

### Service Management

- Create services
- Update services
- Delete services
- Search services
- Service ownership tracking
- Service criticality management

### Dependency Mapping

- Create dependencies
- Delete dependencies
- Multiple dependency support
- Circular dependency detection

### Interactive Visualization

- React Flow dependency graph
- Node and edge rendering
- Zoom and pan support
- Dependency path highlighting
- Service state visualization

### Failure Simulation

- Single service failure simulation
- Direct impact detection
- Indirect impact detection
- Blast radius analysis

### Dependency Path Exploration

- Dependency chain discovery
- Root cause analysis
- Path highlighting

### Impact Severity Scoring

Severity is calculated using:

```text
Severity Score =
(Affected Count × 2)
+
(Dependency Depth × 3)
+
(Service Criticality)
```

Severity Levels:

| Score | Level |
|---------|---------|
| 0-7 | Low |
| 8-14 | Medium |
| 15-19 | High |
| 20+ | Critical |

### Historical Simulations

- Store simulation history
- Review previous simulations
- Analyze blast radius trends
- Track severity scores

### Dashboard

- Total services
- Total dependencies
- Total simulations
- Latest simulation overview
- Service health metrics

---

## Project Structure

```text
frontend/
│
├── src/
│   ├── api/
│   ├── components/
│   ├── pages/
│   ├── routes/
│   └── App.tsx
│
backend/
│
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.ts
│
docs/
│
├── Architecture.md
├── Agent.md
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd dependency-blast-radius-simulator
```

### Backend Setup

```bash
cd backend

npm install

npm run dev
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
```

---

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

Backend runs on:

```text
http://localhost:5000
```

---

## API Endpoints

### Services

```http
GET    /api/services
GET    /api/services/:id
POST   /api/services
PUT    /api/services/:id
DELETE /api/services/:id
```

### Dependencies

```http
GET    /api/dependencies
POST   /api/dependencies
DELETE /api/dependencies/:id
```

### Simulations

```http
GET    /api/simulations
GET    /api/simulations/:id
POST   /api/simulations
```

---

## Design Highlights

- Graph-based dependency modeling
- DFS-based dependency traversal
- Circular dependency prevention
- Blast radius calculation
- Severity scoring engine
- Interactive dependency visualization
- Historical simulation tracking

---

## Future Improvements

- Multiple service failure simulation
- Neo4j graph database integration
- Real-time collaboration
- Live service health monitoring
- Simulation comparison reports
- Predictive impact analysis
- Exportable incident reports

---

## Documentation

Additional documentation can be found in:

- `Architecture.md`
- `Agent.md`

---

## Project Status

Core Features Complete
