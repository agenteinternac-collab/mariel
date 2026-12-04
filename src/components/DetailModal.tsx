import { useEffect, useRef, useState } from 'react';

export type ModalKey =
  | 'vuelos'
  | 'paquetes'
  | 'seguros'
  | 'documentacion'
  | 'caribe'
  | 'europa'
  | 'america';

interface SlideItem {
  image: string;
  caption: string;
  fallbackLabel: string;
}

interface ModalItemData {
  badge: string;
  title: string;
  description: string;
  items: string[];
  waText: string;
  themeIcon: string;
  slides: SlideItem[];
}

export const MODAL_DATA: Record<ModalKey, ModalItemData> = {
  vuelos: {
    badge: 'Boletería Nacional e Internacional',
    title: 'Vuelos Nacionales e Internacionales',
    description:
      'Analizamos las mejores combinaciones de aerolíneas, horarios y tiempos de conexión para que viajes con comodidad y claridad total en las reglas de tu boleto.',
    items: [
      'Comparativa transparente de familias tarifarias (artículo personal, carry-on y maleta facturada de 23 kg).',
      'Verificación de escalas protegidas y tiempos mínimos de conexión en aeropuertos internacionales.',
      'Asistencia personalizada en Web Check-in, selección de asientos y solicitudes especiales.',
      'Acompañamiento directo por WhatsApp ante cambios de itinerario o reprogramaciones.',
    ],
    waText:
      'Hola M&V Travel Agency, quisiera recibir más información y disponibilidad sobre Vuelos Nacionales e Internacionales.',
    themeIcon: 'fa-plane-departure',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1000&q=85',
        caption: 'Rutas aéreas nacionales e internacionales',
        fallbackLabel: 'Vuelos M&V',
      },
      {
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85',
        caption: 'Conexiones globales y escalas protegidas',
        fallbackLabel: 'Conexiones Aéreas',
      },
      {
        image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=1000&q=85',
        caption: 'Asistencia en check-in, asientos y equipaje',
        fallbackLabel: 'Embarque Seguro',
      },
    ],
  },
  paquetes: {
    badge: 'Vacaciones y Escapadas',
    title: 'Planes y Paquetes Turísticos',
    description:
      'Diseñamos paquetes turísticos adaptados a tu presupuesto y estilo de viaje, tanto dentro de Venezuela como en destinos internacionales.',
    items: [
      'Combinación de boletos aéreos, alojamiento seleccionado y traslados aeropuerto-hotel-aeropuerto.',
      'Opciones todo incluido, planes familiares, escapadas románticas y viajes grupales.',
      'Recomendaciones de actividades, excursiones y temporada ideal para cada destino.',
      'Asesoría integral con seguro de viaje incluido para tu máxima tranquilidad.',
    ],
    waText: 'Hola M&V Travel Agency, me gustaría conocer los detalles de sus Planes y Paquetes Turísticos.',
    themeIcon: 'fa-umbrella-beach',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85',
        caption: 'Escapadas de playa y sol todo incluido',
        fallbackLabel: 'Paquetes de Playa',
      },
      {
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85',
        caption: 'Hoteles y posadas seleccionados para tu descanso',
        fallbackLabel: 'Hospedaje Selecto',
      },
      {
        image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=85',
        caption: 'Experiencias familiares, de pareja y grupales',
        fallbackLabel: 'Experiencias M&V',
      },
    ],
  },
  seguros: {
    badge: 'Asistencia Médica 24/7',
    title: 'Seguros y Asistencia de Viaje',
    description:
      'Un respaldo indispensable para cualquier viaje internacional. Te asesoramos en la elección del plan adecuado según tu destino y edad de los pasajeros.',
    items: [
      'Atención médica de emergencia 24/7 en español en cualquier lugar del mundo.',
      'Coberturas válidas para requisitos migratorios (incluyendo Espacio Schengen y Latinoamérica).',
      'Indemnización por demora o extravío de equipaje y asistencia legal en viaje.',
      'Planes especiales para familias, embarazadas, deportistas y adultos mayores.',
    ],
    waText:
      'Hola M&V Travel Agency, quisiera información detallada sobre coberturas de Seguros y Asistencia de Viaje.',
    themeIcon: 'fa-shield-heart',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=1000&q=85',
        caption: 'Viaja protegido en cada escala de tu recorrido',
        fallbackLabel: 'Seguros de Viaje',
      },
      {
        image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=85',
        caption: 'Cobertura médica internacional en español 24/7',
        fallbackLabel: 'Asistencia Médica',
      },
      {
        image: 'https://images.unsplash.com/photo-1553531384-cc64ac80f931?auto=format&fit=crop&w=1000&q=85',
        caption: 'Protección para tu equipaje y documentos',
        fallbackLabel: 'Respaldo Total',
      },
    ],
  },
  documentacion: {
    badge: 'Trámites y Requisitos',
    title: 'Asesoría y Documentación de Viaje',
    description:
      'Evita contratiempos en migración o en el mostrador de la aerolínea revisando con nosotros cada documento necesario antes de tu fecha de salida.',
    items: [
      'Revisión de vigencia de pasaporte (mínimo 6 meses recomendados) y requisitos de visado o tránsito.',
      'Orientación sobre permisos de viaje notariados / LOPNNA para niños y adolescentes.',
      'Gestión de cupos y requisitos sanitarios (INSAI / certificados) para viajar con mascotas.',
      'Solicitud anticipada de sillas de ruedas y asistencia especial para tercera edad.',
    ],
    waText: 'Hola M&V Travel Agency, necesito orientación sobre documentación y requisitos para mi próximo viaje.',
    themeIcon: 'fa-passport',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=85',
        caption: 'Guía experta en requisitos migratorios',
        fallbackLabel: 'Documentación',
      },
      {
        image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=85',
        caption: 'Permisos de menores y planificación familiar',
        fallbackLabel: 'Viajes Familiares',
      },
      {
        image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1000&q=85',
        caption: 'Protocolos sanitarios para mascotas en cabina y bodega',
        fallbackLabel: 'Mascotas a Bordo',
      },
    ],
  },
  caribe: {
    badge: 'Destino Destacado • Nacional y Caribe',
    title: 'Los Roques, Margarita y el Caribe',
    description:
      'Disfruta de playas de arena blanca, aguas turquesas y atención hospitalaria en los mejores destinos insulares y costeros.',
    items: [
      'Vuelos directos desde Caracas y principales ciudades hacia Porlamar y el Archipiélago Los Roques.',
      'Opciones de posadas boutique, hoteles frente al mar y planes con paseos a cayos incluidos.',
      'Equipaje ligero recomendado para vuelos regionales en aeronaves pequeñas (ej. Los Roques).',
      'Planificación flexible para fines de semana largos o vacaciones familiares.',
    ],
    waText:
      'Hola M&V Travel Agency, quisiera información sobre vuelos y planes hacia Los Roques, Margarita o el Caribe.',
    themeIcon: 'fa-sun',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=1000&q=85',
        caption: 'Aguas cristalinas del Archipiélago Los Roques',
        fallbackLabel: 'Los Roques',
      },
      {
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85',
        caption: 'Playas doradas y resorts en Isla de Margarita',
        fallbackLabel: 'Isla de Margarita',
      },
      {
        image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=85',
        caption: 'Paseos en lancha, cayos y descanso frente al mar',
        fallbackLabel: 'Caribe Inolvidable',
      },
    ],
  },
  europa: {
    badge: 'Destino Destacado • Europa',
    title: 'Madrid y Circuitos Europeos',
    description:
      'Conecta con Madrid como puerta de entrada a Europa y descubre ciudades llenas de historia, gastronomía y cultura.',
    items: [
      'Pasaporte biométrico vigente (mínimo 3 a 6 meses posteriores a la fecha prevista de salida).',
      'Seguro médico de viaje obligatorio con cobertura mínima de 30.000 EUR para el espacio Schengen.',
      'Boleto aéreo de ida y vuelta confirmado y comprobante de alojamiento o carta de invitación.',
      'Asesoría en conexiones internas dentro de Europa y franquicias de equipaje transatlántico.',
    ],
    waText:
      'Hola M&V Travel Agency, quisiera información sobre boletos, seguro Schengen y requisitos para viajar a Europa.',
    themeIcon: 'fa-landmark',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1000&q=85',
        caption: 'Madrid, puerta principal hacia toda Europa',
        fallbackLabel: 'Madrid',
      },
      {
        image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=85',
        caption: 'Circuitos culturales por capitales emblemáticas',
        fallbackLabel: 'Europa Cultural',
      },
      {
        image: 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1000&q=85',
        caption: 'Asesoría en seguro Schengen y conexiones internas',
        fallbackLabel: 'Circuitos Europeos',
      },
    ],
  },
  america: {
    badge: 'Destino Destacado • América',
    title: 'Panamá, Colombia y Latinoamérica',
    description:
      'Conexiones rápidas y estratégicas hacia Ciudad de Panamá, Bogotá, Medellín, Punta Cana y otros destinos clave del continente.',
    items: [
      'Excelentes horarios de conexión hacia Norteamérica, Centroamérica y Sudamérica.',
      'Verificación de requisitos migratorios vigentes, formularios digitales (ej. Check-Mig) y vacunas según país.',
      'Opciones ideales para viajes de negocios, compras, turismo urbano y visitas familiares.',
      'Asistencia en selección de tarifas con equipaje adicional si planeas viajar de compras.',
    ],
    waText:
      'Hola M&V Travel Agency, quisiera consultar rutas y requisitos para viajar a Panamá, Colombia o Latinoamérica.',
    themeIcon: 'fa-earth-americas',
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=85',
        caption: 'Conexiones estratégicas por toda América',
        fallbackLabel: 'América Latina',
      },
      {
        image: 'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1000&q=85',
        caption: 'Ciudad de Panamá, compras y hub de conexiones',
        fallbackLabel: 'Panamá',
      },
      {
        image: 'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=1000&q=85',
        caption: 'Bogotá, Medellín y reencuentros familiares',
        fallbackLabel: 'Colombia y Suramérica',
      },
    ],
  },
};

function createModalSlideFallback(label: string): string {
  const safe = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500" viewBox="0 0 900 500">
    <defs>
      <linearGradient id="bgM" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050D1A"/>
        <stop offset="55%" stop-color="#0A192F"/>
        <stop offset="100%" stop-color="#1E3A8A"/>
      </linearGradient>
    </defs>
    <rect width="900" height="500" fill="url(#bgM)"/>
    <circle cx="450" cy="210" r="95" fill="none" stroke="#F3D06B" stroke-width="2.5" stroke-dasharray="6 8" opacity="0.65"/>
    <path d="M398 216 L438 206 L480 176 L491 184 L464 214 L498 218 L505 227 L454 233 L429 258 L419 252 L431 227 L394 226 Z" fill="#F3D06B"/>
    <text x="450" y="348" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="30" font-weight="bold">${safe}</text>
    <text x="450" y="382" text-anchor="middle" fill="#38BDF8" font-family="Inter, Arial, sans-serif" font-size="16">M&amp;V Travel Agency · Volando hacia nuevos horizontes</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

interface DetailModalProps {
  activeKey: ModalKey | null;
  onClose: () => void;
}

export default function DetailModal({ activeKey, onClose }: DetailModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const data = activeKey ? MODAL_DATA[activeKey] : null;

  useEffect(() => {
    setSlideIndex(0);
    setFailedSlides({});
  }, [activeKey]);

  useEffect(() => {
    if (!activeKey || !data) return;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % data.slides.length);
    }, 3400);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % data.slides.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => (prev - 1 + data.slides.length) % data.slides.length);
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.clearInterval(timer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [activeKey, data, onClose]);

  if (!data) {
    return (
      <div
        id="detail-modal"
        className="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-navy-950/75 backdrop-blur-sm"
        role="dialog"
        aria-modal={true}
        aria-labelledby="modal-title"
      />
    );
  }

  const currentSlide = data.slides[slideIndex] || data.slides[0];

  return (
    <div
      id="detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal={true}
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-gold-400/35 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl animate-fade-in-up">
        {/* Galería de Imágenes Animadas (Ken Burns + Crossfade + Avión en vuelo) */}
        <div className="relative h-56 sm:h-64 bg-navy-950 overflow-hidden select-none">
          {data.slides.map((slide, idx) => {
            const isActive = idx === slideIndex;
            const src = failedSlides[idx] ? createModalSlideFallback(slide.fallbackLabel) : slide.image;
            return (
              <img
                key={`${activeKey}-${slide.caption}`}
                src={src}
                alt={slide.caption}
                referrerPolicy="no-referrer"
                onError={() => setFailedSlides((prev) => ({ ...prev, [idx]: true }))}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                } ${idx % 2 === 0 ? 'animate-ken-burns' : 'animate-ken-burns-alt'}`}
              />
            );
          })}

          {/* Scrim para lectura nítida */}
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-navy-950/20 pointer-events-none"></div>

          {/* Ruta de vuelo SVG animada flotando suavemente sobre la escena */}
          <svg
            viewBox="0 0 320 90"
            className="absolute top-3 left-4 w-44 h-14 pointer-events-none opacity-80"
            aria-hidden="true"
          >
            <path
              d="M 10 68 Q 140 12 295 34"
              fill="none"
              stroke="#F3D06B"
              strokeWidth="1.75"
              strokeDasharray="5 5"
              className="animate-flight-dash"
            />
            <g className="animate-plane-glide" style={{ transformOrigin: '160px 36px' }}>
              <path
                d="M152 34 L166 29 L179 20 L183 22 L173 32 L185 33 L187 36 L171 38 L163 46 L160 44 L164 36 L151 36 Z"
                fill="#F3D06B"
              />
            </g>
          </svg>

          {/* Controles Anterior / Siguiente */}
          <button
            type="button"
            aria-label="Imagen anterior"
            onClick={() => setSlideIndex((prev) => (prev - 1 + data.slides.length) % data.slides.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy-950/60 hover:bg-navy-900 text-white flex items-center justify-center border border-white/20 transition-transform hover:scale-110"
          >
            <i className="fa-solid fa-chevron-left text-xs"></i>
          </button>
          <button
            type="button"
            aria-label="Siguiente imagen"
            onClick={() => setSlideIndex((prev) => (prev + 1) % data.slides.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy-950/60 hover:bg-navy-900 text-white flex items-center justify-center border border-white/20 transition-transform hover:scale-110"
          >
            <i className="fa-solid fa-chevron-right text-xs"></i>
          </button>

          {/* Botón Cerrar */}
          <button
            ref={closeBtnRef}
            id="close-detail-modal"
            type="button"
            aria-label="Cerrar ventana de información"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-navy-950/75 hover:bg-navy-900 text-white flex items-center justify-center border border-white/20 transition-transform hover:scale-110"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>

          {/* Título + Caption dinámico + Indicadores */}
          <div className="absolute bottom-3.5 left-6 right-6">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <span
                id="modal-badge"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-bold uppercase tracking-wider"
              >
                <i className={`fa-solid ${data.themeIcon}`}></i>
                {data.badge}
              </span>
              <div className="flex items-center gap-1.5">
                {data.slides.map((s, idx) => (
                  <button
                    key={s.caption}
                    type="button"
                    aria-label={`Ver escena ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === slideIndex ? 'w-6 bg-gold-400' : 'w-2 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </div>
            <h3 id="modal-title" className="font-heading font-extrabold text-2xl text-white leading-tight">
              {data.title}
            </h3>
            <p className="text-[11px] text-sky-200 mt-0.5 truncate">{currentSlide.caption}</p>
          </div>
        </div>

        {/* Contenido Detallado con entrada escalonada */}
        <div className="p-6 sm:p-7 space-y-4">
          <p id="modal-description" className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {data.description}
          </p>

          <div className="bg-slate-50 dark:bg-navy-800/80 rounded-2xl p-4 border border-slate-200/80 dark:border-white/10">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-navy-900 dark:text-gold-400 mb-2.5">
              <i className="fa-solid fa-list-check mr-1.5"></i> ¿Qué incluye y qué debes tener en cuenta?
            </h4>
            <ul id="modal-list" className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
              {data.items.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-2 animate-list-in"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <i className="fa-solid fa-circle-check text-skybrand-500 dark:text-gold-400 mt-0.5 flex-shrink-0"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <a
              id="modal-whatsapp-link"
              href={`https://wa.me/584121752436?text=${encodeURIComponent(data.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm py-3.5 px-5 rounded-xl transition-transform duration-200 hover:scale-[1.02]"
            >
              <i className="fa-brands fa-whatsapp text-lg"></i>
              <span>Consultar este servicio por WhatsApp</span>
            </a>
            <button
              id="cancel-detail-modal"
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-slate-100 dark:bg-navy-800 hover:bg-slate-200 dark:hover:bg-navy-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
