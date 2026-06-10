import { useEffect, useState } from "react";
import api from "../api/axios";

interface Service {
  _id: string;
  name: string;
  owner: string;
  criticality: number;
  status: string;
}

const Services = () => {
  // State
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [criticality, setCriticality] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Derived state
  const filteredServices = services.filter(
    (service) =>
      service.name.toLowerCase().includes(search.toLowerCase()) ||
      service.owner.toLowerCase().includes(search.toLowerCase())
  );

  // API functions
  const fetchServices = async () => {
    try {
      const response = await api.get("/services");
      setServices(response.data.data);
    } catch (fetchError) {
      console.error("Failed to fetch services:", fetchError);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, {
          name,
          owner,
          criticality,
        });
      } else {
        await api.post("/services", {
          name,
          owner,
          criticality,
        });
      }

      resetForm();
      fetchServices();
    } catch (submitError) {
      console.error("Failed to save service:", submitError);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (deleteError) {
      console.error("Failed to delete service:", deleteError);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingId(service._id);
    setName(service.name);
    setOwner(service.owner);
    setCriticality(service.criticality);
  };

  const resetForm = () => {
    setName("");
    setOwner("");
    setCriticality(1);
    setEditingId(null);
  };

  // Effects
  useEffect(() => {
    fetchServices();
  }, []);

  // Render
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="page-breadcrumb">Management</p>
          <h1 className="page-title">Services</h1>
        </div>
      </div>

      <div className="page-card page-section">
        <div className="page-controls">
          <input
            className="page-input"
            type="text"
            placeholder="Search services"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="status-pill">{filteredServices.length} services</span>
        </div>
      </div>

      <div className="page-grid">
        <div className="page-card">
          <h2>{editingId ? "Edit Service" : "Create Service"}</h2>
          <div className="page-section">
            <input
              className="page-input"
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="page-input"
              type="text"
              placeholder="Owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
            />
            <input
              className="page-input"
              type="number"
              min="1"
              max="5"
              value={criticality}
              onChange={(e) => setCriticality(Number(e.target.value))}
            />
            <button className="page-button" onClick={handleSubmit}>
              {editingId ? "Update Service" : "Create Service"}
            </button>
          </div>
        </div>

        <div className="page-card">
          <h2>Service List</h2>
          <table className="page-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Owner</th>
                <th>Criticality</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((service) => (
                <tr key={service._id}>
                  <td>{service.name}</td>
                  <td>{service.owner}</td>
                  <td>{service.criticality}</td>
                  <td>
                    <span className="status-pill">{service.status}</span>
                  </td>
                  <td>
                    <div className="card-actions">
                      <button className="page-button" onClick={() => handleEdit(service)}>
                        Edit
                      </button>
                      <button className="page-button" onClick={() => handleDelete(service._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Services;
