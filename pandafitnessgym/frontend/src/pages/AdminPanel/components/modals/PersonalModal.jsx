import { useEffect, useState } from 'react';
import {
  getPasswordChecks,
  validateEmail,
  validatePassword,
  validatePhone
} from '../../utils/personalValidation';

export default function PersonalModal({
  personalModalOpen,
  setPersonalModalOpen,
  editingPersonalId,
  personalForm,
  setPersonalForm,
  handlePersonalSubmit,
  handleConsultarDni,
  consultandoDni,
  guardandoPersonal
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordErrors, setShowPasswordErrors] = useState(false);

  useEffect(() => {
    if (!personalModalOpen) {
      setShowPasswordErrors(false);
      setShowPassword(false);
    }
  }, [personalModalOpen]);

  if (!personalModalOpen) return null;

  const isCreating = editingPersonalId === null;
  const emailCheck = validateEmail(personalForm.email);
  const phoneCheck = validatePhone(personalForm.telefono);
  const passwordValue = personalForm.password || '';
  const passwordRequired = isCreating;
  const passwordChecks = getPasswordChecks(passwordValue);
  const passwordCheck = validatePassword(passwordValue, { required: passwordRequired });
  const showPasswordRules = showPasswordErrors && !passwordCheck.valid;

  const passwordRuleItems = [
    { key: 'minLength', label: 'Mínimo 8 caracteres', ok: passwordChecks.minLength },
    { key: 'hasUpper', label: 'Al menos 1 mayúscula (A-Z)', ok: passwordChecks.hasUpper },
    { key: 'hasLower', label: 'Al menos 1 minúscula (a-z)', ok: passwordChecks.hasLower },
    { key: 'hasNumber', label: 'Al menos 1 número (0-9)', ok: passwordChecks.hasNumber },
    { key: 'hasSymbol', label: 'Al menos 1 símbolo (!@#$...)', ok: passwordChecks.hasSymbol },
    {
      key: 'noEdgeSpaces',
      label: 'Sin espacios al inicio ni al final',
      ok: passwordValue.length > 0 ? passwordChecks.noEdgeSpaces : false
    }
  ];

  const handleFormSubmit = (e) => {
    if (!passwordCheck.valid) {
      setShowPasswordErrors(true);
    } else {
      setShowPasswordErrors(false);
    }
    handlePersonalSubmit(e);
  };

  const handlePasswordChange = (e) => {
    const raw = e.target.value;
    // Bloquea espacios en blanco al principio o al final al escribir o pegar
    const sanitized = raw.replace(/^\s+|\s+$/g, '');
    setPersonalForm({ ...personalForm, password: sanitized });
  };

  return (
    <div
      id="modal-personal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardandoPersonal) setPersonalModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-user-plus"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {editingPersonalId !== null ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}
              </h3>
              <p className="text-xs text-gray-500">
                {editingPersonalId !== null
                  ? `Modificando datos de: ${personalForm.nombre} ${personalForm.apellido}`
                  : 'Consulta RENIEC por DNI y registra al personal en la base de datos'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardandoPersonal}
            onClick={() => setPersonalModalOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="overflow-y-auto p-6 space-y-4 no-scrollbar">
          {/* Fila 1: DNI / Documento * + Botón Consultar DNI */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              DNI / Documento <span className="text-panda-red">*</span>
            </label>
            <div className="flex items-stretch gap-3">
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={8}
                value={personalForm.dni}
                onChange={(e) => {
                  const soloNumeros = e.target.value.replace(/\D/g, '').slice(0, 8);
                  setPersonalForm({ ...personalForm, dni: soloNumeros });
                }}
                placeholder="8 dígitos"
                className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleConsultarDni}
                disabled={consultandoDni}
                className="bg-panda-blue hover:bg-panda-blueHover text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-panda-blue/20 transition-all flex items-center justify-center whitespace-nowrap disabled:opacity-60"
              >
                {consultandoDni ? 'Consultando...' : 'Consultar DNI'}
              </button>
            </div>
          </div>

          {/* Fila 2: Nombres* y Apellidos* */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nombres<span className="text-panda-red">*</span>
              </label>
              <input
                type="text"
                required
                value={personalForm.nombre}
                onChange={(e) => setPersonalForm({ ...personalForm, nombre: e.target.value })}
                placeholder="Ej: Diego"
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Apellidos<span className="text-panda-red">*</span>
              </label>
              <input
                type="text"
                required
                value={personalForm.apellido}
                onChange={(e) => setPersonalForm({ ...personalForm, apellido: e.target.value })}
                placeholder="Ej: Salazar Rivera"
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
            </div>
          </div>

          {/* Fila 3: Email* */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Email <span className="text-panda-red">*</span>
            </label>
            <input
              type="email"
              required
              value={personalForm.email}
              onChange={(e) =>
                setPersonalForm({
                  ...personalForm,
                  email: e.target.value.replace(/\s+/g, '')
                })
              }
              placeholder="usuario@pandafitness.com"
              className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 outline-none transition-all ${
                personalForm.email.length === 0
                  ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                  : emailCheck.valid
                    ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                    : 'border-red-400 focus:ring-red-200 focus:border-red-500'
              }`}
            />
            {personalForm.email.length > 0 && (
              <p
                className={`mt-1 text-[11px] font-medium flex items-center gap-1 ${
                  emailCheck.valid ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                <i
                  className={`ph ${
                    emailCheck.valid ? 'ph-check-circle' : 'ph-warning-circle'
                  } text-sm`}
                ></i>
                <span>{emailCheck.message}</span>
              </p>
            )}
          </div>

          {/* Fila 4: Contraseña* con checklist en tiempo real */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Contraseña{' '}
              {isCreating ? (
                <span className="text-panda-red">*</span>
              ) : (
                <span className="text-gray-400 font-normal">(opcional)</span>
              )}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required={passwordRequired}
                value={passwordValue}
                onChange={handlePasswordChange}
                onKeyDown={(e) => {
                  // Bloquea espacio al principio del campo
                  if (e.key === ' ' && e.currentTarget.selectionStart === 0) {
                    e.preventDefault();
                  }
                }}
                placeholder={isCreating ? 'Mín. 8 caracteres seguros' : 'Dejar vacío para mantener'}
                className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl pl-4 pr-10 py-2.5 focus:ring-2 outline-none transition-all ${
                  !showPasswordErrors || passwordValue.length === 0
                    ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                    : passwordCheck.valid
                      ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                      : 'border-red-400 focus:ring-red-200 focus:border-red-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700 transition-colors"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                <i className={`ph ${showPassword ? 'ph-eye-slash' : 'ph-eye'} text-lg`}></i>
              </button>
            </div>

            {showPasswordRules && (
              <div className="mt-2 p-3 rounded-xl bg-gray-50 border border-gray-200/80 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {passwordRuleItems.map((rule) => (
                  <div
                    key={rule.key}
                    className={`text-[11px] font-medium flex items-center gap-1.5 ${
                      rule.ok
                        ? 'text-emerald-600'
                        : passwordValue.length > 0
                          ? 'text-red-500'
                          : 'text-gray-500'
                    }`}
                  >
                    <i
                      className={`ph ${
                        rule.ok ? 'ph-check-circle' : 'ph-circle'
                      } text-sm flex-shrink-0`}
                    ></i>
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fila 5: Teléfono* y Rol* */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Teléfono <span className="text-panda-red">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={9}
                value={personalForm.telefono}
                onChange={(e) => {
                  const soloNumeros = e.target.value.replace(/\D/g, '').slice(0, 9);
                  setPersonalForm({ ...personalForm, telefono: soloNumeros });
                }}
                placeholder="9XXXXXXXX (9 dígitos)"
                className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 outline-none transition-all ${
                  personalForm.telefono.length === 0
                    ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                    : phoneCheck.valid
                      ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                      : 'border-red-400 focus:ring-red-200 focus:border-red-500'
                }`}
              />
              {personalForm.telefono.length > 0 && (
                <p
                  className={`mt-1 text-[11px] font-medium flex items-center gap-1 ${
                    phoneCheck.valid ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  <i
                    className={`ph ${
                      phoneCheck.valid ? 'ph-check-circle' : 'ph-warning-circle'
                    } text-sm`}
                  ></i>
                  <span>{phoneCheck.message}</span>
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Rol <span className="text-panda-red">*</span>
              </label>
              <select
                required
                value={personalForm.rol}
                onChange={(e) => setPersonalForm({ ...personalForm, rol: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
              >
                <option value="recepcionista">Recepcionista</option>
                <option value="entrenador">Entrenador</option>
                {editingPersonalId !== null && personalForm.rol === 'administrador' && (
                  <option value="administrador">Administrador</option>
                )}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              disabled={guardandoPersonal}
              onClick={() => setPersonalModalOpen(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardandoPersonal}
              className="bg-panda-blue hover:bg-panda-blueHover text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="ph ph-check font-bold mr-2"></i>
              <span>
                {guardandoPersonal
                  ? 'Guardando...'
                  : editingPersonalId !== null
                    ? 'Guardar Cambios'
                    : 'Guardar Usuario'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
