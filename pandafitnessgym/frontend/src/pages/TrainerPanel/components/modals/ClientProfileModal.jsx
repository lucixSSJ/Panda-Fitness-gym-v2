import { useEffect, useState } from 'react';

export default function ClientProfileModal({
  alumno,
  fichaData,
  cargandoFicha,
  onClose,
  onOpenAssignRoutine,
  onSaveAntropometria,
  onSaveNota,
  triggerToast
}) {
  const [activeTab, setActiveTab] = useState('historial');
  const [peso, setPeso] = useState('75.0');
  const [estatura, setEstatura] = useState('175');
  const [cintura, setCintura] = useState('');
  const [pecho, setPecho] = useState('');
  const [notaTexto, setNotaTexto] = useState('');
  const [guardandoMedidas, setGuardandoMedidas] = useState(false);
  const [guardandoNota, setGuardandoNota] = useState(false);

  useEffect(() => {
    if (!alumno) return;
    setActiveTab('historial');
  }, [alumno]);

  useEffect(() => {
    if (fichaData?.antropometria) {
      setPeso(String(fichaData.antropometria.peso_kg ?? '75.0'));
      setEstatura(String(fichaData.antropometria.estatura_cm ?? '175'));
      setCintura(fichaData.antropometria.cintura_cm ? String(fichaData.antropometria.cintura_cm) : '');
      setPecho(fichaData.antropometria.pecho_cm ? String(fichaData.antropometria.pecho_cm) : '');
    } else {
      setPeso('75.0');
      setEstatura('175');
      setCintura('');
      setPecho('');
    }
    setNotaTexto(fichaData?.nota || '');
  }, [fichaData]);

  if (!alumno) return null;

  const pesoNum = parseFloat(peso) || 0;
  const estaturaNum = parseFloat(estatura) || 0;
  const imcValue =
    pesoNum > 0 && estaturaNum > 0
      ? (pesoNum / ((estaturaNum / 100) * (estaturaNum / 100))).toFixed(1)
      : '0.0';
  const imcFloat = parseFloat(imcValue);
  let imcStatus = 'Peso Normal';
  if (imcFloat > 0 && imcFloat < 18.5) imcStatus = 'Bajo peso';
  else if (imcFloat >= 25 && imcFloat <= 29.9) imcStatus = 'Sobrepeso';
  else if (imcFloat >= 30) imcStatus = 'Obesidad';

  const handleMedidasSubmit = async (e) => {
    e.preventDefault();
    setGuardandoMedidas(true);
    try {
      await onSaveAntropometria(alumno.id, {
        peso_kg: peso,
        estatura_cm: estatura,
        cintura_cm: cintura || null,
        pecho_cm: pecho || null
      });
    } catch (error) {
      triggerToast(
        'Error',
        error.response?.data?.mensaje || 'No se pudieron guardar las medidas.',
        'error'
      );
    } finally {
      setGuardandoMedidas(false);
    }
  };

  const handleNotaSave = async () => {
    setGuardandoNota(true);
    try {
      await onSaveNota(alumno.id, notaTexto);
    } catch (error) {
      triggerToast(
        'Error',
        error.response?.data?.mensaje || 'No se pudo guardar la anotación.',
        'error'
      );
    } finally {
      setGuardandoNota(false);
    }
  };

  return (
    <div
      id="modal-ficha"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex justify-center items-end sm:items-center p-0 sm:p-4"
    >
      <div className="w-full max-w-3xl bg-white flex flex-col rounded-t-2xl sm:rounded-2xl shadow-2xl h-[92vh] sm:h-auto sm:max-h-[90vh] overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 -ml-1 text-gray-500 hover:text-gray-900 active:bg-gray-100 rounded-lg transition-colors"
              aria-label="Volver"
            >
              <i className="ph ph-arrow-left text-xl font-bold"></i>
            </button>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-gray-900">
                Ficha Técnica de Alumno
              </h2>
              <p className="text-xs text-gray-500">Historial de entrenamientos y antropometría</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Resumen de Alumno */}
        <div className="p-4 sm:p-6 bg-gray-50 border-b border-gray-200 flex-shrink-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-black border border-blue-200 flex-shrink-0 shadow-sm">
                {alumno.iniciales}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-bold text-gray-900">{alumno.nombre}</h1>
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-semibold">
                    {alumno.estadoLabel}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Plan: <strong className="text-panda-blue">{alumno.plan}</strong> • DNI:{' '}
                  {alumno.dni}
                </p>
              </div>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() =>
                  triggerToast('Contacto', `Abriendo chat de WhatsApp con ${alumno.nombre}...`)
                }
                className="flex-1 sm:flex-none bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <i className="ph ph-whatsapp-logo text-green-600 text-base"></i> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => onOpenAssignRoutine(alumno.id)}
                className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-panda-blue/20"
              >
                <i className="ph ph-plus-circle text-base"></i> Asignar Rutina
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white px-4 flex-shrink-0">
          {[
            { id: 'historial', label: 'Historial de Rutinas' },
            { id: 'medidas', label: 'Antropometría & IMC' },
            { id: 'notas', label: 'Notas del Coach' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'text-panda-blue border-panda-blue'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contenido de Tabs */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 no-scrollbar bg-white">
          {cargandoFicha ? (
            <div className="py-12 text-center text-gray-500">
              <i className="ph ph-spinner animate-spin text-2xl text-panda-blue mb-2"></i>
              <p className="text-xs">Cargando historial desde la base de datos...</p>
            </div>
          ) : (
            <>
              {/* Tab 1: Historial de Rutinas */}
              {activeTab === 'historial' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                      Rutinas Asignadas
                    </h3>
                    <span className="text-xs text-gray-500">
                      Total: {fichaData.rutinas?.length || 0}
                    </span>
                  </div>

                  {!fichaData.rutinas || fichaData.rutinas.length === 0 ? (
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
                      <i className="ph ph-barbell text-3xl text-gray-300 mb-2"></i>
                      <p className="text-sm font-semibold text-gray-700">
                        Sin rutinas asignadas todavía
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Usa el botón &quot;Asignar Rutina&quot; para vincular un plan de entrenamiento.
                      </p>
                    </div>
                  ) : (
                    fichaData.rutinas.map((rutina) => (
                      <div
                        key={rutina.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-panda-blue transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                rutina.activa
                                  ? 'text-panda-blue bg-blue-50 border-blue-100'
                                  : 'text-gray-600 bg-gray-100 border-gray-200'
                              }`}
                            >
                              {rutina.activa ? 'Rutina Activa' : 'Histórico'} •{' '}
                              {rutina.frecuenciaSemanal}
                            </span>
                            <p className="text-sm font-bold text-gray-900 mt-1">{rutina.nombre}</p>
                          </div>
                          <span className="text-xs text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg font-semibold">
                            {rutina.vigencia}
                          </span>
                        </div>
                        {rutina.ejercicios && rutina.ejercicios.length > 0 && (
                          <div className="space-y-1.5 border-t border-gray-100 pt-3">
                            {rutina.ejercicios.map((ej, i) => (
                              <div
                                key={`${rutina.id}-ej-${i}`}
                                className="flex justify-between text-xs text-gray-600"
                              >
                                <span>{ej}</span>
                                <span className="font-semibold text-gray-800">Incluido</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Antropometría & IMC */}
              {activeTab === 'medidas' && (
                <div className="space-y-4">
                  <div className="bg-panda-blue text-white rounded-xl p-4 sm:p-5 shadow-sm shadow-panda-blue/20">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-medium text-blue-100">
                          Índice de Masa Corporal (IMC)
                        </p>
                        <div className="flex items-baseline mt-1 gap-2">
                          <span className="text-3xl sm:text-4xl font-black">{imcValue}</span>
                          <span className="text-xs sm:text-sm font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
                            {imcStatus}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-blue-100">Rango Saludable</p>
                        <p className="text-xs font-bold text-white mt-0.5">18.5 - 24.9 kg/m²</p>
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleMedidasSubmit}
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 space-y-4"
                  >
                    <h4 className="font-bold text-gray-900 text-sm border-b border-gray-200 pb-2">
                      Registro de Medidas Físicas
                    </h4>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Peso Corporal (kg)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={peso}
                          onChange={(e) => setPeso(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Estatura (cm)
                        </label>
                        <input
                          type="number"
                          required
                          value={estatura}
                          onChange={(e) => setEstatura(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Cintura (cm)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={cintura}
                          onChange={(e) => setCintura(e.target.value)}
                          placeholder="Ej. 82.0"
                          className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Pecho / Torso (cm)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={pecho}
                          onChange={(e) => setPecho(e.target.value)}
                          placeholder="Ej. 102.5"
                          className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={guardandoMedidas}
                      className="w-full bg-gray-900 hover:bg-black disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all shadow-md active:scale-[0.98] text-sm"
                    >
                      {guardandoMedidas ? 'Guardando...' : 'Guardar Nuevas Medidas'}
                    </button>
                  </form>
                </div>
              )}

              {/* Tab 3: Notas del Coach */}
              {activeTab === 'notas' && (
                <div className="space-y-4">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Anotaciones del Entrenador
                    </label>
                    <textarea
                      rows="4"
                      value={notaTexto}
                      onChange={(e) => setNotaTexto(e.target.value)}
                      placeholder="Escribe aquí observaciones técnicas, historial de molestias o recomendaciones..."
                      className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    ></textarea>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={guardandoNota}
                        onClick={handleNotaSave}
                        className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all"
                      >
                        {guardandoNota ? 'Guardando...' : 'Guardar Anotación'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
