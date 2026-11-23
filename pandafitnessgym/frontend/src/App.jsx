import { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminPanel from './pages/AdminPanel';
import ReceptionPanel from './pages/ReceptionPanel';
import TrainerPanel from './pages/TrainerPanel';
import SocioPanel from './pages/SocioPanel';
import api from './services/api';
import {
  clearSession,
  getRouteForUser,
  getSessionUser,
  hasRole,
  hasRoleId,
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

  // Protección de rutas por Rol y rol_id de la Base de Datos
  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      if (!user) {
        navigate('/auth', true);
      } else if (!hasRoleId(user, [1]) || !hasRole(user, [ROLES.ADMINISTRADOR])) {
        navigate(getRouteForUser(user), true);
      }
    } else if (pathname.startsWith('/recepcion')) {
      if (!user) {
        navigate('/auth', true);
      } else if (!hasRoleId(user, [3]) || !hasRole(user, [ROLES.RECEPCIONISTA])) {
        navigate(getRouteForUser(user), true);
      }
    } else if (pathname.startsWith('/entrenador')) {
      if (!user) {
        navigate('/auth', true);
      } else if (!hasRoleId(user, [2]) || !hasRole(user, [ROLES.ENTRENADOR])) {
        navigate(getRouteForUser(user), true);
      }
    } else if (pathname.startsWith('/socio')) {
      if (!user) {
        navigate('/auth', true);
      } else if (!hasRoleId(user, [4]) || !hasRole(user, [ROLES.SOCIO])) {
        navigate(getRouteForUser(user), true);
      }
    }
  }, [pathname, user]);

  // Ruta /admin (Exclusiva para rol_id = 1: Administrador)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!user || !hasRoleId(user, [1]) || !hasRole(user, [ROLES.ADMINISTRADOR])) {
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

  // Ruta /recepcion (Exclusiva para rol_id = 3: Recepcionista)
  if (
    pathname === '/recepcion' ||
    pathname.startsWith('/recepcion/') ||
    pathname === '/recepcionista' ||
    pathname.startsWith('/recepcionista/')
  ) {
    if (!user || !hasRoleId(user, [3]) || !hasRole(user, [ROLES.RECEPCIONISTA])) {
      return null;
    }
    return (
      <ReceptionPanel
        user={user}
        onNavigate={navigate}
        onLogout={() => setUser(null)}
      />
    );
  }

  // Ruta /entrenador (Exclusiva para rol_id = 2: Entrenador)
  if (pathname === '/entrenador' || pathname.startsWith('/entrenador/')) {
    if (!user || !hasRoleId(user, [2]) || !hasRole(user, [ROLES.ENTRENADOR])) {
      return null;
    }
    return (
      <TrainerPanel
        user={user}
        onNavigate={navigate}
        onLogout={() => setUser(null)}
      />
    );
  }

  // Ruta /socio (Exclusiva para rol_id = 4: Socio)
  if (pathname === '/socio' || pathname.startsWith('/socio/')) {
    if (!user || !hasRoleId(user, [4]) || !hasRole(user, [ROLES.SOCIO])) {
      return null;
    }
    return (
      <SocioPanel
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
