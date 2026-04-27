import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminDashboard from "./pages/AdminDashboard";
import ClientHome from "./pages/ClientHome";
import { AppData } from "./types";
import { fetchAppData } from "./lib/api";

export default function App() {
  const [appData, setAppData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchAppData();
      setAppData(data);
    } catch (err) {
      setError("Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50/30">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  if (error || !appData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 text-center">
        <p className="text-red-500 font-medium">{error}</p>
        <button onClick={loadData} className="ml-4 underline text-gray-600">Tentar novamente</button>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ClientHome initialData={appData} refreshData={loadData} />} />
        <Route path="/admin" element={<AdminDashboard initialData={appData} refreshData={loadData} />} />
      </Routes>
    </BrowserRouter>
  );
}
