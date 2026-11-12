export default function DashboardView({ revenueCanvasRef, peakCanvasRef }) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Ingresos Mensuales</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                S/ 45,230.00
              </h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <i className="ph ph-trend-up text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-3 sm:mt-4 font-medium flex items-center">
            <i className="ph ph-arrow-up-right mr-1"></i>+12.5% vs mes anterior
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Miembros Activos</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">542</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-panda-blue">
              <i className="ph ph-users text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-3 sm:mt-4 font-medium flex items-center">
            <i className="ph ph-arrow-up-right mr-1"></i>+18 nuevas inscripciones
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">
                Tasa de Deserción (Churn)
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">3.2%</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-panda-red">
              <i className="ph ph-warning-circle text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 sm:mt-4">Objetivo: Mantener &lt; 5%</p>
        </div>

        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Ventas Inventario</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                S/ 3,450.00
              </h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <i className="ph ph-shopping-bag text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 sm:mt-4">Suplementos y Accesorios</p>
        </div>
      </div>

      {/* Gráficos Responsivos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Ingresos Brutos vs Proyección
            </h3>
            <span className="text-xs text-gray-400 font-medium">Primer Semestre 2026</span>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <canvas ref={revenueCanvasRef}></canvas>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">
            Horas Pico de Asistencia
          </h3>
          <div className="h-64 sm:h-72 w-full flex justify-center items-center">
            <canvas ref={peakCanvasRef}></canvas>
          </div>
          <p className="text-xs text-center text-gray-500 mt-2 bg-gray-50 py-1.5 px-2 rounded-md">
            <i className="ph ph-clock mr-1 text-panda-blue"></i>Pico máximo entre 18:00 y 20:00
          </p>
        </div>
      </div>
    </div>
  );
}

