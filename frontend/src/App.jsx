
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

function App() {
  return (
    <BrowserRouter>
      <NavBar />

      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
        </Route>

        <Route element={<ProtectedRoute requiredRole="agent" />}>
          <Route
            path="/agent"
            element={
              <Suspense fallback={<p>Loading agent tools...</p>}>
                <AgentPanel />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
