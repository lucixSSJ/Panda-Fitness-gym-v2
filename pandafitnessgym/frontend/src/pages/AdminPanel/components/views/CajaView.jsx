import { useState } from 'react';
import HistorialVentasPanel from '../../../../features/ventas/components/HistorialVentasPanel';

export default function CajaView({ cajas, setCajas, triggerToast }) {
  const [cajaSubTab, setCajaSubTab] = useState('cierres');

  return (
    <div className="admin-view space-y-5 block animate-fade-in">
      {/* Sub-pestañas de Caja: Cierres de Caja | Historial de Ventas */}
      <div className="flex items-center space-x-2 border-b border-gray-200 bg-white px-4 pt-2 rounded-xl shadow-sm">
        <button
          type="button"
          onClick={() => setCajaSubTab('cierres')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            cajaSubTab === 'cierres'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <i className="ph ph-shield-check text-lg"></i>
          <span>Cierres de Caja</span>
          {cajas.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">
              {cajas.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setCajaSubTab('ventas')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            cajaSubTab === 'ventas'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <i className="ph ph-receipt text-lg"></i>
          <span>Historial de Ventas</span>
        </button>
      </div>

      {cajaSubTab === 'ventas' ? (
        <HistorialVentasPanel mode="admin" triggerToast={triggerToast} />
      ) : (
        <div className="space-y-6">
          <div className="bg-panda-blue text-white rounded-xl p-5 sm:p-6 shadow-md shadow-panda-blue/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold">
                Cierres de Caja Pendientes de Auditoría
              </h2>
              <p className="text-blue-100 text-xs sm:text-sm mt-1">
                Revisa las diferencias declaradas por los recepcionistas antes de aprobar.
              </p>
            </div>
            <i className="ph ph-shield-check text-4xl sm:text-5xl opacity-80 self-end sm:self-auto flex-shrink-0"></i>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                    <th className="p-4 font-semibold">Fecha y Turno</th>
                    <th className="p-4 font-semibold">Responsable</th>
                    <th className="p-4 font-semibold">Sistema (Esperado)</th>
                    <th className="p-4 font-semibold">Caja (Real)</th>
                    <th className="p-4 font-semibold">Diferencia</th>
                    <th className="p-4 font-semibold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-gray-100">
                  {cajas.map((c) => (
                    <tr
                      key={c.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        c.diferencia < 0 ? 'bg-red-50/20' : ''
                      }`}
                    >
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{c.fecha}</p>
                        <p className="text-xs text-gray-500">{c.turno}</p>
                      </td>
                      <td className="p-4 text-gray-600">{c.responsable}</td>
                      <td className="p-4 text-gray-600">S/ {c.esperado.toFixed(2)}</td>
                      <td className="p-4 font-medium text-gray-900">S/ {c.real.toFixed(2)}</td>
                      <td className="p-4">
                        {c.diferencia === 0 ? (
                          <span className="text-green-600 font-bold">S/ 0.00</span>
                        ) : (
                          <span className="text-panda-red font-bold">
                            - S/ {Math.abs(c.diferencia).toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {c.diferencia === 0 ? (
                          <button
                            onClick={() => {
                              setCajas((prev) => prev.filter((item) => item.id !== c.id));
                              triggerToast(
                                'Cierre Aprobado',
                                `Se aprobó el cierre de caja de ${c.responsable}.`
                              );
                            }}
                            className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                          >
                            Aprobar
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              triggerToast(
                                'Auditoría en Revisión',
                                `Se notificó a ${c.responsable} por la diferencia de S/ ${Math.abs(
                                  c.diferencia
                                ).toFixed(2)}.`
                              )
                            }
                            className="bg-panda-red hover:bg-panda-redHover text-white px-3 py-1.5 rounded text-xs font-bold transition-colors"
                          >
                            Revisar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

