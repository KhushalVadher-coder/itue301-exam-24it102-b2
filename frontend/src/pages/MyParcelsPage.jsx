
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function fetchParcels() {
      try {
        const res = await fetch(`${API}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await res.json();

        if (res.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!res.ok) throw new Error("Failed");

        setParcels(data.parcels || []);
      } catch {
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchParcels();
  }, [token]);

  async function cancelParcel(id) {
    try {
      const res = await fetch(`${API}/api/v1/parcels/${id}/cancel`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Cancellation failed");
        return;
      }

      const updated = data.parcel || data;
      setParcels(old =>
        old.map(p => p._id === id ? updated : p)
      );
    } catch {
      alert("Server connection failed");
    }
  }

  const filteredParcels = filter === "All"
    ? parcels
    : parcels.filter(p => p.status === filter);

  if (loading) return <h2>Loading parcels...</h2>;

  if (error) return <h3>{error}</h3>;

  return (
    <div className="container">
      <h1>My Parcels</h1>

      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="All">All</option>
        <option value="booked">Booked</option>
        <option value="in-transit">In Transit</option>
        <option value="out-for-delivery">Out for Delivery</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>

      {filteredParcels.length === 0 && <p>No parcels found.</p>}

      {filteredParcels.map(parcel => (
        <ParcelCard
          key={parcel._id}
          trackingId={parcel.trackingId}
          destinationCity={parcel.destinationCity}
          weightKg={parcel.weightKg}
          serviceType={parcel.serviceType}
          status={parcel.status}
          charge={parcel.charge}
          onCancel={() => cancelParcel(parcel._id)}
        />
      ))}
    </div>
  );
}
