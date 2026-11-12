import { useState } from 'react';

export function useAdminTheme(triggerToast) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('panda_theme_admin') || localStorage.getItem('panda_theme') || 'light';
  });

  const isDark = theme === 'dark';

  const applyTheme = (newTheme, notify = true) => {
    setThemeState(newTheme);
    localStorage.setItem('panda_theme_admin', newTheme);
    localStorage.setItem('panda_theme', newTheme);

    if (notify && triggerToast) {
      triggerToast(
        'Apariencia Actualizada',
        newTheme === 'dark'
          ? 'Modo Oscuro activado en el Administrador.'
          : 'Modo Claro activado en el Administrador.'
      );
    }
  };

  const toggleTheme = () => {
    applyTheme(isDark ? 'light' : 'dark', true);
  };

  return {
    theme,
    isDark,
    applyTheme,
    toggleTheme
  };
}

