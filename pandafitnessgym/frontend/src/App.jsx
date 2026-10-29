import { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminPanel from './pages/AdminPanel';
import api from './services/api';
import {
  clearSession,
  getRouteForUser,
  getSessionUser,
  hasRole,
  ROLES,
  saveSession
} from './utils/auth';

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [user, setUser] = useState(() => getSessionUser());

  const navigate = (to, replace = false) => {
    const [path, hash] = to.split('#');
    const targetPath = path || '/';

    if (replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPathname(targetPath);

    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Verificar token activo con el backend al iniciar
  useEffect(() => {
    const token = localStorage.getItem('panda_token');
    if (!token) return;

    api
      .get('/auth/me')
      .then((res) => {
        if (res.data?.usuario) {
          saveSession(token, res.data.usuario);
          setUser(res.data.usuario);
        }
      })
      .catch(() => {
        clearSession();
        setUser(null);
      });
  }, []);

  // Protección de rutas por Rol y Permisos
  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      if (!user) {
        navigate('/auth', true);
      } else if (!hasRole(user, [ROLES.ADMINISTRADOR])) {
        navigate(getRouteForUser(user), true);
      }
    }
  }, [pathname, user]);

  // Ruta /admin (Solo Rol 1: Administrador)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!user || !hasRole(user, [ROLES.ADMINISTRADOR])) {
      return null;
    }
    return (
      <AdminPanel
        user={user}
        onNavigate={navigate}
        onLogout={() => setUser(null)}
      />
    );
  }

  // Ruta /auth (Login)
  if (pathname === '/auth' || pathname.startsWith('/auth/')) {
    return (
      <LoginPage
        onNavigate={navigate}
        onLoginSuccess={(loggedUser) => setUser(loggedUser)}
      />
    );
  }

  // Ruta principal /
  return <LandingPage onNavigate={navigate} />;
}
