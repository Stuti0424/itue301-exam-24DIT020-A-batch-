
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const response = await fetch(`${API}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        setParcels(data.parcels);
      } catch {
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token]);

  const cancelParcel = async (trackingId) => {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;

    try {
      const response = await fetch(
        `${API}/parcels/${parcel._id}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setParcels(old =>
        old.map(p => p._id === parcel._id ? data.parcel : p)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = filter === "All"
    ? parcels
    : parcels.filter(p => p.status === filter);

  if (loading) return <p>Loading parcels...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>My Parcels</h2>

      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option>All</option>
        <option>booked</option>
        <option>in-transit</option>
        <option>out-for-delivery</option>
        <option>delivered</option>
        <option>cancelled</option>
      </select>

      {filtered.map(p => (
        <ParcelCard
          key={p._id}
          trackingId={p.trackingId}
          destinationCity={p.destinationCity}
          weightKg={p.weightKg}
          serviceType={p.serviceType}
          status={p.status}
          charge={p.charge}
          onCancel={cancelParcel}
        />
      ))}
    </div>
  );
}

export default MyParcelsPage;
