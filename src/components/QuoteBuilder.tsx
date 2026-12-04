import { useMemo, useState } from 'react';

type ServiceType = 'Vuelo Nacional' | 'Vuelo Internacional' | 'Paquete Turístico' | 'Seguro de Viaje';

const QUICK_ROUTES = [
  { label: 'Caracas → Madrid', origin: 'Caracas', destination: 'Madrid, España', type: 'Vuelo Internacional' as ServiceType },
  { label: 'Caracas → Panamá', origin: 'Caracas', destination: 'Ciudad de Panamá', type: 'Vuelo Internacional' as ServiceType },
  { label: 'Caracas → Bogotá', origin: 'Caracas', destination: 'Bogotá, Colombia', type: 'Vuelo Internacional' as ServiceType },
  { label: 'Caracas → Los Roques', origin: 'Caracas', destination: 'Los Roques, Venezuela', type: 'Paquete Turístico' as ServiceType },
  { label: 'Caracas → Margarita', origin: 'Caracas', destination: 'Isla de Margarita, Venezuela', type: 'Paquete Turístico' as ServiceType },
];

export default function QuoteBuilder() {
  const [serviceType, setServiceType] = useState<ServiceType>('Vuelo Internacional');
  const [origin, setOrigin] = useState('Caracas');
  const [destination, setDestination] = useState('Madrid, España');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [withPet, setWithPet] = useState(false);
  const [needWheelchair, setNeedWheelchair] = useState(false);
  const [needInsurance, setNeedInsurance] = useState(true);
  const [extraBaggage, setExtraBaggage] = useState(false);
  const [notes, setNotes] = useState('');

  const smartTips = useMemo(() => {
    const tips: string[] = [];
    const destLower = destination.toLowerCase();

    if (serviceType === 'Vuelo Internacional' || serviceType === 'Seguro de Viaje' || destLower.includes('madrid') || destLower.includes('europa')) {
      tips.push('Pasaporte vigente con al menos 6 meses de validez al ingresar.');
    } else {
      tips.push('Cédula de identidad laminada vigente o pasaporte para embarque nacional.');
    }

    if (destLower.includes('madrid') || destLower.includes('espa') || destLower.includes('europa')) {
      tips.push('Espacio Schengen exige seguro médico de viaje mínimo de 30.000 EUR.');
    } else if (needInsurance) {
      tips.push('Incluiremos opciones de cobertura médica 24/7 y protección de equipaje.');
    }

    if (destLower.includes('colombia') || destLower.includes('bogot') || destLower.includes('medell')) {
      tips.push('Recuerda completar el formulario Check-Mig antes de tu vuelo hacia o desde Colombia.');
    }

    if (destLower.includes('roques')) {
      tips.push('Para Los Roques se recomienda equipaje ligero y flexible acorde a aeronaves regionales.');
    }

    if (children > 0 || infants > 0) {
      tips.push('Si el menor viaja con un solo padre o tercero internacionalmente, requiere permiso notariado / LOPNNA.');
    }

    if (withPet) {
      tips.push('Verificaremos cupo PETC/AVIH disponible y requisitos sanitarios (INSAI y vacunas).');
    }

    if (needWheelchair) {
      tips.push('Coordinaremos la asistencia gratuita de silla de ruedas (WCHR/WCHS/WCHC) 48-72h antes.');
    }

    return tips;
  }, [serviceType, destination, needInsurance, children, infants, withPet, needWheelchair]);

  const whatsappUrl = useMemo(() => {
    const extras: string[] = [];
    if (withPet) extras.push('Viajo con mascota');
    if (needWheelchair) extras.push('Asistencia silla de ruedas');
    if (needInsurance) extras.push('Incluir seguro de viaje');
    if (extraBaggage) extras.push('Equipaje facturado adicional');

    const lines = [
      'Hola M&V Travel Agency, quisiera asesoría con los siguientes detalles:',
      `• Servicio: ${serviceType}`,
      `• Ruta: ${origin || 'Por definir'} → ${destination || 'Por definir'}`,
      `• Fechas: ${departureDate || 'Flexible'} / Regreso: ${returnDate || 'Solo ida o flexible'}`,
      `• Pasajeros: ${adults} adulto(s)${children > 0 ? `, ${children} niño(s)` : ''}${infants > 0 ? `, ${infants} bebé(s)` : ''}`,
    ];

    if (extras.length > 0) {
      lines.push(`• Requerimientos: ${extras.join(', ')}`);
    }
    if (notes.trim()) {
      lines.push(`• Notas: ${notes.trim()}`);
    }

    return `https://wa.me/584121752436?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [serviceType, origin, destination, departureDate, returnDate, adults, children, infants, withPet, needWheelchair, needInsurance, extraBaggage, notes]);

  return (
    <section id="cotizador" className="py-20 lg:py-24 bg-white dark:bg-navy-950 border-t border-slate-100 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 reveal">
          <span className="inline-block px-3.5 py-1 rounded-full bg-gold-500/15 text-gold-600 dark:text-gold-400 font-semibold text-xs uppercase tracking-wider border border-gold-400/25 mb-3">
            Planificador Inteligente de Viaje
          </span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
            Arma tu Solicitud de Viaje en Segundos
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Configura tu ruta, pasajeros y necesidades especiales. Te mostramos las recomendaciones clave al instante y enviamos tu resumen directo por WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch reveal">
          {/* Panel Izquierdo: Configurador */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            {/* Tipo de Servicio */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-gold-400 mb-2.5">
                1. ¿Qué deseas planificar?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['Vuelo Nacional', 'Vuelo Internacional', 'Paquete Turístico', 'Seguro de Viaje'] as ServiceType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setServiceType(type)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      serviceType === type
                        ? 'bg-navy-900 dark:bg-skybrand-500 text-white border-navy-900 dark:border-skybrand-500 shadow-md'
                        : 'bg-white dark:bg-navy-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-skybrand-500/50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Rutas Populares Rápidas */}
            <div>
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Rutas sugeridas (clic para autocompletar):
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_ROUTES.map((route) => (
                  <button
                    key={route.label}
                    type="button"
                    onClick={() => {
                      setOrigin(route.origin);
                      setDestination(route.destination);
                      setServiceType(route.type);
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-gold-400 hover:text-navy-900 dark:hover:text-gold-400 transition-colors"
                  >
                    {route.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Origen, Destino y Fechas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quote-origin" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Ciudad de Origen
                </label>
                <div className="relative">
                  <i className="fa-solid fa-plane-departure absolute left-3.5 top-1/2 -translate-y-1/2 text-skybrand-500 dark:text-sky-400 text-xs"></i>
                  <input
                    id="quote-origin"
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Ej. Caracas, Valencia..."
                    className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/15 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-skybrand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="quote-dest" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Ciudad / País de Destino
                </label>
                <div className="relative">
                  <i className="fa-solid fa-location-dot absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-500 text-xs"></i>
                  <input
                    id="quote-dest"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Ej. Madrid, Panamá, Los Roques..."
                    className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/15 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-skybrand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="quote-dep" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Fecha estimada de salida
                </label>
                <input
                  id="quote-dep"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-skybrand-500 focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="quote-ret" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Fecha estimada de regreso
                </label>
                <input
                  id="quote-ret"
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-skybrand-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Contadores de Pasajeros */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-gold-400 mb-2.5">
                2. Pasajeros
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Adultos', sub: '12+ años', value: adults, setter: setAdults, min: 1 },
                  { label: 'Niños', sub: '2-11 años', value: children, setter: setChildren, min: 0 },
                  { label: 'Bebés', sub: '0-23 meses', value: infants, setter: setInfants, min: 0 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 rounded-xl p-3 flex flex-col items-center justify-between gap-2"
                  >
                    <div className="text-center">
                      <span className="block text-xs font-bold text-navy-900 dark:text-white">{item.label}</span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">{item.sub}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`Disminuir ${item.label}`}
                        onClick={() => item.setter(Math.max(item.min, item.value - 1))}
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-navy-900 dark:text-white tabular-nums w-4 text-center">
                        {item.value}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar ${item.label}`}
                        onClick={() => item.setter(Math.min(9, item.value + 1))}
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Opciones Especiales */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-gold-400 mb-2.5">
                3. Requerimientos Especiales
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Viajo con mascota', icon: 'fa-paw', active: withPet, toggle: () => setWithPet(!withPet) },
                  { label: 'Asistencia silla de ruedas', icon: 'fa-wheelchair', active: needWheelchair, toggle: () => setNeedWheelchair(!needWheelchair) },
                  { label: 'Seguro médico de viaje', icon: 'fa-shield-heart', active: needInsurance, toggle: () => setNeedInsurance(!needInsurance) },
                  { label: 'Equipaje de 23 kg adicional', icon: 'fa-suitcase', active: extraBaggage, toggle: () => setExtraBaggage(!extraBaggage) },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors ${
                      opt.active
                        ? 'bg-skybrand-50 dark:bg-skybrand-500/20 border-skybrand-500 text-navy-900 dark:text-white'
                        : 'bg-white dark:bg-navy-800 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <i className={`fa-solid ${opt.icon} ${opt.active ? 'text-skybrand-500 dark:text-gold-400' : 'text-slate-400'}`}></i>
                    <span className="flex-1">{opt.label}</span>
                    <i className={`fa-solid ${opt.active ? 'fa-circle-check text-skybrand-500 dark:text-gold-400' : 'fa-regular fa-circle text-slate-300 dark:text-slate-600'}`}></i>
                  </button>
                ))}
              </div>
            </div>

            {/* Comentario opcional */}
            <div>
              <label htmlFor="quote-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Notas adicionales (opcional)
              </label>
              <input
                id="quote-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Preferencia de horario, aerolínea o tipo de hotel..."
                className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-skybrand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Panel Derecho: Resumen en Vivo y Recomendaciones Automáticas */}
          <div className="lg:col-span-5 bg-navy-900 dark:bg-navy-900/95 text-white rounded-3xl p-6 sm:p-8 border border-gold-400/35 shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold-400">Resumen de tu Solicitud</span>
                  <h3 className="font-heading font-bold text-xl text-white mt-0.5">{serviceType}</h3>
                </div>
                <div className="w-12 h-12 rounded-full overflow-hidden border border-gold-400 bg-black flex-shrink-0">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_8.04.06_PM_20a79963.jpeg"
                    alt="Logo oficial M&V Travel Agency"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-navy-800/75 rounded-2xl p-4 border border-white/10">
                <div>
                  <span className="text-slate-400 block">Origen</span>
                  <strong className="text-white text-sm">{origin || 'Por definir'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Destino</span>
                  <strong className="text-gold-400 text-sm">{destination || 'Por definir'}</strong>
                </div>
                <div className="tabular-nums">
                  <span className="text-slate-400 block">Salida / Regreso</span>
                  <strong className="text-slate-200">{departureDate || 'Flexible'} · {returnDate || 'Flexible'}</strong>
                </div>
                <div className="tabular-nums">
                  <span className="text-slate-400 block">Viajeros</span>
                  <strong className="text-slate-200">
                    {adults} Ad{children > 0 ? ` · ${children} Ni` : ''}{infants > 0 ? ` · ${infants} Bb` : ''}
                  </strong>
                </div>
              </div>

              <div>
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-sky-300 mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-clipboard-check text-gold-400"></i> Recomendaciones según tu selección
                </h4>
                <ul className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
                  {smartTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5 bg-white/5 rounded-xl p-3 border border-white/10">
                      <i className="fa-solid fa-circle-info text-gold-400 mt-0.5 flex-shrink-0"></i>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-heading font-bold text-sm py-4 px-5 rounded-2xl shadow-lg transition-transform duration-300 hover:scale-[1.02]"
              >
                <i className="fa-brands fa-whatsapp text-xl"></i>
                <span>Enviar Solicitud por WhatsApp</span>
              </a>
              <p className="text-[11px] text-center text-slate-400">
                Tu consulta se abrirá lista para enviar al asesor oficial <strong className="text-slate-200 tabular-nums">+58 412 1752436</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
