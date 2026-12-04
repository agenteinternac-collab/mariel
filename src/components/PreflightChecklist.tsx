import { useEffect, useState } from 'react';

const CHECKLIST_ITEMS = [
  {
    id: 'passport',
    title: 'Pasaporte vigente (+6 meses) o Cédula laminada',
    detail: 'Verifica la fecha de vencimiento y que cuentes con hojas libres para sellos migratorios.',
  },
  {
    id: 'checkin',
    title: 'Web Check-in realizado (24h a 48h antes)',
    detail: 'Descarga tu pase de abordar digital y confirma tu asiento asignado con antelación.',
  },
  {
    id: 'insurance',
    title: 'Póliza de Seguro de Viaje impresa y en tu teléfono',
    detail: 'Ten a la mano el número de emergencia 24/7 y el certificado de cobertura médica.',
  },
  {
    id: 'bookings',
    title: 'Boletos de ida y vuelta + reserva de alojamiento',
    detail: 'Migración suele solicitar comprobante de hospedaje o carta de invitación y retorno.',
  },
  {
    id: 'liquids',
    title: 'Regla de líquidos y baterías de litio cumplida',
    detail: 'Envases máx. 100 ml en cabina; powerbanks y baterías de litio siempre en equipaje de mano.',
  },
  {
    id: 'meds',
    title: 'Medicamentos en envase original y récipe médico',
    detail: 'Llévalos contigo en cabina junto con indicaciones médicas traducidas si viajas al exterior.',
  },
  {
    id: 'special',
    title: 'Permisos de menores (LOPNNA) / Certificados de mascota',
    detail: 'Confirma autorizaciones notariadas o certificados sanitarios (INSAI) si aplica a tu grupo.',
  },
  {
    id: 'tags',
    title: 'Identificación visible en todas tus maletas',
    detail: 'Coloca etiqueta con tu nombre, teléfono y correo por dentro y por fuera de cada equipaje.',
  },
];

const STORAGE_KEY = 'mv-preflight-checklist';

export default function PreflightChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignorar restricciones de almacenamiento
    }
    return ['passport', 'insurance'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignorar restricciones de almacenamiento
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const resetChecklist = () => {
    setCheckedIds([]);
  };

  const progress = Math.round((checkedIds.length / CHECKLIST_ITEMS.length) * 100);

  return (
    <section id="checklist" className="py-20 lg:py-24 bg-slate-50 dark:bg-navy-900/40 border-t border-slate-100 dark:border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal">
          <div className="max-w-2xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-skybrand-50 dark:bg-skybrand-500/15 text-skybrand-500 dark:text-sky-300 font-semibold text-xs uppercase tracking-wider border border-skybrand-500/20 mb-3">
              Preparación Sin Contratiempos
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
              Checklist Interactivo Pre-Vuelo
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              Marca cada punto conforme lo tengas listo. Tu progreso se guarda automáticamente en este dispositivo antes de dirigirte al aeropuerto.
            </p>
          </div>

          <div className="bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 rounded-2xl p-4 min-w-[240px] shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-navy-900 dark:text-white">Progreso de Viaje</span>
              <span className="text-skybrand-500 dark:text-gold-400 tabular-nums">
                {checkedIds.length} / {CHECKLIST_ITEMS.length} ({progress}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-navy-950 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-skybrand-500 to-gold-400 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {progress === 100 ? '¡Listo para despegar!' : 'Sigue completando tu lista'}
              </span>
              <button
                type="button"
                onClick={resetChecklist}
                className="text-[11px] font-semibold text-skybrand-500 dark:text-sky-300 hover:underline"
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 reveal">
          {CHECKLIST_ITEMS.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`flex items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
                  checked
                    ? 'bg-skybrand-50/70 dark:bg-navy-800 border-skybrand-500/50 dark:border-gold-400/50 shadow-sm'
                    : 'bg-white dark:bg-navy-900 border-slate-200/80 dark:border-white/10 hover:border-skybrand-400/50'
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 border transition-colors ${
                    checked
                      ? 'bg-skybrand-500 dark:bg-gold-500 border-skybrand-500 dark:border-gold-500 text-white dark:text-navy-950'
                      : 'bg-slate-50 dark:bg-navy-800 border-slate-300 dark:border-white/20 text-transparent'
                  }`}
                >
                  <i className="fa-solid fa-check text-xs"></i>
                </span>
                <div>
                  <h3
                    className={`font-heading font-bold text-sm sm:text-base ${
                      checked
                        ? 'text-navy-900 dark:text-gold-400 line-through decoration-skybrand-500/60'
                        : 'text-navy-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
