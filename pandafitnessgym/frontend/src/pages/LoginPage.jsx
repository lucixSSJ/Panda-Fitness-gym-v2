import { useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../services/api';
import { getRouteForUser, saveSession } from '../utils/auth';

export default function LoginPage({ onNavigate, onLoginSuccess }) {
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.title = 'Iniciar Sesión | Panda Fitness Gym';
    window.scrollTo(0, 0);
  }, []);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3300);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', {
        dni: dni.trim(),
        password
      });

      const { token, usuario, redirectTo, mensaje } = response.data;
      saveSession(token, usuario);
      if (onLoginSuccess) {
        onLoginSuccess(usuario);
      }

      showToast(mensaje || '¡Sesión iniciada correctamente!', 'success');

      const destino = redirectTo || getRouteForUser(usuario);
      setTimeout(() => {
        onNavigate(destino);
      }, 900);
    } catch (error) {
      const errorMsg = getApiErrorMessage(
        error,
        'No se pudo conectar con el servidor o las credenciales son inválidas.'
      );
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoHome = (e, hash = '') => {
    e.preventDefault();
    onNavigate('/' + hash);
  };

  return (
    <div className="min-h-screen flex text-[#F5F5F5] bg-noise">
      {/* Mitad Izquierda: Imagen Motivacional (Oculta en móviles) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-panda-dark items-center justify-center overflow-hidden">
        {/* Imagen de fondo */}
        <img
          src="/imagenes/imgLogin/photoInicioSesion.avif"
          alt="Atleta entrenando"
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-60 mix-blend-overlay"
        />

        {/* Gradiente para oscurecer y dar estilo */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-panda-red/20 to-transparent mix-blend-multiply"></div>

        {/* Contenido sobre la imagen */}
        <div className="relative z-10 p-12 text-center flex flex-col items-center">
          <div className="mb-6 flex flex-col items-center justify-center">
            <div className="relative group cursor-pointer" onClick={(e) => handleGoHome(e)}>
              <div className="absolute -inset-3 bg-gradient-to-r from-panda-red/30 via-red-600/20 to-panda-blue/30 rounded-full blur-2xl opacity-60 group-hover:opacity-100 transition-all duration-700"></div>
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Logo Panda Fitness Gym"
                className="relative w-64 sm:w-72 md:w-80 h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)] transition-all duration-500 group-hover:scale-105"
              />
            </div>
          </div>
          <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
            Tu mejor versión <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-panda-red to-red-400">
              te está esperando.
            </span>
          </h2>
          <p className="text-gray-300 text-lg max-w-md mx-auto leading-relaxed">
            Únete a la comunidad más fuerte. Cada gota de sudor es un paso hacia la grandeza.
          </p>
        </div>
      </div>

      {/* Mitad Derecha: Formulario de Login */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 relative bg-panda-dark border-l border-panda-line">
        {/* Botón Volver (Posicionado arriba a la izquierda del contenedor derecho) */}
        <a
          href="/"
          onClick={(e) => handleGoHome(e)}
          className="absolute top-8 left-8 flex items-center text-gray-400 hover:text-white transition-colors group"
        >
          <svg
            className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            ></path>
          </svg>
          <span className="text-sm font-medium">Volver al inicio</span>
        </a>

        {/* Contenedor del Formulario */}
        <div className="w-full max-w-md mt-12 lg:mt-0">
          {/* Título y Subtítulo móvil */}
          <div className="mb-10 lg:text-left text-center">
            {/* Logo móvil */}
            <div className="lg:hidden flex flex-col items-center justify-center mb-6">
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Logo Panda Fitness Gym"
                className="w-44 sm:w-48 h-auto object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)] mb-2"
              />
            </div>
            {/* Badge en desktop */}
            <div className="hidden lg:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-panda-line/80 mb-4 backdrop-blur-sm">
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Logo Panda Fitness Gym"
                className="h-7 w-auto object-contain"
              />
              <span className="text-xs uppercase tracking-wider text-gray-300 font-bold">
                Portal de Socios
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Bienvenido de vuelta</h1>
            <p className="text-gray-400">Ingresa tus datos para acceder a tu rutina.</p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Campo DNI */}
            <div>
              <label htmlFor="dni" className="block text-sm font-medium text-gray-300 mb-2">
                DNI
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                    ></path>
                  </svg>
                </div>
                <input
                  type="text"
                  id="dni"
                  required
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  className="w-full bg-panda-gray border border-panda-line rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-panda-red focus:border-transparent transition-all placeholder-gray-600"
                  placeholder="00000000"
                />
              </div>
            </div>

            {/* Campo Contraseña */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                  Contraseña
                </label>
              </div>
              <div className="relative mb-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    ></path>
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-panda-gray border border-panda-line rounded-lg pl-10 pr-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-panda-red focus:border-transparent transition-all placeholder-gray-600"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-white transition-colors focus:outline-none"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {!showPassword ? (
                    <svg className="h-5 w-5 block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      ></path>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      ></path>
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                      ></path>
                    </svg>
                  )}
                </button>
              </div>

              <a
                href="#forgot"
                onClick={(e) => e.preventDefault()}
                className="text-sm font-medium text-panda-red hover:text-panda-redHover transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Botón Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-panda-red hover:bg-panda-redHover text-white font-bold py-3.5 px-4 rounded-lg transition-all shadow-lg shadow-panda-red/20 transform active:scale-[0.98] flex justify-center items-center ${
                isLoading ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Ingresando...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          {/* Registro */}
          <p className="mt-8 text-center text-sm text-gray-400">
            ¿Aún no eres miembro?{' '}
            <a
              href="/#planes"
              onClick={(e) => handleGoHome(e, '#planes')}
              className="font-semibold text-white hover:text-panda-red transition-colors"
            >
              Ve los planes disponibles aquí
            </a>
          </p>
        </div>
      </div>

      {/* Sistema de Notificaciones Elegante (Toast) */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`transform transition-all duration-300 flex items-center w-full max-w-xs p-4 text-white rounded-lg shadow-lg shadow-black/50 bg-panda-gray border-l-4 ${
              toast.type === 'error' ? 'border-red-500' : 'border-green-500'
            }`}
          >
            <div
              className={`inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg ${
                toast.type === 'error' ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'
              }`}
            >
              {toast.type === 'error' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              )}
            </div>
            <div className="ml-3 text-sm font-medium">{toast.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
