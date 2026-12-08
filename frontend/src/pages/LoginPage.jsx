
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [registerMode, setRegisterMode] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        `${API}/auth/${registerMode ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      if (registerMode) {
        setRegisterMode(false);
        alert("Registration successful. Please log in.");
      } else {
        login(data);
        navigate("/my-parcels");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div>
      <h2>{registerMode ? "Register" : "Login"}</h2>

      <form onSubmit={handleSubmit}>
        {registerMode && (
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          {registerMode ? "Register" : "Login"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button onClick={() => setRegisterMode(!registerMode)}>
        {registerMode ? "Already registered? Login" : "Create Account"}
      </button>
    </div>
  );
}

export default LoginPage;
