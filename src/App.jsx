import { BrowserRouter, Routes, Route } from 'react-router-dom';
import "../styles/global.css";
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Tenants from './pages/Tenants';
import MeterReading from './pages/MeterReading';
import Billing from './pages/Billing';
import TenantHistory from './pages/TenantHistory';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tenants" element={<Tenants />} />
            <Route path="/tenants/:id/history" element={<TenantHistory />} />
            <Route path="/meter-reading" element={<MeterReading />} />
            <Route path="/billing" element={<Billing />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}