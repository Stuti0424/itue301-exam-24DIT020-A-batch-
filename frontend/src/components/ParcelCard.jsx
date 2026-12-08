
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const colors = {
    booked: "#2563eb",
    "in-transit": "#ea580c",
    "out-for-delivery": "#7c3aed",
    delivered: "#15803d",
    cancelled: "#64748b"
  };

  return (
    <div className="parcel-card">
      <h3>Tracking ID: {trackingId}</h3>

      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      <p>Charge: ₹{charge}</p>

      {serviceType === "express" && <b>EXPRESS</b>}

      <p>
        Status:{" "}
        <span
          className="status-pill"
          style={{ backgroundColor: colors[status] }}
        >
          {status}
        </span>
      </p>

      {status === "booked" && (
        <button onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
