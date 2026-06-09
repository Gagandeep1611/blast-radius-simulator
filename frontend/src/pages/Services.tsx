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
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [criticality, setCriticality] = useState(1);

  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get("/services");
      setServices(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setName("");
    setOwner("");
    setCriticality(1);
    setEditingId(null);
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
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingId(service._id);
    setName(service.name);
    setOwner(service.owner);
    setCriticality(service.criticality);
  };

  const filteredServices = services.filter(
    (service) =>
      service.name.toLowerCase().includes(search.toLowerCase()) ||
      service.owner.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1>Services</h1>

      <input
        type="text"
        placeholder="Search services"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <hr />

      <h2>{editingId ? "Edit Service" : "Create Service"}</h2>

      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="text"
        placeholder="Owner"
        value={owner}
        onChange={(e) => setOwner(e.target.value)}
      />

      <input
        type="number"
        min="1"
        max="5"
        value={criticality}
        onChange={(e) => setCriticality(Number(e.target.value))}
      />

      <button onClick={handleSubmit}>
        {editingId ? "Update" : "Create"}
      </button>

      <hr />

      <table>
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
              <td>{service.status}</td>

              <td>
                <button onClick={() => handleEdit(service)}>
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(service._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Services;