
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Users from './pages/Users';
import Categories from './pages/Categories';
import EmployeeKiosk from './pages/EmployeeKiosk';
import Login from './pages/Login';
import { clearSession, getStoredUser, getToken, setStoredUser, setToken } from './services/auth';
import { loginApi, meApi, logoutApi } from './services/api';
import { ApiUser } from './types';

const App: React.FC = () => {
  const [token, setTokenState] = React.useState<string | null>(getToken());
  const [user, setUser] = React.useState<ApiUser | null>(getStoredUser());
  const [checkingSession, setCheckingSession] = React.useState<boolean>(true);

  React.useEffect(() => {
    const bootstrapSession = async () => {
      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const me = await meApi();
        setUser(me);
        setStoredUser(me);
      } catch {
        clearSession();
        setTokenState(null);
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    bootstrapSession();
  }, [token]);

  const handleLogin = async (email: string, password: string) => {
    const response = await loginApi(email, password);
    setToken(response.token);
    setStoredUser(response.user);
    setTokenState(response.token);
    setUser(response.user);
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Session might already be invalid; still clear local state.
    } finally {
      clearSession();
      setTokenState(null);
      setUser(null);
    }
  };

  if (checkingSession) {
    return <div className="min-h-screen bg-background-light flex items-center justify-center text-slate-600">Loading session...</div>;
  }

  return (
    <HashRouter>
      {token ? (
        <Layout user={user} onLogout={handleLogout}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/users" element={<Users />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/kiosk" element={<EmployeeKiosk />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Layout>
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </HashRouter>
  );
};

export default App;
