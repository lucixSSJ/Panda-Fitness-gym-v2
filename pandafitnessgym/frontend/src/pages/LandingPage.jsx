import { useEffect, useRef, useState } from 'react';
import api, { getApiErrorMessage } from '../services/api';

export default function LandingPage({ onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('entrenamiento');
  const [contactForm, setContactForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    mensaje: ''
  });
  const [enviandoContacto, setEnviandoContacto] = useState(false);

  const menuRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    document.title = 'Panda Fitness Gym | Saca tu fuerza interior';

    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleGoToAuth = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/auth');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setEnviandoContacto(true);
    try {
      const res = await api.post('/contacto', contactForm);
      alert(res.data?.mensaje || '¡Gracias por escribirnos! Te contactaremos pronto.');
      setContactForm({ nombre: '', email: '', telefono: '', mensaje: '' });
    } catch (error) {
      alert(
        getApiErrorMessage(
          error,
          'No se pudo enviar tu mensaje en este momento. Intenta nuevamente.'
        )
      );
    } finally {
      setEnviandoContacto(false);
    }
  };

  return (
    <div className="min-h-screen text-[#F5F5F5]">
      <nav className="fixed w-full z-50 bg-panda-dark/90 backdrop-blur-md border-b border-panda-line">
        <div className="w-full px-6 lg:px-12">
          <div className="flex justify-between items-center h-20">
            {/* Logo Izquierda */}
            <div
              className="flex-1 flex justify-start items-center cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Panda Fitness Gym"
                className="h-14 sm:h-16 w-auto object-contain transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_16px_rgba(193,39,45,0.45)]"
              />
            </div>

            {/* Enlaces Centro */}
            <div className="hidden md:flex flex-[2] justify-center space-x-8 items-center">
              <a
                href="#servicios"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Servicios
              </a>
              <a
                href="#planes"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Planes
              </a>
              <a
                href="#equipo"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Equipo
              </a>
              <a
                href="#faq"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                FAQs
              </a>
            </div>

            {/* Redes y Botón Derecha */}
            <div className="flex-1 flex justify-end items-center space-x-4 sm:space-x-6">
              {/* Iconos Redes (Desktop & Mobile) */}
              <div className="flex items-center space-x-3 sm:space-x-5 text-gray-400">
                <a
                  href="https://www.facebook.com/profile.php?id=100087914775149"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors p-1"
                  aria-label="Facebook"
                >
                  <span className="sr-only">Facebook</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path
                      fillRule="evenodd"
                      d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/pandafitness.gym?dlrf=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors p-1"
                  aria-label="Instagram"
                >
                  <span className="sr-only">Instagram</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path
                      fillRule="evenodd"
                      d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>

              {/* Botón Desktop */}
              <a
                href="/auth"
                onClick={handleGoToAuth}
                className="hidden md:inline-block bg-panda-red hover:bg-panda-redHover text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-all shadow-lg shadow-panda-red/20"
              >
                Acceder
              </a>

              {/* Botón Mobile Toggle */}
              <div className="md:hidden flex items-center">
                <button
                  ref={btnRef}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMobileMenuOpen((prev) => !prev);
                  }}
                  className="text-gray-300 hover:text-white p-2 rounded-lg focus:outline-none transition-colors"
                  aria-label="Abrir menú"
                  aria-expanded={mobileMenuOpen}
                >
                  {!mobileMenuOpen ? (
                    <svg className="h-6 w-6 block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6 block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Menú Mobile Flotante a la Derecha */}
        <div
          ref={menuRef}
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } md:hidden absolute top-full right-4 sm:right-6 mt-2 w-64 bg-panda-dark/95 backdrop-blur-xl border border-panda-line rounded-2xl shadow-2xl p-4 z-50`}
        >
          <div className="flex flex-col space-y-1">
            <div className="flex items-center justify-center py-2 mb-2 border-b border-panda-line/60">
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Panda Fitness Gym"
                className="h-10 w-auto object-contain drop-shadow-md"
              />
            </div>
            <a
              href="#servicios"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-nav-link px-3.5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              Servicios
            </a>
            <a
              href="#planes"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-nav-link px-3.5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              Planes
            </a>
            <a
              href="#equipo"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-nav-link px-3.5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              Equipo
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-nav-link px-3.5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              FAQs
            </a>
            <div className="pt-2 border-t border-panda-line/60 mt-1">
              <a
                href="/auth"
                onClick={handleGoToAuth}
                className="mobile-nav-link block w-full py-2.5 bg-panda-red hover:bg-panda-redHover text-center rounded-xl font-bold text-sm text-white shadow-lg shadow-panda-red/20 transition-all"
              >
                Acceder
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden border-b border-panda-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
            <div className="lg:col-span-6 mb-12 lg:mb-0">
              <p className="text-panda-red font-semibold tracking-widest uppercase text-sm mb-4">
                Somos Panda Fitness
              </p>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
                Saca Tu <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-panda-red to-panda-blue">
                  Fuerza Interior
                </span>
              </h1>
              <p className="text-lg text-gray-400 mb-8 max-w-lg">
                ¡Bienvenido al gimnasio donde romperás tus límites! Ofrecemos entrenamiento, clases y comunidad.
                Cada gota de sudor es un paso hacia la grandeza.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#contacto"
                  className="bg-panda-red hover:bg-panda-redHover text-white text-center px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg shadow-panda-red/30"
                >
                  Comienza Ya
                </a>
                <a
                  href="#servicios"
                  className="border border-panda-line hover:border-gray-400 text-white text-center px-8 py-4 rounded-full font-bold text-lg transition-all"
                >
                  Ver Servicios
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] lg:aspect-square">
                <img
                  src="/imagenes/imgInicio/photoInicioAtletaEntrenandoEnPandaFitness.avif"
                  alt="Atleta entrenando duro en Panda Fitness"
                  className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-panda-dark via-transparent to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Estadísticas */}
      <section className="py-16 border-b border-panda-line bg-panda-dark/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-6 md:gap-12 lg:justify-between items-center">
            <div className="flex flex-col items-center justify-center w-40 h-40 rounded-full border border-panda-line hover:border-panda-red transition-colors">
              <span className="text-4xl font-bold text-white mb-1">500+</span>
              <span className="text-xs text-gray-400 uppercase tracking-wide text-center">
                Miembros
                <br />
                Actuales
              </span>
            </div>
            <div className="flex flex-col items-center justify-center w-40 h-40 rounded-full border border-panda-line hover:border-panda-red transition-colors">
              <span className="text-4xl font-bold text-white mb-1">50</span>
              <span className="text-xs text-gray-400 uppercase tracking-wide text-center">
                Clases
                <br />
                Semanales
              </span>
            </div>
            <div className="flex flex-col items-center justify-center w-40 h-40 rounded-full border border-panda-line hover:border-panda-blue transition-colors">
              <span className="text-4xl font-bold text-white mb-1">3</span>
              <span className="text-xs text-gray-400 uppercase tracking-wide text-center">
                Entrenadores
                <br />
                Expertos
              </span>
            </div>
            <div className="flex flex-col items-center justify-center w-40 h-40 rounded-full border border-panda-line hover:border-panda-blue transition-colors">
              <span className="text-4xl font-bold text-white mb-1">24/7</span>
              <span className="text-xs text-gray-400 uppercase tracking-wide text-center">
                Acceso
                <br />
                Total
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="py-24 border-b border-panda-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            {/* Columna Izquierda: Título y Controles */}
            <div className="lg:col-span-5 mb-12 lg:mb-0 border-r-0 lg:border-r border-panda-line lg:pr-8">
              <h2 className="text-4xl md:text-5xl lg:text-5xl font-bold mb-4 leading-tight">
                Características <br className="hidden sm:block" />
                Asombrosas
              </h2>
              <p className="text-gray-400 mb-10">
                Tu gimnasio, al alcance de un clic. Descubre lo que tenemos para ti.
              </p>

              <div className="flex flex-col gap-4">
                <button
                  onClick={() => setActiveTab('entrenamiento')}
                  className={`tab-btn w-full text-left px-6 py-4 rounded-lg transition-all ${
                    activeTab === 'entrenamiento'
                      ? 'bg-panda-red text-white font-semibold shadow-lg shadow-panda-red/20'
                      : 'border border-panda-line text-gray-400 hover:text-white'
                  }`}
                >
                  Entrenamiento
                </button>
                <button
                  onClick={() => setActiveTab('nutricion')}
                  className={`tab-btn w-full text-left px-6 py-4 rounded-lg transition-all ${
                    activeTab === 'nutricion'
                      ? 'bg-panda-red text-white font-semibold shadow-lg shadow-panda-red/20'
                      : 'border border-panda-line text-gray-400 hover:text-white'
                  }`}
                >
                  Nutrición
                </button>
                <button
                  onClick={() => setActiveTab('comunidad')}
                  className={`tab-btn w-full text-left px-6 py-4 rounded-lg transition-all ${
                    activeTab === 'comunidad'
                      ? 'bg-panda-red text-white font-semibold shadow-lg shadow-panda-red/20'
                      : 'border border-panda-line text-gray-400 hover:text-white'
                  }`}
                >
                  Comunidad
                </button>
              </div>
            </div>

            {/* Columna Derecha: Contenido Dinámico */}
            <div className="lg:col-span-7">
              {activeTab === 'entrenamiento' && (
                <div className="tab-content block animate-fade-in">
                  <h3 className="text-2xl font-bold mb-2">Entrenamiento</h3>
                  <p className="text-gray-400 mb-8">
                    Programas de entrenamiento personalizados que te harán sentir como un superhéroe. Máquinas de
                    última generación y peso libre.
                  </p>
                  <img
                    src="/imagenes/imgInicio/photoEntrenamientoAreaPesasLibres.avif"
                    alt="Área de pesas libres"
                    className="w-full h-80 object-cover rounded-xl shadow-2xl"
                  />
                </div>
              )}

              {activeTab === 'nutricion' && (
                <div className="tab-content block animate-fade-in">
                  <h3 className="text-2xl font-bold mb-2">Nutrición Inteligente</h3>
                  <p className="text-gray-400 mb-8">
                    Consejos de nutrición que son más sabrosos que una hamburguesa doble. Planes que hacen que comer
                    sano sea un placer.
                  </p>
                  <img
                    src="/imagenes/imgInicio/photoNutricionInteligenteComidaSaludable.avif"
                    alt="Comida saludable"
                    className="w-full h-80 object-cover rounded-xl shadow-2xl"
                  />
                </div>
              )}

              {activeTab === 'comunidad' && (
                <div className="tab-content block animate-fade-in">
                  <h3 className="text-2xl font-bold mb-2">Comunidad</h3>
                  <p className="text-gray-400 mb-8">
                    Conéctate con otros, porque levantar pesas es más divertido en grupo. Días de competencia y
                    eventos sociales.
                  </p>
                  <img
                    src="/imagenes/imgInicio/photoComunidadClaseGrupal.avif"
                    alt="Clase grupal de fitness"
                    className="w-full h-80 object-cover rounded-xl shadow-2xl"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Planes */}
      <section id="planes" className="py-24 border-b border-panda-line bg-panda-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Elige Tu Plan</h2>
            <p className="text-gray-400">
              Invierte en ti mismo. Tenemos opciones para cada tipo de objetivo y nivel de compromiso.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Plan 1 */}
            <div className="bg-panda-gray border border-panda-line rounded-2xl p-8 hover:border-panda-red transition-all duration-300">
              <img
                src="/imagenes/imgInicio/photoMembresiaActiva.avif"
                alt="Membresía Activa"
                className="w-full h-48 object-cover rounded-xl mb-6 grayscale hover:grayscale-0 transition-all"
              />
              <h3 className="text-xl font-bold mb-2">Membresía Activa</h3>

              <div className="mb-4">
                <div className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-0.5">Desde</div>
                <div className="text-sm line-through text-gray-500 font-medium mb-1">S/ 70,00</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-4xl font-black text-white">S/ 0,00*</span>
                  <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    100% OFF
                  </span>
                </div>
                <div className="text-sm text-gray-300 font-medium">
                  <span className="font-bold text-white">en el 1er mes</span>, después S/ 70,00/mes
                </div>
              </div>
              <p className="text-panda-red text-sm font-semibold mb-6">Acceso Total</p>
              <ul className="space-y-3 mb-8 text-gray-300 text-sm">
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Zona Libre de Pesas
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Máquinas Cardiovasculares
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  PandaFitness App - Entrenamiento personalizado
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  3 invitados al mes
                </li>
              </ul>
              <a
                href="#contacto"
                className="block w-full py-3 px-4 bg-transparent border border-panda-line hover:border-panda-red text-center rounded-lg font-bold transition-all"
              >
                Comprar Ahora
              </a>
            </div>

            {/* Plan 2 (Destacado) */}
            <div className="bg-panda-gray border-2 border-panda-red rounded-2xl p-8 relative transform md:-translate-y-4 shadow-2xl shadow-panda-red/10">
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-panda-red text-white px-4 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                Popular
              </div>
              <img
                src="/imagenes/imgInicio/photoPlanProPanda.avif"
                alt="Plan Pro"
                className="w-full h-48 object-cover rounded-xl mb-6"
              />
              <h3 className="text-xl font-bold mb-2">Plan Pro Panda</h3>

              <div className="mb-4">
                <div className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-0.5">Desde</div>
                <div className="text-sm line-through text-gray-500 font-medium mb-1">S/ 85,00</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-4xl font-black text-white">S/ 0,00*</span>
                  <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    100% OFF
                  </span>
                </div>
                <div className="text-sm text-gray-300 font-medium">
                  <span className="font-bold text-white">en el 1er mes</span>, después S/ 85,00/mes
                </div>
              </div>

              <p className="text-panda-red text-sm font-semibold mb-6">Resultados Rápidos</p>
              <ul className="space-y-3 mb-8 text-gray-300 text-sm">
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Todo lo de Membresía Activa
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  1 Asesoría Nutricional / mes
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Evaluación Física Inicial
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Entrenador Personal (3x sem)
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  5 invitados al mes
                </li>
              </ul>
              <a
                href="#contacto"
                className="block w-full py-3 px-4 bg-panda-red hover:bg-panda-redHover text-white text-center rounded-lg font-bold transition-all shadow-lg"
              >
                Comprar Ahora
              </a>
            </div>

            {/* Plan 3 */}
            <div className="bg-panda-gray border border-panda-line rounded-2xl p-8 hover:border-panda-blue transition-all duration-300">
              <img
                src="/imagenes/imgInicio/photoPlanInterdiario.avif"
                alt="Entrenamiento Personal"
                className="w-full h-48 object-cover rounded-xl mb-6 grayscale hover:grayscale-0 transition-all"
              />
              <h3 className="text-xl font-bold mb-2">Plan Interdiario</h3>

              <div className="mb-4">
                <div className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-0.5">Desde</div>
                <div className="text-sm line-through text-gray-500 font-medium mb-1">S/ 45,00</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-4xl font-black text-white">S/ 0,00*</span>
                  <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    100% OFF
                  </span>
                </div>
                <div className="text-sm text-gray-300 font-medium">
                  <span className="font-bold text-white">en el 1er mes</span>, después S/ 45,00/mes
                </div>
              </div>

              <p className="text-panda-blue text-sm font-semibold mb-6">A tu ritmo</p>
              <ul className="space-y-3 mb-8 text-gray-300 text-sm">
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  3 veces por semana en el gimnasio
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 mr-3 text-panda-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Todo lo de Membresía Activa
                </li>
                <li className="flex items-center text-gray-600">
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                  Asesoría Nutricional
                </li>
                <li className="flex items-center text-gray-600">
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                  Entrenador Personal
                </li>
                <li className="flex items-center text-gray-600">
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                  Invitado al mes
                </li>
              </ul>
              <a
                href="#contacto"
                className="block w-full py-3 px-4 bg-transparent border border-panda-line hover:border-panda-blue text-center rounded-lg font-bold transition-all"
              >
                Comprar Ahora
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Equipo */}
      <section id="equipo" className="py-24 border-b border-panda-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-4xl font-bold mb-4">Nuestro Equipo</h2>
            <p className="text-gray-400">
              Los mejores expertos en fitness están listos para ayudarte a alcanzar tus metas. Conoce a quienes
              transforman sudor en logros.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Miembro 1 */}
            <div className="team-card relative rounded-xl overflow-hidden aspect-[3/4] group border border-panda-line">
              <img
                src="/imagenes/imgInicio/photoEntrenadorPrincipal.avif"
                alt="Entrenador Principal"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="team-info absolute bottom-0 left-0 w-full p-6 translate-y-4 opacity-90 transition-all duration-300">
                <h4 className="text-xl font-bold text-white mb-1">Luis Gómez</h4>
                <p className="text-panda-red text-sm font-semibold mb-2">Entrenador Jefe</p>
                <p className="text-gray-300 text-xs">Especialista en hipertrofia y fuerza.</p>
              </div>
            </div>

            {/* Miembro 2 */}
            <div className="team-card relative rounded-xl overflow-hidden aspect-[3/4] group border border-panda-line">
              <img
                src="/imagenes/imgInicio/photoEntrenadoraFuncional.avif"
                alt="Entrenador Funcional"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="team-info absolute bottom-0 left-0 w-full p-6 translate-y-4 opacity-90 transition-all duration-300">
                <h4 className="text-xl font-bold text-white mb-1">Valeria Torres</h4>
                <p className="text-panda-red text-sm font-semibold mb-2">Entrenadora Funcional</p>
                <p className="text-gray-300 text-xs">Agilidad, resistencia y clases HIIT.</p>
              </div>
            </div>

            {/* Miembro 3 */}
            <div className="team-card relative rounded-xl overflow-hidden aspect-[3/4] group border border-panda-line">
              <img
                src="/imagenes/imgInicio/photoNutricionista.avif"
                alt="Especialista Nutrición"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="team-info absolute bottom-0 left-0 w-full p-6 translate-y-4 opacity-90 transition-all duration-300">
                <h4 className="text-xl font-bold text-white mb-1">Carlos Mendoza</h4>
                <p className="text-panda-blue text-sm font-semibold mb-2">Nutricionista</p>
                <p className="text-gray-300 text-xs">Dietética deportiva y composición corporal.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Historias de Éxito */}
      <section className="py-24 border-b border-panda-line bg-panda-dark/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-10 text-center">Historias de Éxito</h2>
          <div className="flex overflow-x-auto gap-6 pb-8 no-scrollbar snap-x">
            <div className="min-w-[300px] md:min-w-[400px] bg-panda-gray border border-panda-line p-8 rounded-xl snap-center">
              <div className="flex text-panda-red mb-4">★★★★★</div>
              <h4 className="text-lg font-bold mb-1">Impactantes Resultados</h4>
              <p className="text-sm text-gray-500 mb-4">Luciano Bances</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                &quot;Nunca creí que podría levantar tanto peso. Este lugar me ha hecho más fuerte en cuerpo y mente.
                El ambiente y los entrenadores son increíbles. ¡Gracias Panda Fitness!&quot;
              </p>
            </div>

            <div className="min-w-[300px] md:min-w-[400px] bg-panda-gray border border-panda-line p-8 rounded-xl snap-center">
              <div className="flex text-panda-red mb-4">★★★★★</div>
              <h4 className="text-lg font-bold mb-1">Increíble Comunidad</h4>
              <p className="text-sm text-gray-500 mb-4">Alonso Pacherrez</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                &quot;El ambiente es eléctrico y motivador. No hay mejor grupo con el que intentar esta locura de
                ponerse en forma. Venir aquí es la mejor parte de mi día.&quot;
              </p>
            </div>

            <div className="min-w-[300px] md:min-w-[400px] bg-panda-gray border border-panda-line p-8 rounded-xl snap-center">
              <div className="flex text-panda-red mb-4">★★★★★</div>
              <h4 className="text-lg font-bold mb-1">Expertos Reales</h4>
              <p className="text-sm text-gray-500 mb-4">Gustavo Manayay</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                &quot;Los entrenadores saben exactamente lo que hacen. Corrigieron mi postura y ahora entreno sin
                dolores. Muy recomendados, vale cada sol.&quot;
              </p>
            </div>

            <div className="min-w-[300px] md:min-w-[400px] bg-panda-gray border border-panda-line p-8 rounded-xl snap-center">
              <div className="flex text-panda-red mb-4">★★★★★</div>
              <h4 className="text-lg font-bold mb-1">Expertos Reales</h4>
              <p className="text-sm text-gray-500 mb-4">Gustavo Manayay</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                &quot;Los entrenadores saben exactamente lo que hacen. Corrigieron mi postura y ahora entreno sin
                dolores. Muy recomendados, vale cada sol.&quot;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes */}
      <section id="faq" className="py-24 border-b border-panda-line">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Preguntas Frecuentes</h2>
            <p className="text-gray-400">Aquí están las respuestas a lo que más te interesa.</p>
          </div>

          <div className="space-y-4">
            <details className="group bg-panda-gray border border-panda-line rounded-lg overflow-hidden">
              <summary className="flex justify-between items-center font-medium cursor-pointer list-none p-6 text-lg hover:text-panda-red transition-colors">
                ¿Cuáles son los horarios?
                <span className="transition group-open:rotate-180">
                  <svg
                    fill="none"
                    height="24"
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    width="24"
                  >
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
              <div className="text-gray-400 px-6 pb-6 pt-0">
                Nuestros horarios son de Lunes a Viernes de 6:00 AM a 10:00 PM y Sábados de 8:00 AM a 2:00 PM.
              </div>
            </details>

            <details className="group bg-panda-gray border border-panda-line rounded-lg overflow-hidden">
              <summary className="flex justify-between items-center font-medium cursor-pointer list-none p-6 text-lg hover:text-panda-red transition-colors">
                ¿Ofrecen clases grupales?
                <span className="transition group-open:rotate-180">
                  <svg
                    fill="none"
                    height="24"
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    width="24"
                  >
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
              <div className="text-gray-400 px-6 pb-6 pt-0">
                ¡Sí! Ofrecemos clases grupales como Spinning, Yoga, Boxeo y Entrenamiento Funcional. Puedes reservar tu
                cupo desde nuestra app.
              </div>
            </details>

            <details className="group bg-panda-gray border border-panda-line rounded-lg overflow-hidden">
              <summary className="flex justify-between items-center font-medium cursor-pointer list-none p-6 text-lg hover:text-panda-red transition-colors">
                ¿Aceptan diferentes métodos de pago?
                <span className="transition group-open:rotate-180">
                  <svg
                    fill="none"
                    height="24"
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    width="24"
                  >
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
              <div className="text-gray-400 px-6 pb-6 pt-0">
                Aceptamos transferencias bancarias, Yape, Plin y efectivo en recepción.
              </div>
            </details>

            <details className="group bg-panda-gray border border-panda-line rounded-lg overflow-hidden">
              <summary className="flex justify-between items-center font-medium cursor-pointer list-none p-6 text-lg hover:text-panda-red transition-colors">
                ¿Puedo hacer una prueba gratis?
                <span className="transition group-open:rotate-180">
                  <svg
                    fill="none"
                    height="24"
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    width="24"
                  >
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
              <div className="text-gray-400 px-6 pb-6 pt-0">
                Claro que sí. Ofrecemos un &quot;Pase Panda&quot; de 1 día gratuito para residentes locales. Solo
                necesitas traer tu DNI y registrarte en recepción.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="py-24 border-b border-panda-line bg-panda-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16">
            {/* Formulario */}
            <div className="mb-16 lg:mb-0">
              <h2 className="text-4xl font-bold mb-2">Contáctanos</h2>
              <p className="text-gray-400 mb-10">
                ¿Tienes preguntas? Estamos aquí para ayudarte a sacar tu fuerza interior.
              </p>

              <form className="space-y-6" onSubmit={handleContactSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <input
                      type="text"
                      id="nombre"
                      placeholder="Nombre completo"
                      required
                      value={contactForm.nombre}
                      onChange={(e) => setContactForm({ ...contactForm, nombre: e.target.value })}
                      className="w-full bg-panda-gray border border-panda-line rounded-lg px-4 py-3 text-white focus:outline-none focus:border-panda-red transition-colors"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      id="email"
                      placeholder="Email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full bg-panda-gray border border-panda-line rounded-lg px-4 py-3 text-white focus:outline-none focus:border-panda-red transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <input
                    type="tel"
                    id="telefono"
                    placeholder="Teléfono"
                    required
                    value={contactForm.telefono}
                    onChange={(e) => setContactForm({ ...contactForm, telefono: e.target.value })}
                    className="w-full bg-panda-gray border border-panda-line rounded-lg px-4 py-3 text-white focus:outline-none focus:border-panda-red transition-colors"
                  />
                </div>
                <div>
                  <textarea
                    id="mensaje"
                    rows="4"
                    placeholder="¿En qué podemos ayudarte?"
                    required
                    value={contactForm.mensaje}
                    onChange={(e) => setContactForm({ ...contactForm, mensaje: e.target.value })}
                    className="w-full bg-panda-gray border border-panda-line rounded-lg px-4 py-3 text-white focus:outline-none focus:border-panda-red transition-colors resize-none"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={enviandoContacto}
                  className="bg-panda-red hover:bg-panda-redHover text-white font-bold py-3 px-8 rounded-lg transition-colors w-full sm:w-auto disabled:opacity-60"
                >
                  {enviandoContacto ? 'Enviando...' : 'Enviar Mensaje'}
                </button>
              </form>
            </div>

            {/* Mapa e Info */}
            <div className="flex flex-col">
              <div className="grid grid-cols-2 gap-8 mb-8 border-b border-panda-line pb-8">
                <div>
                  <h4 className="text-lg font-bold mb-2">Email</h4>
                  <a
                    href="mailto:pandafitnessgymm@gmail.com"
                    className="text-gray-400 hover:text-panda-red transition-colors"
                  >
                    pandafitnessgymm@gmail.com
                  </a>
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Teléfono</h4>
                  <p className="text-gray-400">+51 903 550 751</p>
                </div>
                <div className="col-span-2">
                  <h4 className="text-lg font-bold mb-2">Ubicación</h4>
                  <p className="text-gray-400">
                    Calle Mercedes Gordillo y Mateo Pumacahua #152, Santa Rosa, Chiclayo, Lambayeque, Perú
                  </p>
                </div>
              </div>

              <div className="flex-grow rounded-xl overflow-hidden border border-panda-line min-h-[300px] relative filter grayscale hover:grayscale-0 transition-all duration-500">
                <iframe
                  title="Ubicación Panda Fitness Gym"
                  src="https://www.google.com/maps/embed?pb=!4v1792360942722!6m8!1m7!1sHzt_k7zXE1Bvg6X6MLj6Vw!2m2!1d-6.878308401645234!2d-79.92500886736742!3f115.61709433282545!4f3.663377405692941!5f0.9140930444594022"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '300px' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div
            className="flex items-center mb-4 md:mb-0 group cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img
              src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
              alt="Panda Fitness Gym"
              className="h-12 sm:h-14 w-auto object-contain transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(193,39,45,0.4)]"
            />
          </div>
          <p className="text-gray-500 text-sm text-center md:text-left">
            &copy; 2026 Panda Fitness Gym. Todos los derechos reservados.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a
              href="https://www.facebook.com/profile.php?id=100087914775149"
              target="_blank"
              rel="noreferrer"
              className="text-gray-500 hover:text-white"
            >
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                  clipRule="evenodd"
                />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/pandafitness.gym?dlrf=ZDNlZDc0MzIxNw=="
              target="_blank"
              rel="noreferrer"
              className="text-gray-500 hover:text-white"
            >
              <span className="sr-only">Instagram</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                  clipRule="evenodd"
                />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

