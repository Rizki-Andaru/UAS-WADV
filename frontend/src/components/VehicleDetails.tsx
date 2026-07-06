import { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

const API_LOGS = 'http://localhost:3000/api/maintenance-logs';
const API_VEHICLES = 'http://localhost:3000/api/vehicles';

// Data komponen kendaraan dengan interval penggantian
const KOMPONEN_DATA = {
  'Fast Moving': [
    { nama: 'Oli Mesin', interval: '5.000 – 10.000 km / 6 bulan', icon: '🛢️' },
    { nama: 'Filter Oli', interval: '10.000 km', icon: '🔧' },
    { nama: 'Kampas Rem', interval: '20.000 – 40.000 km', icon: '🛑' },
    { nama: 'Busi', interval: '20.000 – 40.000 km', icon: '⚡' },
    { nama: 'Filter Udara', interval: '20.000 – 30.000 km', icon: '🌬️' },
    { nama: 'Filter AC / Kabin', interval: '10.000 – 20.000 km', icon: '❄️' },
    { nama: 'Minyak Rem', interval: '20.000 – 40.000 km / 2 tahun', icon: '💧' },
    { nama: 'Air Radiator (Coolant)', interval: '40.000 km / 2 tahun', icon: '🌡️' },
  ],
  'Suspensi & Steering': [
    { nama: 'Sokbreker (Shock Absorber)', interval: '60.000 – 80.000 km', icon: '🔩' },
    { nama: 'Tierod End & Ball Joint', interval: '80.000 – 100.000 km', icon: '🔗' },
    { nama: 'Bushing Arm (Karet Suspensi)', interval: '60.000 – 80.000 km', icon: '⚙️' },
    { nama: 'Bearing Roda', interval: '100.000 km', icon: '🎡' },
  ],
};

export const VehicleDetails = ({ vehicle, onBack }: { vehicle: any; onBack: () => void }) => {
  const [logs, setLogs] = useState([]);
  const [prediction, setPrediction] = useState<any>(null);
  const [selectedKomponen, setSelectedKomponen] = useState<string[]>([]);
  const [km, setKm] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchLogs();
    fetchPrediction();
  }, [vehicle.id]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchLogs = async () => {
    try {
      const response = await axios.get(`${API_VEHICLES}/${vehicle.id}/logs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const fetchPrediction = async () => {
    try {
      const response = await axios.get(`${API_VEHICLES}/${vehicle.id}/prediction`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPrediction(response.data);
    } catch (error) {
      console.error('Error fetching prediction:', error);
    }
  };

  // Toggle pilih/batal komponen
  const toggleKomponen = (nama: string) => {
    setSelectedKomponen((prev) =>
      prev.includes(nama) ? prev.filter((k) => k !== nama) : [...prev, nama]
    );
  };

  // Select semua komponen dalam satu kategori
  const toggleCategory = (kategori: string) => {
    const items = KOMPONEN_DATA[kategori as keyof typeof KOMPONEN_DATA].map((k) => k.nama);
    const allSelected = items.every((item) => selectedKomponen.includes(item));
    if (allSelected) {
      setSelectedKomponen((prev) => prev.filter((k) => !items.includes(k)));
    } else {
      setSelectedKomponen((prev) => [...new Set([...prev, ...items])]);
    }
  };

  // Submit multi-komponen sekaligus (BR3)
  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedKomponen.length === 0) {
      showToast('Pilih minimal 1 komponen terlebih dahulu', 'error');
      return;
    }
    if (!km) {
      showToast('Masukkan kilometer saat ini', 'error');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${API_LOGS}/bulk`,
        {
          komponenList: selectedKomponen,
          km: parseInt(km),
          vehicleId: vehicle.id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast(`${selectedKomponen.length} komponen berhasil disimpan! 🎉`, 'success');
      setSelectedKomponen([]);
      setKm('');
      fetchLogs();
      fetchPrediction();
    } catch (error) {
      showToast('Gagal menyimpan log perawatan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin hapus log ini?')) {
      try {
        await axios.delete(`${API_LOGS}/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        showToast('Log berhasil dihapus', 'success');
        fetchLogs();
        fetchPrediction();
      } catch (error) {
        showToast('Gagal menghapus log', 'error');
      }
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatKm = (km: number) => {
    return km.toLocaleString('id-ID');
  };

  return (
    <>
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-logo">🚗</div>
            <div className="header-title">
              Auto<span>Care+</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onBack}>
            ← Kembali
          </button>
        </div>
      </header>

      <div className="detail-container">
        {/* Vehicle Hero */}
        <div className="vehicle-hero">
          <div className="vehicle-hero-content">
            <div className="vehicle-hero-icon">🚗</div>
            <div>
              <h1>
                {vehicle.merk} {vehicle.model}
              </h1>
              <div className="plat-badge">🔖 {vehicle.plat}</div>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        {prediction && (
          <div className="status-grid">
            <div
              className={`status-card ${
                prediction.status === 'Servis Segera'
                  ? 'warning'
                  : prediction.status === 'Layak'
                  ? 'success'
                  : ''
              }`}
            >
              <div className="status-card-label">Status Kendaraan</div>
              <div
                className={`status-card-value ${
                  prediction.status === 'Servis Segera'
                    ? 'warning-text'
                    : prediction.status === 'Layak'
                    ? 'success-text'
                    : ''
                }`}
              >
                {prediction.status === 'Servis Segera' ? '⚠️' : prediction.status === 'Layak' ? '✅' : '📋'}{' '}
                {prediction.status}
              </div>
              <div className="status-card-sub">Berdasarkan riwayat perawatan</div>
            </div>
            <div className="status-card success">
              <div className="status-card-label">Servis Berikutnya</div>
              <div className="status-card-value success-text">
                {typeof prediction.next_service === 'number'
                  ? `${formatKm(prediction.next_service)} km`
                  : prediction.next_service}
              </div>
              <div className="status-card-sub">Estimasi jadwal servis</div>
            </div>
          </div>
        )}

        {/* Prediction Per Component */}
        {prediction && prediction.components && prediction.components.length > 0 && (
          <div className="card" style={{ animationDelay: '0.15s' }}>
            <div className="card-header">
              <div className="card-header-icon green">📊</div>
              <h3>Prediksi Per Komponen</h3>
            </div>
            <div className="prediction-grid">
              {prediction.components.map((c: any) => {
                const lastKm = logs.length > 0 ? Math.max(...logs.map((l: any) => l.km)) : 0;
                const isOverdue = lastKm >= c.nextServiceKm;
                return (
                  <div key={c.komponen} className="prediction-card">
                    <div className="prediction-card-header">
                      <span className="prediction-card-name">{c.komponen}</span>
                      <span className={`badge ${isOverdue ? 'badge-danger' : 'badge-success'}`}>
                        {isOverdue ? '⚠️ Segera' : '✅ OK'}
                      </span>
                    </div>
                    <div className="prediction-card-detail">
                      📍 Terakhir: {formatKm(c.lastKm)} km • {formatDate(c.lastDate)}
                    </div>
                    <div className={`prediction-card-next ${isOverdue ? 'danger-text' : 'success-text'}`}>
                      🎯 Berikutnya: {formatKm(c.nextServiceKm)} km
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BR3: Multi-Select Komponen */}
        <div className="card" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <div className="card-header-icon purple">🔧</div>
            <h3>Tambah Log Perawatan</h3>
          </div>

          <form onSubmit={handleBulkSubmit}>
            <div className="komponen-selector">
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                Pilih komponen yang terakhir kali diganti (bisa pilih banyak sekaligus):
              </p>

              {Object.entries(KOMPONEN_DATA).map(([kategori, items]) => {
                const allSelected = items.every((item) => selectedKomponen.includes(item.nama));
                return (
                  <div key={kategori} className="komponen-category">
                    <div className="komponen-category-title">
                      <span>{kategori === 'Fast Moving' ? '⚡' : '🔩'}</span>
                      <span>{kategori}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleCategory(kategori)}
                        style={{ marginLeft: 'auto', fontSize: '11px' }}
                      >
                        {allSelected ? 'Batal Semua' : 'Pilih Semua'}
                      </button>
                    </div>
                    <div className="komponen-grid">
                      {items.map((item) => {
                        const isSelected = selectedKomponen.includes(item.nama);
                        return (
                          <div
                            key={item.nama}
                            className={`komponen-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleKomponen(item.nama)}
                          >
                            <div className="komponen-checkbox">{isSelected ? '✓' : ''}</div>
                            <div className="komponen-info">
                              <div className="komponen-name">
                                {item.icon} {item.nama}
                              </div>
                              <div className="komponen-interval">📏 {item.interval}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {selectedKomponen.length > 0 && (
                <div className="selected-count">
                  ✅ {selectedKomponen.length} komponen dipilih
                </div>
              )}
            </div>

            <div className="km-input-row">
              <input
                id="input-km"
                type="number"
                className="form-input"
                placeholder="Masukkan KM saat ini (contoh: 15000)"
                value={km}
                onChange={(e) => setKm(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn btn-success"
                disabled={loading || selectedKomponen.length === 0}
              >
                {loading ? (
                  <span className="loading-spinner"></span>
                ) : (
                  `💾 Simpan ${selectedKomponen.length > 0 ? `(${selectedKomponen.length})` : ''}`
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Riwayat Perawatan */}
        <div className="card" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <div className="card-header-icon blue">📋</div>
            <h3>Riwayat Perawatan ({logs.length})</h3>
          </div>

          {logs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <h4>Belum ada riwayat</h4>
              <p>Mulai catat perawatan kendaraan Anda di atas</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Komponen</th>
                    <th>Kilometer</th>
                    <th>Tanggal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l: any) => (
                    <tr key={l.id}>
                      <td>
                        <strong>{l.komponen}</strong>
                      </td>
                      <td>{formatKm(l.km)} km</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDate(l.tanggal)}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(l.id)}>
                          🗑️ Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
