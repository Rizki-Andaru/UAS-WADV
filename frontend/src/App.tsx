import { useState } from 'react';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { VehicleDetails } from './components/VehicleDetails';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setSelectedVehicle(null);
  };

  let content;
  if (!token) {
    content = <Auth onLogin={() => setToken(localStorage.getItem('token'))} />;
  } else if (selectedVehicle) {
    content = <VehicleDetails vehicle={selectedVehicle} onBack={() => setSelectedVehicle(null)} />;
  } else {
    content = <Dashboard onSelectVehicle={setSelectedVehicle} onLogout={handleLogout} />;
  }

  return <div className="app-wrapper">{content}</div>;
}

export default App;
