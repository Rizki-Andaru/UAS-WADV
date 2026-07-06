import { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

const API_URL = 'http://localhost:3000/api/vehicles';

export const Dashboard = ({ onSelectVehicle, onLogout }: { onSelectVehicle: (v: any) => void; onLogout: () => void }) => {
  const [vehicles, setVehicles] = useState([]);
  const [merk, setMerk] = useState('');
  const [model, setModel] = useState('');
  const [plat, setPlat] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } });
      setVehicles(response.data);
    } catch (error: any) {
      console.error('Error fetching vehicles:', error);
      if (error.response?.status === 403 || error.response?.status === 401) {
        localStorage.removeItem('token');
        onLogout();
      }
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(API_URL, { merk, model, plat }, { headers: { Authorization: `Bearer ${token}` } });
      setMerk(''); setModel(''); setPlat('');
      fetchVehicles();
      showToast('Kendaraan berhasil ditambahkan! 🎉', 'success');
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        localStorage.removeItem('token');
        onLogout();
      } else {
        showToast('Gagal menambahkan kendaraan', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-logo">🚗</div>
            <div className="header-title">Auto<span>Care+</span></div>
          </div>
          <div className="header-actions">
            <div className="header-user">
              <div className="header-user-avatar">U</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={onLogout}>
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-container">
        {/* Hero */}
        <div className="dashboard-hero">
          <h1>🏎️ Dashboard Kendaraan</h1>
          <p>Kelola dan pantau perawatan kendaraan Anda dengan mudah</p>
        </div>

        {/* Add Vehicle Card */}
        <div className="card" style={{ animationDelay: '0.1s' }}>
          <div className="card-header">
            <div className="card-header-icon purple">➕</div>
            <h3>Tambah Kendaraan Baru</h3>
          </div>
          <form className="add-vehicle-form" onSubmit={handleAddVehicle}>
            <input
              id="input-merk"
              type="text"
              className="form-input"
              placeholder="Merk (Toyota, Honda...)"
              value={merk}
              onChange={(e) => setMerk(e.target.value)}
              required
            />
            <input
              id="input-model"
              type="text"
              className="form-input"
              placeholder="Model (Avanza, Civic...)"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
            />
            <input
              id="input-plat"
              type="text"
              className="form-input"
              placeholder="Plat (B 1234 ABC)"
              value={plat}
              onChange={(e) => setPlat(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="loading-spinner"></span> : '🚀 Tambah'}
            </button>
          </form>
        </div>

        {/* Vehicle List */}
        <div className="card" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <div className="card-header-icon blue">🚙</div>
            <h3>Daftar Kendaraan ({vehicles.length})</h3>
          </div>

          {vehicles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🅿️</div>
              <h4>Belum ada kendaraan</h4>
              <p>Tambahkan kendaraan pertama Anda di atas</p>
            </div>
          ) : (
            <div className="vehicle-list">
              {vehicles.map((v: any, i: number) => (
                <div
                  key={v.id}
                  className="vehicle-card"
                  style={{ animationDelay: `${0.05 * i}s` }}
                  onClick={() => onSelectVehicle(v)}
                >
                  <div className="vehicle-card-info">
                    <div className="vehicle-card-icon">🚗</div>
                    <div className="vehicle-card-details">
                      <h4>{v.merk} {v.model}</h4>
                      <p>🔖 {v.plat}</p>
                    </div>
                  </div>
                  <div className="vehicle-card-actions">
                    <span className="vehicle-card-arrow">→</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </>
  );
};
