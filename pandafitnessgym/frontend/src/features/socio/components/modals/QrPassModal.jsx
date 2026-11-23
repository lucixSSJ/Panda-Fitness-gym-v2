export default function QrPassModal({ isOpen, onClose, perfil, membresia }) {
    if (!isOpen) return null;

    const qrCodeValue = `PANDA-SOCIO-${perfil?.dni || '00000000'}`;
    const isActiva = Boolean(membresia?.activa);

    return (
        <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
                    aria-label="Cerrar pase QR"
                >
                    <i className="ph ph-x text-base"></i>
                </button>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-panda-red text-xs font-bold mb-2">
                    <i className="ph-fill ph-qr-code"></i>
                    <span>Acceso Torniquete</span>
                </div>

                <h3 className="text-xl font-bold text-gray-900">Pase Digital Panda</h3>
                <p className="text-xs text-gray-500 mt-1">
                    Presenta este código en recepción o en el lector óptico.
                </p>

                {/* Representación visual QR limpia */}
                <div className="my-5 mx-auto w-48 h-48 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center relative overflow-hidden">
                    <i className="ph ph-qr-code text-[128px] text-gray-900 leading-none"></i>
                    <span className="text-[10px] font-mono text-gray-500 mt-1">{qrCodeValue}</span>
                </div>

                <div className="bg-gray-50 rounded-2xl p-3.5 text-left space-y-1.5 border border-gray-100">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Socio</span>
                        <span className="font-bold text-gray-900">{perfil?.nombreCompleto || 'Socio'}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">DNI / Código</span>
                        <span className="font-mono font-semibold text-gray-800">
                            {perfil?.dni || '-'} ({perfil?.codigoSocio || 'PF'})
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Membresía</span>
                        <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                                isActiva
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-panda-red'
                            }`}
                        >
                            {membresia?.planNombre || 'Sin plan'} • {membresia?.estado || 'Vencida'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
