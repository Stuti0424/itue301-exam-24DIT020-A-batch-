
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [trackingId, setTrackingId] = useState("");

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then(res => res.json())
      .then(data => setHubs(data.hubs || []))
      .catch(console.error);
  }, []);

  const baseCharge = 50 + 20 * Number(weightKg || 0);

  const estimate = Math.round(
    serviceType === "express" ? baseCharge * 1.5 : baseCharge
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setTrackingId(data.parcel.trackingId);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h2>Book Your Parcel</h2>

      <form onSubmit={handleSubmit}>
        <select
          value={originHubId}
          onChange={e => setOriginHubId(e.target.value)}
          required
        >
          <option value="">Select Origin Hub</option>
          {hubs.filter(h => h.isOperational).map(h => (
            <option key={h._id} value={h._id}>
              {h.name} - {h.city}
            </option>
          ))}
        </select>

        <input
          placeholder="Destination City"
          value={destinationCity}
          onChange={e => setDestinationCity(e.target.value)}
          required
        />

        <input
          type="number"
          min="0.1"
          max="30"
          step="0.1"
          placeholder="Weight in KG"
          value={weightKg}
          onChange={e => setWeightKg(e.target.value)}
          required
        />

        <select
          value={serviceType}
          onChange={e => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <h3>Estimated charge: ₹{estimate}</h3>

        <button type="submit">Book Parcel</button>
      </form>

      {trackingId && (
        <p><strong>Booked successfully. Tracking ID: {trackingId}</strong></p>
      )}
    </div>
  );
}

export default BookParcelPage;
