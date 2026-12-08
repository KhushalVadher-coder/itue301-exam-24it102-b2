
const colors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "gray"
};

export default function ParcelCard({
  trackingId, destinationCity, weightKg,
  serviceType, status, charge, onCancel
}) {
  return (
    <div className="card">
      <h3>{trackingId}</h3>
      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      {serviceType === "express" && <b>EXPRESS</b>}
      <p>
        Status: <span style={{
          background: colors[status] || "gray",
          color: "white",
          padding: "5px 10px",
          borderRadius: "10px"
        }}>{status}</span>
      </p>
      <p>Charge: ₹{charge}</p>
      {status === "booked" && (
        <button onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </div>
  );
}
