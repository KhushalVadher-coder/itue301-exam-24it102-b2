
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function BookParcelPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHubs() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/hubs`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load hubs");
        }

        const availableHubs = (data.hubs || []).filter(
          (hub) => hub.isOperational !== false
        );

        setHubs(availableHubs);

        if (availableHubs.length > 0) {
          setOriginHubId(availableHubs[0]._id);
        }
      } catch (err) {
        setError(err.message);
      }
    }

    fetchHubs();
  }, []);

  const weight = Number(weightKg);

  const estimatedCharge =
    weight > 0 && weight <= 30
      ? Math.round((50 + 20 * weight) * (serviceType === "express" ? 1.5 : 1))
      : 0;

  async function handleBooking(e) {
    e.preventDefault();
    setError("");

    if (!originHubId) {
      setError("Please select an operational origin hub.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/parcels`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            originHubId,
            destinationCity,
            weightKg: weight,
            serviceType,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Parcel booking failed");
      }

      alert(
        `Parcel booked successfully!\nTracking ID: ${data.parcel.trackingId}`
      );

      navigate("/my-parcels");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="booking-card">
      <h1 className="page-title">Book a Parcel</h1>
      <p className="page-subtitle">
        Enter shipment details to book your delivery.
      </p>

      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleBooking}>
        <label>Origin Hub</label>
        <select
          value={originHubId}
          onChange={(e) => setOriginHubId(e.target.value)}
          required
        >
          <option value="">Select Origin Hub</option>

          {hubs.map((hub) => (
            <option key={hub._id} value={hub._id}>
              {hub.name} - {hub.city}
            </option>
          ))}
        </select>

        {hubs.length === 0 && (
          <p className="error-message">
            No operational hubs available. Please check your backend.
          </p>
        )}

        <label>Destination City</label>
        <input
          type="text"
          placeholder="Enter destination city"
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          required
        />

        <label>Parcel Weight (KG)</label>
        <input
          type="number"
          min="0.1"
          max="30"
          step="0.1"
          placeholder="Enter weight"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required
        />

        <label>Service Type</label>
        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard Delivery</option>
          <option value="express">Express Delivery</option>
        </select>

        <div className="estimate">
          Estimated Charge: ₹{estimatedCharge}
        </div>

        <button
          type="submit"
          disabled={loading || hubs.length === 0}
        >
          {loading ? "Booking..." : "Book Parcel"}
        </button>
      </form>
    </div>
  );
}
