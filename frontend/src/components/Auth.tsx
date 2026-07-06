import { useState } from 'react';
import axios from 'axios';
import '../App.css';

const API_URL = 'http://localhost:3000/api/auth';

export const Auth = ({ onLogin }: { onLogin: () => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isLogin ? '/login' : '/register';
      const response = await axios.post(`${API_URL}${endpoint}`, { email, password });
      if (isLogin) {
        localStorage.setItem('token', response.data.token);
        showToast('Login berhasil! Selamat datang 👋', 'success');
        setTimeout(() => onLogin(), 500);
      } else {
        showToast('Registrasi berhasil! Silakan login.', 'success');
        setIsLogin(true);
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Terjadi kesalahan';
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">🚗</div>
          <h1>Auto<span>Care+</span></h1>
          <p>{isLogin ? 'Masuk ke akun Anda' : 'Buat akun baru'}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              id="auth-email"
              type="email"
              className="form-input"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <span className="input-icon">📧</span>
          </div>
          <div className="input-group">
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="input-icon">🔒</span>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? (
              <span className="loading-spinner"></span>
            ) : (
              isLogin ? '🚀 Masuk' : '✨ Daftar'
            )}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
          <button onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Daftar sekarang' : 'Masuk'}
          </button>
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  );
};
