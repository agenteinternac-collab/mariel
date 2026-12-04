/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import DetailModal, { type ModalKey } from './components/DetailModal';
import PreflightChecklist from './components/PreflightChecklist';
import QuoteBuilder from './components/QuoteBuilder';

const OFFICIAL_LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-11-28_at_8.04.06_PM_20a79963.jpeg';

export default function App() {
  const [activeModalKey, setActiveModalKey] = useState<ModalKey | null>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    // 1. Año actual en el footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // 2. Respaldo visual vectorial para imágenes externas si fallan
    function createFallbackDataUrl(
      labelText: string,
      bgColor = '#0A192F',
      accentColor = '#F3D06B',
    ): string {
      const safeLabel = String(labelText || 'M&V Travel Agency')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bgColor}"/>
            <stop offset="55%" stop-color="#112240"/>
            <stop offset="100%" stop-color="#1E3A8A"/>
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${accentColor}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="url(#g)"/>
        <rect width="800" height="500" fill="url(#glow)"/>
        <circle cx="400" cy="205" r="88" fill="none" stroke="${accentColor}" stroke-width="2" stroke-dasharray="5 7" opacity="0.55"/>
        <circle cx="400" cy="205" r="68" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.25"/>
        <path d="M352 212 L390 202 L428 176 L438 183 L414 209 L446 213 L452 221 L406 226 L383 249 L374 244 L385 221 L349 220 Z" fill="${accentColor}"/>
        <text x="400" y="336" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="28" font-weight="bold">${safeLabel}</text>
        <text x="400" y="368" text-anchor="middle" fill="${accentColor}" font-family="Inter, Arial, sans-serif" font-size="15" letter-spacing="1">M&amp;V Travel Agency · Volando hacia nuevos horizontes</text>
      </svg>`;
      return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }

    document.querySelectorAll<HTMLImageElement>('.mv-illus-img').forEach((img) => {
      const label = img.dataset.fallbackLabel || 'M&V Travel Agency';
      const applyIllusFallback = () => {
        img.removeEventListener('error', applyIllusFallback);
        img.src = createFallbackDataUrl(label, '#0A192F', '#38BDF8');
      };
      img.addEventListener('error', applyIllusFallback);
      cleanups.push(() => img.removeEventListener('error', applyIllusFallback));
      if (img.complete && img.naturalWidth === 0) {
        applyIllusFallback();
      }
    });

    // 3. Control de Modo Oscuro / Modo Claro
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-icon');
    const themeIconWrapper = document.getElementById('theme-icon-wrapper');
    const themeLabel = document.getElementById('theme-label');

    function updateThemeUI() {
      const isDark = document.documentElement.classList.contains('dark');
      if (themeIcon) {
        themeIcon.className = isDark
          ? 'fa-solid fa-sun text-xs text-gold-300'
          : 'fa-solid fa-moon text-xs text-sky-300';
      }
      if (themeIconWrapper) {
        themeIconWrapper.style.transform = isDark ? 'rotate(180deg)' : 'rotate(0deg)';
      }
      if (themeLabel) {
        themeLabel.textContent = isDark ? 'Claro' : 'Oscuro';
      }
    }

    updateThemeUI();

    if (themeToggleBtn) {
      const handleThemeToggle = () => {
        const isDark = document.documentElement.classList.toggle('dark');
        try {
          localStorage.setItem('mv-theme', isDark ? 'dark' : 'light');
        } catch {
          // Ignorar restricciones de almacenamiento en contextos privados
        }
        updateThemeUI();
      };
      themeToggleBtn.addEventListener('click', handleThemeToggle);
      cleanups.push(() => themeToggleBtn.removeEventListener('click', handleThemeToggle));
    }

    // 3b. Elevación dinámica del navbar al hacer scroll + seguimiento de sección activa
    const navbar = document.getElementById('navbar');
    const handleScroll = () => {
      if (!navbar) return;
      if (window.scrollY > 24) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', handleScroll));

    const navLinks = document.querySelectorAll<HTMLAnchorElement>('header nav a.nav-link-animated');
    const observedSections = [
      'inicio',
      'servicios',
      'proceso',
      'cotizador',
      'destinos',
      'guia-viajero',
      'checklist',
      'aerolineas',
      'faq',
    ]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if ('IntersectionObserver' in window && observedSections.length > 0) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === targetHref);
              });
            }
          });
        },
        {
          rootMargin: '-35% 0px -50% 0px',
          threshold: 0,
        },
      );
      observedSections.forEach((sec) => navObserver.observe(sec));
      cleanups.push(() => navObserver.disconnect());
    }

    // 4. Estrellas decorativas animadas en el Hero
    const starfield = document.getElementById('starfield');
    if (starfield) {
      starfield.innerHTML = '';
      for (let i = 0; i < 36; i++) {
        const star = document.createElement('div');
        const size = Math.random() * 2.5 + 1.2;
        star.className = 'absolute rounded-full bg-white star-twinkle';
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 4}s`;
        if (i % 3 === 0) star.style.backgroundColor = '#F3D06B';
        if (i % 5 === 0) star.style.backgroundColor = '#38BDF8';
        starfield.appendChild(star);
      }
    }

    // 5. Menú móvil desplegable
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    const closeMobileMenu = () => {
      if (!mobileMenu || !mobileMenuBtn) return;
      mobileMenu.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      if (mobileMenuIcon) {
        mobileMenuIcon.className = 'fa-solid fa-bars text-xl';
      }
    };

    if (mobileMenuBtn && mobileMenu) {
      const handleMobileToggle = () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        if (mobileMenuIcon) {
          mobileMenuIcon.className = isHidden ? 'fa-solid fa-bars text-xl' : 'fa-solid fa-xmark text-xl';
        }
      };
      mobileMenuBtn.addEventListener('click', handleMobileToggle);
      cleanups.push(() => mobileMenuBtn.removeEventListener('click', handleMobileToggle));

      mobileLinks.forEach((link) => {
        link.addEventListener('click', closeMobileMenu);
        cleanups.push(() => link.removeEventListener('click', closeMobileMenu));
      });
    }

    // 6. Animaciones de entrada al hacer scroll
    const revealElements = document.querySelectorAll<HTMLElement>('.reveal');
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('active');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.05,
          rootMargin: '0px 0px 60px 0px',
        },
      );

      revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          el.classList.add('active');
        } else {
          revealObserver.observe(el);
        }
      });
      cleanups.push(() => revealObserver.disconnect());
    } else {
      revealElements.forEach((el) => el.classList.add('active'));
    }

    // 7. Pestañas interactivas de Guía del Viajero
    const tabButtons = document.querySelectorAll<HTMLButtonElement>('.tab-btn');
    const tabContents = document.querySelectorAll<HTMLElement>('.tab-content');

    tabButtons.forEach((btn) => {
      const handleTabClick = () => {
        const targetId = `tab-${btn.dataset.tab}`;

        tabButtons.forEach((b) => {
          b.setAttribute('aria-selected', 'false');
          b.classList.remove('active', 'bg-navy-900', 'dark:bg-skybrand-500', 'text-white', 'shadow-lg');
          b.classList.add(
            'bg-white',
            'dark:bg-navy-800',
            'text-slate-700',
            'dark:text-slate-200',
            'border',
            'border-slate-200/80',
            'dark:border-white/10',
          );
          const icon = b.querySelector('i');
          if (icon) {
            icon.classList.remove('text-gold-400', 'dark:text-white');
            icon.classList.add('text-skybrand-500', 'dark:text-sky-400');
          }
        });

        btn.setAttribute('aria-selected', 'true');
        btn.classList.add('active', 'bg-navy-900', 'dark:bg-skybrand-500', 'text-white', 'shadow-lg');
        btn.classList.remove(
          'bg-white',
          'dark:bg-navy-800',
          'text-slate-700',
          'dark:text-slate-200',
          'border',
          'border-slate-200/80',
          'dark:border-white/10',
        );
        const activeIcon = btn.querySelector('i');
        if (activeIcon) {
          activeIcon.classList.remove('text-skybrand-500', 'dark:text-sky-400');
          activeIcon.classList.add('text-gold-400', 'dark:text-white');
        }

        tabContents.forEach((content) => {
          if (content.id === targetId) {
            content.classList.remove('hidden');
            content.classList.add('block');
          } else {
            content.classList.add('hidden');
            content.classList.remove('block');
          }
        });
      };

      btn.addEventListener('click', handleTabClick);
      cleanups.push(() => btn.removeEventListener('click', handleTabClick));
    });

    // 8. Filtro rápido en Aerolíneas con Estado Vacío
    const airlineSearch = document.getElementById('airline-search') as HTMLInputElement | null;
    const airlineCards = document.querySelectorAll<HTMLElement>('.airline-card');
    const airlinesEmpty = document.getElementById('airlines-empty');
    const resetAirlineSearch = document.getElementById('reset-airline-search');

    function normalizeStr(str: string): string {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function filterAirlines(rawQuery: string) {
      const query = normalizeStr(rawQuery).trim();
      let visibleCount = 0;

      airlineCards.forEach((card) => {
        const text = normalizeStr((card.textContent || '') + ' ' + (card.dataset.keywords || ''));
        if (text.includes(query)) {
          card.classList.remove('hidden');
          card.classList.add('active');
          visibleCount++;
        } else {
          card.classList.add('hidden');
        }
      });

      if (airlinesEmpty) {
        airlinesEmpty.classList.toggle('hidden', visibleCount > 0);
      }
    }

    if (airlineSearch) {
      const handleInput = (e: Event) => {
        filterAirlines((e.target as HTMLInputElement).value);
      };
      airlineSearch.addEventListener('input', handleInput);
      cleanups.push(() => airlineSearch.removeEventListener('input', handleInput));
    }

    if (resetAirlineSearch && airlineSearch) {
      const handleReset = () => {
        airlineSearch.value = '';
        filterAirlines('');
        airlineSearch.focus();
      };
      resetAirlineSearch.addEventListener('click', handleReset);
      cleanups.push(() => resetAirlineSearch.removeEventListener('click', handleReset));
    }

    // 9. Acordeón de Preguntas Frecuentes
    const faqTriggers = document.querySelectorAll<HTMLButtonElement>('.faq-trigger');
    faqTriggers.forEach((trigger) => {
      const handleFaqClick = () => {
        const item = trigger.closest('.faq-item');
        if (!item) return;
        const panel = item.querySelector<HTMLElement>('.faq-panel');
        const icon = trigger.querySelector<HTMLElement>('i');
        if (!panel) return;

        const isOpen = !panel.classList.contains('hidden');

        document.querySelectorAll<HTMLElement>('.faq-panel').forEach((p) => p.classList.add('hidden'));
        document.querySelectorAll<HTMLButtonElement>('.faq-trigger').forEach((btn) => {
          btn.setAttribute('aria-expanded', 'false');
          const ic = btn.querySelector<HTMLElement>('i');
          if (ic) ic.style.transform = 'rotate(0deg)';
        });

        if (!isOpen) {
          panel.classList.remove('hidden');
          trigger.setAttribute('aria-expanded', 'true');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      };

      trigger.addEventListener('click', handleFaqClick);
      cleanups.push(() => trigger.removeEventListener('click', handleFaqClick));
    });

    // 10. Modal Informativo Detallado gestionado por el componente React <DetailModal />

    // 11. Asistente Virtual IA Flotante
    const toggleChatBtn = document.getElementById('toggle-chat-btn');
    const closeChatBtn = document.getElementById('close-chat-btn');
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const aiChatWindow = document.getElementById('ai-chat-window');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input') as HTMLInputElement | null;
    const chatMessages = document.getElementById('chat-messages');
    const quickQuestionBtns = document.querySelectorAll<HTMLButtonElement>('.quick-q');

    const initialWelcomeHTML = `
      <div class="flex items-start gap-2.5 animate-fade-in-up">
        <div class="w-7 h-7 rounded-full overflow-hidden border border-gold-400/60 bg-black flex-shrink-0 mt-0.5">
          <img src="${OFFICIAL_LOGO_SRC}"
               alt="Logo oficial M&V Travel Agency"
               class="w-full h-full object-contain">
        </div>
        <div class="bg-white dark:bg-navy-800 border border-slate-200/80 dark:border-white/10 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-700 dark:text-slate-200 shadow-sm leading-relaxed">
          ¡Hola! Bienvenido a <strong class="text-navy-900 dark:text-gold-400">M&amp;V Travel Agency</strong>. Soy tu asistente virtual. Puedo ayudarte con información sobre <strong>viajes con mascotas, niños, tercera edad, documentación, seguros o aerolíneas</strong>. ¿Qué te gustaría consultar?
        </div>
      </div>
    `;

    function toggleChat() {
      if (!aiChatWindow) return;
      aiChatWindow.classList.toggle('hidden');
      if (!aiChatWindow.classList.contains('hidden') && chatInput) {
        chatInput.focus();
      }
    }

    if (toggleChatBtn) {
      toggleChatBtn.addEventListener('click', toggleChat);
      cleanups.push(() => toggleChatBtn.removeEventListener('click', toggleChat));
    }
    if (closeChatBtn) {
      closeChatBtn.addEventListener('click', toggleChat);
      cleanups.push(() => closeChatBtn.removeEventListener('click', toggleChat));
    }
    if (clearChatBtn && chatMessages) {
      const handleClear = () => {
        chatMessages.innerHTML = initialWelcomeHTML;
      };
      clearChatBtn.addEventListener('click', handleClear);
      cleanups.push(() => clearChatBtn.removeEventListener('click', handleClear));
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const modalEl = document.getElementById('detail-modal');
        if (modalEl && !modalEl.classList.contains('hidden')) {
          return;
        }
        if (aiChatWindow && !aiChatWindow.classList.contains('hidden')) {
          aiChatWindow.classList.add('hidden');
        } else if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          closeMobileMenu();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    cleanups.push(() => document.removeEventListener('keydown', handleKeyDown));

    function getBotResponse(userText: string): string {
      const msg = normalizeStr(userText);

      if (msg.includes('mascota') || msg.includes('perro') || msg.includes('gato') || msg.includes('kennel') || msg.includes('braquicef')) {
        return `<strong>Viajar con Mascotas:</strong><br>
        • <strong>Documentos:</strong> Certificado de salud veterinario vigente, vacuna antirrábica al día y permiso zoosanitario (INSAI/exportación) para vuelos internacionales.<br>
        • <strong>Modalidad:</strong> En <em>cabina</em> si pesa menos de 7-10 kg con transportín flexible, o en <em>bodega presurizada</em> con kennel rígido IATA.<br>
        • <strong>Importante:</strong> Los cupos por vuelo son limitados. Escríbenos a WhatsApp para verificar disponibilidad en tu aerolínea.`;
      }

      if (msg.includes('nino') || msg.includes('menor') || msg.includes('bebe') || msg.includes('permiso') || msg.includes('hijo') || msg.includes('lopnna')) {
        return `<strong>Viajar con Niños y Menores:</strong><br>
        • <strong>Documentos:</strong> Partida de nacimiento y pasaporte vigente (vuelos internacionales). Si viaja con un solo padre o tercero, requiere <strong>Autorización de Viaje Notariada / LOPNNA</strong>.<br>
        • <strong>Bebés (0-23 meses):</strong> Pueden viajar en regazo o asiento con silla homologada, y llevar 1 cochecito plegable sin costo hasta la puerta del avión.`;
      }

      if (
        msg.includes('tercera edad') ||
        msg.includes('mayor') ||
        msg.includes('abuelo') ||
        msg.includes('silla') ||
        msg.includes('rueda') ||
        msg.includes('baston') ||
        msg.includes('oxigeno')
      ) {
        return `<strong>Tercera Edad y Asistencia Especial:</strong><br>
        • <strong>Silla de ruedas:</strong> Se solicita gratis con 48-72h de antelación (códigos WCHR, WCHS o WCHC según movilidad).<br>
        • <strong>Ayudas:</strong> Bastones y andadores plegables viajan en cabina sin costo extra.<br>
        • <strong>Salud:</strong> Lleva medicamentos en equipaje de mano con récipe médico. Equipos como oxígeno portátil requieren formulario médico previo.`;
      }

      if (msg.includes('seguro') || msg.includes('cobertura') || msg.includes('medica') || msg.includes('schengen')) {
        return `<strong>Seguros y Asistencia de Viaje:</strong><br>
        Contamos con planes de asistencia médica internacional 24/7 (incluyendo cobertura mínima de 30.000 EUR para Espacio Schengen), protección ante extravío o demora de equipaje y respaldo ante imprevistos.`;
      }

      if (msg.includes('pasaporte') || msg.includes('visa') || msg.includes('documento') || msg.includes('migracion')) {
        return `<strong>Documentación y Pasaportes:</strong><br>
        • Para vuelos internacionales se recomienda que tu pasaporte tenga al menos <strong>6 meses de vigencia</strong>.<br>
        • Verificamos contigo si tu destino o país de escala requiere visado, formulario Check-Mig, boleto de retorno o seguro obligatorio.`;
      }

      if (msg.includes('roques') || msg.includes('margarita') || msg.includes('caribe') || msg.includes('playa')) {
        return `<strong>Los Roques, Margarita y Caribe:</strong><br>
        Contamos con rutas nacionales hacia Porlamar y Los Roques, posadas frente al mar y opciones todo incluido. Para Los Roques recomendamos equipaje ligero y flexible.`;
      }

      if (msg.includes('europa') || msg.includes('madrid') || msg.includes('espana')) {
        return `<strong>Madrid y Circuitos Europeos:</strong><br>
        Asesoramos tu vuelo transatlántico, conexiones internas en Europa, comprobantes de estadía y seguro Schengen obligatorio de 30.000 EUR.`;
      }

      if (msg.includes('panama') || msg.includes('colombia') || msg.includes('bogota') || msg.includes('medellin') || msg.includes('latinoamerica')) {
        return `<strong>Panamá, Colombia y Latinoamérica:</strong><br>
        Conexiones estratégicas con excelente disponibilidad de horarios y franquicias de equipaje para viajes de negocios, compras o visitas familiares.`;
      }

      if (
        msg.includes('equipaje') ||
        msg.includes('maleta') ||
        msg.includes('aerolinea') ||
        msg.includes('check') ||
        msg.includes('hora') ||
        msg.includes('liquido') ||
        msg.includes('escala')
      ) {
        return `<strong>Equipaje, Check-in y Aerolíneas:</strong><br>
        • <strong>Antelación:</strong> 2 horas antes en vuelos nacionales y 3-4 horas en internacionales.<br>
        • <strong>Equipaje de mano:</strong> Líquidos en envases de máx. 100 ml dentro de bolsa de 1L. Baterías de litio/powerbanks siempre en cabina.<br>
        • <strong>Web Check-in:</strong> Abre 24-48h antes del vuelo; te apoyamos con tu registro.`;
      }

      if (msg.includes('paquete') || msg.includes('turistico') || msg.includes('vacacion') || msg.includes('hotel')) {
        return `<strong>Planes y Paquetes Turísticos:</strong><br>
        Organizamos escapadas nacionales e internacionales con alojamiento seleccionado, traslados y asesoría completa. Escríbenos por WhatsApp para conocer las opciones vigentes.`;
      }

      if (msg.includes('precio') || msg.includes('costo') || msg.includes('cotiz') || msg.includes('boleto') || msg.includes('asesor') || msg.includes('whatsapp')) {
        return `<strong>Atención Personalizada M&amp;V:</strong><br>
        Puedes usar nuestro <em>Planificador Inteligente</em> en la sección <strong>Cotizador</strong> o pulsar el botón verde de abajo para escribirnos directo al WhatsApp <strong>+58 412 1752436</strong>.`;
      }

      return `Gracias por escribir a <strong>M&amp;V Travel Agency</strong>.<br>
      Puedo orientarte sobre <strong>vuelos, paquetes turísticos, seguros de viaje, pasaportes, mascotas, niños, tercera edad o políticas de aerolíneas</strong>. Si deseas atención directa con un asesor humano, pulsa <em>"Hablar con un asesor en WhatsApp"</em>.`;
    }

    function appendMessage(htmlContent: string, isUser = false) {
      if (!chatMessages) return;
      const wrapper = document.createElement('div');
      wrapper.className = isUser ? 'flex justify-end animate-fade-in-up' : 'flex items-start gap-2.5 animate-fade-in-up';

      if (isUser) {
        wrapper.innerHTML = `
          <div class="bg-navy-900 dark:bg-skybrand-500 text-white rounded-2xl rounded-tr-none px-3.5 py-2.5 text-xs max-w-[82%] shadow-sm leading-relaxed">
            ${htmlContent}
          </div>
        `;
      } else {
        wrapper.innerHTML = `
          <div class="w-7 h-7 rounded-full overflow-hidden border border-gold-400/60 bg-black flex-shrink-0 mt-0.5">
            <img src="${OFFICIAL_LOGO_SRC}"
                 alt="Logo oficial M&V Travel Agency"
                 class="w-full h-full object-contain">
          </div>
          <div class="bg-white dark:bg-navy-800 border border-slate-200/80 dark:border-white/10 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-700 dark:text-slate-200 max-w-[85%] shadow-sm leading-relaxed">
            ${htmlContent}
          </div>
        `;
      }

      chatMessages.appendChild(wrapper);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function handleUserQuery(text?: string) {
      const trimmed = String(text || '').trim();
      if (!trimmed || !chatMessages) return;

      const safeText = trimmed.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      appendMessage(safeText, true);

      const typingWrapper = document.createElement('div');
      typingWrapper.className = 'flex items-start gap-2.5 animate-fade-in-up';
      typingWrapper.innerHTML = `
        <div class="w-7 h-7 rounded-full overflow-hidden border border-gold-400/60 bg-black flex-shrink-0 mt-0.5">
          <img src="${OFFICIAL_LOGO_SRC}"
               alt="Logo oficial M&V Travel Agency"
               class="w-full h-full object-contain">
        </div>
        <div class="bg-white dark:bg-navy-800 border border-slate-200/80 dark:border-white/10 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-1.5">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      `;
      chatMessages.appendChild(typingWrapper);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      window.setTimeout(() => {
        typingWrapper.remove();
        const reply = getBotResponse(trimmed);
        appendMessage(reply, false);
      }, 360);
    }

    if (chatForm && chatInput) {
      const handleSubmit = (e: Event) => {
        e.preventDefault();
        handleUserQuery(chatInput.value);
        chatInput.value = '';
      };
      chatForm.addEventListener('submit', handleSubmit);
      cleanups.push(() => chatForm.removeEventListener('submit', handleSubmit));
    }

    quickQuestionBtns.forEach((btn) => {
      const handleQuick = () => handleUserQuery(btn.dataset.question);
      btn.addEventListener('click', handleQuick);
      cleanups.push(() => btn.removeEventListener('click', handleQuick));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      {/* ==================== NAVBAR FIJA CON LOGO OFICIAL, TEMA Y WHATSAPP ==================== */}
      <header id="navbar" className="fixed top-0 left-0 right-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo Oficial M&V Travel Agency (Sin modificar) */}
            <a href="#inicio" className="flex items-center gap-3 group focus:outline-none shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-gold-400/85 bg-black shadow-md group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Logo oficial M&V Travel Agency - Volando hacia nuevos horizontes"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-bold text-white text-lg sm:text-xl tracking-tight leading-none whitespace-nowrap">
                  <span className="char-reveal" style={{ animationDelay: '0.04s' }}>M</span>
                  <span className="char-reveal" style={{ animationDelay: '0.08s' }}>&amp;</span>
                  <span className="char-reveal" style={{ animationDelay: '0.12s' }}>V</span>{' '}
                  <span className="text-gold-400 word-reveal" style={{ animationDelay: '0.18s' }}>Travel Agency</span>
                </span>
                <span
                  className="text-[11px] sm:text-xs text-sky-200 font-medium tracking-wide mt-1 word-reveal whitespace-nowrap"
                  style={{ animationDelay: '0.26s' }}
                >
                  Volando hacia nuevos horizontes
                </span>
              </div>
            </a>

            {/* Menú de navegación Desktop */}
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-200">
              <a href="#inicio" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Inicio
              </a>
              <a href="#servicios" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Planes y Servicios
              </a>
              <a href="#cotizador" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Cotizador
              </a>
              <a href="#destinos" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Destinos
              </a>
              <a href="#guia-viajero" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Guía del Viajero
              </a>
              <a href="#aerolineas" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Aerolíneas
              </a>
              <a href="#faq" className="nav-link-animated hover:text-gold-400 transition-colors whitespace-nowrap shrink-0">
                Preguntas
              </a>
            </nav>

            {/* Controles Derecha: Interruptor Modo Oscuro/Claro + WhatsApp + Menú Móvil */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                id="theme-toggle-btn"
                type="button"
                aria-label="Cambiar entre modo claro y modo oscuro"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-gold-400/35 text-gold-300 text-xs font-semibold transition-transform duration-300 hover:scale-105 focus:outline-none whitespace-nowrap"
              >
                <span
                  id="theme-icon-wrapper"
                  className="w-5 h-5 rounded-full bg-navy-800 flex items-center justify-center text-gold-400 transition-transform duration-500"
                >
                  <i id="theme-icon" className="fa-solid fa-moon text-xs"></i>
                </span>
                <span id="theme-label" className="hidden md:inline text-white">
                  Oscuro
                </span>
              </button>

              <a
                href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20me%20gustar%C3%ADa%20recibir%20informaci%C3%B3n%20y%20asesor%C3%ADa%20sobre%20sus%20servicios%20de%20viaje."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-skybrand-500 to-navy-600 hover:from-skybrand-400 hover:to-skybrand-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg border border-white/15 transition-transform duration-300 hover:scale-105 whitespace-nowrap"
              >
                <i className="fa-brands fa-whatsapp text-base sm:text-lg text-emerald-300"></i>
                <span className="hidden sm:inline">WhatsApp Directo</span>
                <span className="sm:hidden">WhatsApp</span>
              </a>

              <button
                id="mobile-menu-btn"
                type="button"
                aria-label="Abrir menú de navegación"
                aria-expanded={false}
                className="lg:hidden p-2.5 rounded-xl text-white hover:bg-white/10 transition-colors"
              >
                <i id="mobile-menu-icon" className="fa-solid fa-bars text-xl"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Menú Desplegable Móvil */}
        <div
          id="mobile-menu"
          className="hidden lg:hidden bg-navy-900/98 dark:bg-navy-950/98 border-t border-white/10 px-4 pt-3 pb-6 space-y-2 animate-fade-in-up"
        >
          <a
            href="#inicio"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Inicio
          </a>
          <a
            href="#servicios"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Planes y Servicios
          </a>
          <a
            href="#proceso"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Cómo Trabajamos
          </a>
          <a
            href="#cotizador"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Cotizador Inteligente
          </a>
          <a
            href="#destinos"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Destinos y Experiencias
          </a>
          <a
            href="#guia-viajero"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Guía del Viajero (Mascotas, Niños, 3ra Edad)
          </a>
          <a
            href="#checklist"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Checklist Pre-Vuelo
          </a>
          <a
            href="#aerolineas"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Información de Aerolíneas
          </a>
          <a
            href="#faq"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Preguntas Frecuentes
          </a>
          <a
            href="#contacto"
            className="mobile-link block px-4 py-2.5 rounded-xl text-slate-200 hover:bg-white/10 hover:text-gold-400 font-medium"
          >
            Contacto Directo
          </a>
        </div>
      </header>

      {/* ==================== HERO SECTION CON LOGO OFICIAL CENTRADO PROTAGONISTA ==================== */}
      <section id="inicio" className="relative hero-gradient pt-32 pb-20 lg:pt-36 lg:pb-24 overflow-hidden text-white">
        {/* Imagen alusiva de fondo con movimiento cinematográfico */}
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1920&q=80"
          alt="Avión comercial volando sobre las nubes"
          data-fallback-label="M&V Travel Agency"
          referrerPolicy="no-referrer"
          className="mv-illus-img animate-ken-burns absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />

        {/* Estrellas animadas */}
        <div id="starfield" className="absolute inset-0 pointer-events-none overflow-hidden"></div>

        {/* Ruta de vuelo SVG animada en el cielo */}
        <svg
          viewBox="0 0 1200 280"
          className="hidden md:block absolute top-24 left-1/2 -translate-x-1/2 w-[56rem] h-56 pointer-events-none opacity-45"
          aria-hidden="true"
        >
          <path
            d="M 40 210 Q 340 40 600 120 T 1160 65"
            fill="none"
            stroke="#F3D06B"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            className="animate-flight-dash"
          />
          <g className="animate-plane-glide" style={{ transformOrigin: '920px 85px' }}>
            <path
              d="M908 82 L925 76 L941 64 L946 67 L934 80 L948 81 L951 85 L931 87 L922 97 L918 95 L923 85 L907 84 Z"
              fill="#F3D06B"
            />
          </g>
        </svg>

        {/* Anillos orbitales giratorios centrados */}
        <div className="absolute left-1/2 -translate-x-1/2 top-16 w-[30rem] h-[30rem] rounded-full border border-dashed border-sky-400/15 animate-spin-slow pointer-events-none"></div>
        <div className="absolute left-1/2 -translate-x-1/2 top-28 w-[22rem] h-[22rem] rounded-full border border-dotted border-gold-400/20 animate-spin-reverse-slow pointer-events-none"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Logo Oficial Centrado Sin Modificar */}
          <div className="flex justify-center mb-8">
            <div className="relative animate-float">
              <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-skybrand-500/35 via-gold-400/25 to-navy-700/35 blur-2xl animate-pulse-slow"></div>
              <div className="relative w-52 h-52 sm:w-64 sm:h-64 rounded-full overflow-hidden border-[3px] border-gold-400 bg-black shadow-2xl mx-auto">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Logo oficial M&V Travel Agency - Volando hacia nuevos horizontes"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Insignia superior centrada */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-gold-400/35 text-xs sm:text-sm font-medium text-gold-400 animate-fade-in-up mb-5">
            <i className="fa-solid fa-plane-departure"></i>
            <span>Asesoría Integral de Viajes Nacionales e Internacionales</span>
          </div>

          {/* Título Principal Centrado */}
          <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.12] text-white max-w-4xl mx-auto">
            <span className="word-reveal" style={{ animationDelay: '0.06s' }}>
              Volando
            </span>{' '}
            <span className="word-reveal" style={{ animationDelay: '0.16s' }}>
              hacia
            </span>{' '}
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.24s' }}>
              n
            </span>
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.27s' }}>
              u
            </span>
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.30s' }}>
              e
            </span>
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.33s' }}>
              v
            </span>
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.36s' }}>
              o
            </span>
            <span className="char-reveal text-gold-400" style={{ animationDelay: '0.39s' }}>
              s
            </span>{' '}
            <span className="word-reveal text-skybrand-400" style={{ animationDelay: '0.44s' }}>
              horizontes
            </span>
          </h1>

          {/* Descripción centrada */}
          <p
            className="mt-5 text-base sm:text-lg text-slate-200 max-w-3xl mx-auto leading-relaxed animate-fade-in-up"
            style={{ animationDelay: '0.48s' }}
          >
            En <strong className="text-white font-semibold">M&amp;V Travel Agency</strong> te acompañamos en cada etapa de tu viaje. Te brindamos información clara, planificación a tu medida, seguros de viaje y asesoría especializada para que vueles con total tranquilidad y respaldo.
          </p>

          {/* Botones de Acción Centrados */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-7 animate-fade-in-up"
            style={{ animationDelay: '0.56s' }}
          >
            <a
              href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20conversar%20con%20un%20asesor%20sobre%20planes%20y%20requisitos%20de%20viaje."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-white text-navy-900 hover:bg-sky-50 font-heading font-bold text-sm sm:text-base px-7 py-4 rounded-2xl shadow-xl transition-transform duration-300 hover:scale-[1.03]"
            >
              <i className="fa-brands fa-whatsapp text-xl text-emerald-600"></i>
              <span>Consultar por WhatsApp</span>
            </a>

            <a
              href="#cotizador"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gold-500 hover:bg-gold-400 text-navy-950 font-heading font-bold text-sm sm:text-base px-7 py-4 rounded-2xl shadow-lg transition-transform duration-300 hover:scale-[1.03]"
            >
              <i className="fa-solid fa-compass"></i>
              <span>Planificar mi Viaje</span>
            </a>

            <a
              href="#servicios"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/25 font-semibold text-sm sm:text-base px-7 py-4 rounded-2xl transition-transform duration-300 hover:scale-[1.03]"
            >
              <i className="fa-solid fa-circle-info text-gold-400"></i>
              <span>Ver Planes e Información</span>
            </a>
          </div>

          {/* Franja de 4 pilares de confianza */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-10 mt-10 border-t border-white/10 text-left animate-fade-in-up"
            style={{ animationDelay: '0.66s' }}
          >
            <a
              href="#contacto"
              className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-3.5 rounded-2xl border border-white/10 transition-transform hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-skybrand-500/20 text-sky-300 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-headset"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-white">Atención Cercana</p>
                <p className="text-[11px] text-slate-300">Acompañamiento humano real</p>
              </div>
            </a>

            <a
              href="#servicios"
              className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-3.5 rounded-2xl border border-white/10 transition-transform hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-gold-500/20 text-gold-400 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-shield-heart"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-white">Seguros de Viaje</p>
                <p className="text-[11px] text-slate-300">Cobertura médica y equipaje</p>
              </div>
            </a>

            <a
              href="#destinos"
              className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-3.5 rounded-2xl border border-white/10 transition-transform hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-skybrand-500/20 text-sky-300 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-earth-americas"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-white">Rutas Globales</p>
                <p className="text-[11px] text-slate-300">Destinos nacionales y mundiales</p>
              </div>
            </a>

            <a
              href="#guia-viajero"
              className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-3.5 rounded-2xl border border-white/10 transition-transform hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-gold-500/20 text-gold-400 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-paw"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-white">Asistencia Especial</p>
                <p className="text-[11px] text-slate-300">Mascotas, menores y 3ra edad</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ==================== SECCIÓN: PLANES Y SERVICIOS ==================== */}
      <section id="servicios" className="py-20 lg:py-28 bg-slate-50 dark:bg-navy-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 reveal">
            <span className="inline-block px-3.5 py-1 rounded-full bg-skybrand-50 dark:bg-skybrand-500/15 text-skybrand-500 dark:text-sky-300 font-semibold text-xs uppercase tracking-wider border border-skybrand-500/20 mb-3">
              Nuestros Planes y Servicios
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
              Soluciones diseñadas para cada tipo de viajero
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
              Explora cada servicio con detalle haciendo clic en <strong>&quot;Ver más información&quot;</strong> o conversa directamente con nuestro equipo por WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            {/* Tarjeta 1: Vuelos Nacionales e Internacionales */}
            <div className="group bg-white dark:bg-navy-800 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-sm card-hover flex flex-col justify-between reveal">
              <div>
                <div className="relative h-44 overflow-hidden bg-navy-900 card-sheen">
                  <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                    <img
                      src="https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=800&q=80"
                      alt="Vuelos Nacionales e Internacionales"
                      data-fallback-label="Vuelos M&V"
                      referrerPolicy="no-referrer"
                      className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-900/20 to-transparent pointer-events-none"></div>
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-navy-900/85 px-3 py-1 rounded-full border border-white/15">
                    <i className="fa-solid fa-plane text-sky-400"></i> Boletería Aérea
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-bold text-xl text-navy-900 dark:text-white mb-2.5">
                    Vuelos Nacionales e Internacionales
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    Gestión integral de boletos aéreos con múltiples aerolíneas, optimización de escalas, selección de asientos y asesoría sobre equipaje.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-white/10 pt-3.5">
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Rutas nacionales y conexiones globales</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Orientación en tarifas flexibles y equipaje</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModalKey('vuelos')}
                  className="open-detail-modal w-full inline-flex items-center justify-center gap-2 bg-skybrand-50 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-navy-900 dark:text-sky-300 text-xs font-bold py-3 px-4 rounded-xl border border-skybrand-500/25 dark:border-white/10 transition-colors duration-300"
                >
                  <i className="fa-solid fa-circle-info transition-transform duration-300 group-hover:scale-110"></i>
                  <span>Ver más información</span>
                </button>
                <a
                  href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20me%20interesa%20consultar%20disponibilidad%20y%20opciones%20de%20Vuelos%20Nacionales%20e%20Internacionales."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 dark:bg-navy-950 hover:bg-skybrand-500 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors duration-300"
                >
                  <i className="fa-brands fa-whatsapp text-base text-emerald-400"></i>
                  <span>Consultar disponibilidad</span>
                </a>
              </div>
            </div>

            {/* Tarjeta 2: Planes y Paquetes Turísticos */}
            <div
              className="group bg-white dark:bg-navy-800 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-sm card-hover flex flex-col justify-between reveal"
              style={{ transitionDelay: '80ms' }}
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-navy-900 card-sheen">
                  <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                    <img
                      src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
                      alt="Planes y Paquetes Turísticos"
                      data-fallback-label="Paquetes Turísticos"
                      referrerPolicy="no-referrer"
                      className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns-alt"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-900/20 to-transparent pointer-events-none"></div>
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-navy-900/85 px-3 py-1 rounded-full border border-white/15">
                    <i className="fa-solid fa-umbrella-beach text-gold-400"></i> Experiencias
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-bold text-xl text-navy-900 dark:text-white mb-2.5">
                    Planes y Paquetes Turísticos
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    Experiencias organizadas para vacaciones familiares, escapadas de pareja, turismo nacional o corporativo con hotel y traslados.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-white/10 pt-3.5">
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Destinos de playa, montaña y ciudad</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Hospedaje seleccionado y traslados</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModalKey('paquetes')}
                  className="open-detail-modal w-full inline-flex items-center justify-center gap-2 bg-skybrand-50 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-navy-900 dark:text-sky-300 text-xs font-bold py-3 px-4 rounded-xl border border-skybrand-500/25 dark:border-white/10 transition-colors duration-300"
                >
                  <i className="fa-solid fa-circle-info transition-transform duration-300 group-hover:scale-110"></i>
                  <span>Ver más información</span>
                </button>
                <a
                  href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20conocer%20los%20Planes%20y%20Paquetes%20Tur%C3%ADsticos%20que%20tienen%20disponibles."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 dark:bg-navy-950 hover:bg-skybrand-500 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors duration-300"
                >
                  <i className="fa-brands fa-whatsapp text-base text-emerald-400"></i>
                  <span>Consultar planes vigentes</span>
                </a>
              </div>
            </div>

            {/* Tarjeta 3: Seguros y Asistencia de Viaje */}
            <div
              className="group bg-white dark:bg-navy-800 rounded-3xl overflow-hidden border-2 border-skybrand-500/40 dark:border-gold-400/40 shadow-md card-hover flex flex-col justify-between relative reveal"
              style={{ transitionDelay: '160ms' }}
            >
              <span className="absolute top-3 right-3 z-10 bg-navy-900/95 text-gold-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-gold-400/50 shadow">
                Esencial para viajar
              </span>
              <div>
                <div className="relative h-44 overflow-hidden bg-navy-900 card-sheen">
                  <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                    <img
                      src="https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=800&q=80"
                      alt="Seguros y Asistencia de Viaje"
                      data-fallback-label="Seguros de Viaje"
                      referrerPolicy="no-referrer"
                      className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-900/20 to-transparent pointer-events-none"></div>
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-navy-900/85 px-3 py-1 rounded-full border border-white/15">
                    <i className="fa-solid fa-heart-pulse text-rose-400"></i> Protección 24/7
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-bold text-xl text-navy-900 dark:text-white mb-2.5">
                    Seguros y Asistencia de Viaje
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    Viaja protegido ante imprevistos médicos, demoras o pérdida de equipaje con planes que cumplen requisitos migratorios internacionales.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-white/10 pt-3.5">
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Asistencia médica internacional 24/7</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Respaldo por extravío o demora de equipaje</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModalKey('seguros')}
                  className="open-detail-modal w-full inline-flex items-center justify-center gap-2 bg-skybrand-50 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-navy-900 dark:text-sky-300 text-xs font-bold py-3 px-4 rounded-xl border border-skybrand-500/25 dark:border-white/10 transition-colors duration-300"
                >
                  <i className="fa-solid fa-circle-info transition-transform duration-300 group-hover:scale-110"></i>
                  <span>Ver más información</span>
                </button>
                <a
                  href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20necesito%20informaci%C3%B3n%20sobre%20los%20Seguros%20y%20Asistencia%20de%20Viaje."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-skybrand-500 hover:bg-navy-900 dark:hover:bg-gold-500 dark:hover:text-navy-950 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors duration-300 shadow-sm"
                >
                  <i className="fa-brands fa-whatsapp text-base"></i>
                  <span>Consultar coberturas</span>
                </a>
              </div>
            </div>

            {/* Tarjeta 4: Asesoría Especializada y Documentación */}
            <div
              className="group bg-white dark:bg-navy-800 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-sm card-hover flex flex-col justify-between reveal"
              style={{ transitionDelay: '240ms' }}
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-navy-900 card-sheen">
                  <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                    <img
                      src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"
                      alt="Asesoría Especializada y Documentación"
                      data-fallback-label="Documentación"
                      referrerPolicy="no-referrer"
                      className="mv-illus-img w-full h-full object-cover object-[center_25%] animate-ken-burns-alt"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-900/20 to-transparent pointer-events-none"></div>
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-navy-900/85 px-3 py-1 rounded-full border border-white/15">
                    <i className="fa-solid fa-passport text-sky-400"></i> Trámites y Guía
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-bold text-xl text-navy-900 dark:text-white mb-2.5">
                    Asesoría y Documentación
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    Te guiamos paso a paso en requisitos migratorios, permisos para menores, traslado de mascotas y asistencia especial en aeropuertos.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-white/10 pt-3.5">
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Verificación de requisitos de entrada</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-skybrand-500 dark:text-sky-400 mt-0.5"></i>
                      <span>Gestión de sillas de ruedas y mascotas</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModalKey('documentacion')}
                  className="open-detail-modal w-full inline-flex items-center justify-center gap-2 bg-skybrand-50 dark:bg-navy-900 hover:bg-skybrand-500 hover:text-white text-navy-900 dark:text-sky-300 text-xs font-bold py-3 px-4 rounded-xl border border-skybrand-500/25 dark:border-white/10 transition-colors duration-300"
                >
                  <i className="fa-solid fa-circle-info transition-transform duration-300 group-hover:scale-110"></i>
                  <span>Ver más información</span>
                </button>
                <a
                  href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20asesor%C3%ADa%20sobre%20documentaci%C3%B3n%20y%20requisitos%20para%20mi%20viaje."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 dark:bg-navy-950 hover:bg-skybrand-500 text-white text-xs font-semibold py-3 px-4 rounded-xl transition-colors duration-300"
                >
                  <i className="fa-brands fa-whatsapp text-base text-emerald-400"></i>
                  <span>Solicitar orientación</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== NUEVA SECCIÓN: TU VIAJE EN 4 PASOS ==================== */}
      <section id="proceso" className="py-20 bg-navy-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-14 reveal">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-gold-400 font-semibold text-xs uppercase tracking-wider border border-gold-400/25 mb-3">
              Acompañamiento de Principio a Fin
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Así Planificamos tu Viaje en M&amp;V
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Un proceso claro, transparente y humano para que disfrutes tu recorrido sin preocupaciones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                icon: 'fa-comments',
                title: 'Cuéntanos tu idea',
                desc: 'Compártenos tu destino, fechas aproximadas y si viajas en familia, con niños, adultos mayores o mascotas.',
              },
              {
                num: '02',
                icon: 'fa-route',
                title: 'Comparativa clara',
                desc: 'Te presentamos opciones de aerolíneas, escalas protegidas, equipaje incluido y hospedaje adaptado a tu presupuesto.',
              },
              {
                num: '03',
                icon: 'fa-passport',
                title: 'Emisión y requisitos',
                desc: 'Emitimos tus boletos y seguro de viaje verificando pasaportes, permisos LOPNNA, vacunas y formularios migratorios.',
              },
              {
                num: '04',
                icon: 'fa-headset',
                title: 'Soporte 24/7 en ruta',
                desc: 'Te asistimos con el Web Check-in, selección de asientos y atención directa por WhatsApp ante cualquier cambio.',
              },
            ].map((step, idx) => (
              <div
                key={step.num}
                className="group bg-navy-800/80 border border-white/10 rounded-3xl p-6 card-hover reveal flex flex-col justify-between"
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-heading font-extrabold text-3xl text-gold-400/90 tabular-nums">{step.num}</span>
                    <div className="w-11 h-11 rounded-2xl bg-skybrand-500/20 text-sky-300 flex items-center justify-center text-lg border border-skybrand-400/25 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <i className={`fa-solid ${step.icon}`}></i>
                    </div>
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== NUEVA SECCIÓN: PLANIFICADOR / COTIZADOR INTERACTIVO ==================== */}
      <QuoteBuilder />

      {/* ==================== SECCIÓN: DESTINOS Y EXPERIENCIAS DESTACADAS ==================== */}
      <section id="destinos" className="py-20 lg:py-24 bg-slate-50 dark:bg-navy-900/60 border-t border-slate-100 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal">
            <div className="max-w-2xl">
              <span className="inline-block px-3.5 py-1 rounded-full bg-gold-500/15 text-gold-600 dark:text-gold-400 font-semibold text-xs uppercase tracking-wider border border-gold-400/25 mb-3">
                Horizontes por Descubrir
              </span>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
                Destinos y Experiencias Destacadas
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                Desde joyas paradisíacas de Venezuela hasta las capitales más emblemáticas del mundo. Pulsa en cada destino para conocer recomendaciones y requisitos.
              </p>
            </div>
            <a
              href="#guia-viajero"
              className="inline-flex items-center gap-2 text-sm font-bold text-skybrand-500 dark:text-gold-400 hover:underline"
            >
              <span>Ver guía de preparación</span>
              <i className="fa-solid fa-arrow-right"></i>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {/* Destino 1: Caribe y Playas de Venezuela */}
            <article className="group card-sheen relative rounded-3xl overflow-hidden h-96 shadow-lg card-hover reveal bg-navy-900">
              <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                <img
                  src="https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=900&q=80"
                  alt="Playas cristalinas del Caribe y Los Roques"
                  data-fallback-label="Caribe y Venezuela"
                  referrerPolicy="no-referrer"
                  className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent pointer-events-none"></div>
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-skybrand-500 text-white text-xs font-bold">
                  <i className="fa-solid fa-sun mr-1"></i> Caribe &amp; Nacional
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <h3 className="font-heading font-bold text-2xl mb-1.5">Los Roques, Margarita y Caribe</h3>
                <p className="text-xs text-slate-200 leading-relaxed mb-4">
                  Aguas cristalinas, posadas encantadoras y conexiones aéreas directas para disfrutar unos días inolvidables frente al mar.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveModalKey('caribe')}
                    className="open-detail-modal flex-1 bg-white/15 hover:bg-white hover:text-navy-900 text-white text-xs font-bold py-2.5 px-3.5 rounded-xl border border-white/25 transition-colors"
                  >
                    <i className="fa-solid fa-circle-info mr-1"></i> Más información
                  </button>
                  <a
                    href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20me%20interesa%20informaci%C3%B3n%20sobre%20destinos%20en%20Los%20Roques%2C%20Margarita%20o%20el%20Caribe."
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Consultar destino Caribe por WhatsApp"
                    className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
                  >
                    <i className="fa-brands fa-whatsapp text-lg"></i>
                  </a>
                </div>
              </div>
            </article>

            {/* Destino 2: Europa y Cultura */}
            <article
              className="group card-sheen relative rounded-3xl overflow-hidden h-96 shadow-lg card-hover reveal bg-navy-900"
              style={{ transitionDelay: '100ms' }}
            >
              <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                <img
                  src="https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=900&q=80"
                  alt="Arquitectura europea en Madrid"
                  data-fallback-label="Europa y Madrid"
                  referrerPolicy="no-referrer"
                  className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns-alt"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent pointer-events-none"></div>
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-gold-500 text-navy-950 text-xs font-bold">
                  <i className="fa-solid fa-landmark mr-1"></i> Europa
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <h3 className="font-heading font-bold text-2xl mb-1.5">Madrid y Circuitos Europeos</h3>
                <p className="text-xs text-slate-200 leading-relaxed mb-4">
                  Conexiones transatlánticas cómodas, asesoría en seguro Schengen obligatorio y planificación de itinerarios multi-ciudad.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveModalKey('europa')}
                    className="open-detail-modal flex-1 bg-white/15 hover:bg-white hover:text-navy-900 text-white text-xs font-bold py-2.5 px-3.5 rounded-xl border border-white/25 transition-colors"
                  >
                    <i className="fa-solid fa-circle-info mr-1"></i> Más información
                  </button>
                  <a
                    href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20informaci%C3%B3n%20sobre%20vuelos%20y%20requisitos%20para%20viajar%20a%20Europa."
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Consultar destino Europa por WhatsApp"
                    className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
                  >
                    <i className="fa-brands fa-whatsapp text-lg"></i>
                  </a>
                </div>
              </div>
            </article>

            {/* Destino 3: América Latina y Conexiones */}
            <article
              className="group card-sheen relative rounded-3xl overflow-hidden h-96 shadow-lg card-hover reveal bg-navy-900"
              style={{ transitionDelay: '200ms' }}
            >
              <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                <img
                  src="https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80"
                  alt="Destinos de América Latina y conexiones internacionales"
                  data-fallback-label="América Latina"
                  referrerPolicy="no-referrer"
                  className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent pointer-events-none"></div>
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-skybrand-500 text-white text-xs font-bold">
                  <i className="fa-solid fa-earth-americas mr-1"></i> América
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <h3 className="font-heading font-bold text-2xl mb-1.5">Panamá, Colombia y Latinoamérica</h3>
                <p className="text-xs text-slate-200 leading-relaxed mb-4">
                  Rutas ideales para negocios, compras, reencuentros familiares y enlaces hacia todo el continente americano.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveModalKey('america')}
                    className="open-detail-modal flex-1 bg-white/15 hover:bg-white hover:text-navy-900 text-white text-xs font-bold py-2.5 px-3.5 rounded-xl border border-white/25 transition-colors"
                  >
                    <i className="fa-solid fa-circle-info mr-1"></i> Más información
                  </button>
                  <a
                    href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20consultar%20rutas%20y%20requisitos%20para%20viajar%20en%20Am%C3%A9rica%20Latina."
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Consultar destino América por WhatsApp"
                    className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
                  >
                    <i className="fa-brands fa-whatsapp text-lg"></i>
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ==================== SECCIÓN: GUÍA COMPLETA DEL VIAJERO ==================== */}
      <section id="guia-viajero" className="py-20 lg:py-28 bg-white dark:bg-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 reveal">
            <span className="inline-block px-3.5 py-1 rounded-full bg-navy-900 dark:bg-gold-500/15 text-gold-400 font-semibold text-xs uppercase tracking-wider border border-gold-400/20 mb-3">
              Centro de Conocimiento al Viajero
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
              Guía Completa y Tips Esenciales de Viaje
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
              Selecciona tu perfil o necesidad de viaje para conocer requisitos actualizados y consejos prácticos antes de abordar.
            </p>
          </div>

          {/* Pestañas */}
          <div
            className="flex flex-wrap justify-center gap-2.5 sm:gap-3 mb-10 reveal"
            role="tablist"
            aria-label="Categorías de Guía del Viajero"
          >
            <button
              type="button"
              data-tab="mascotas"
              role="tab"
              aria-selected={true}
              className="tab-btn active inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-transform duration-300 bg-navy-900 dark:bg-skybrand-500 text-white shadow-lg hover:scale-105"
            >
              <i className="fa-solid fa-paw text-gold-400 dark:text-white"></i>
              <span>Viajar con Mascotas</span>
            </button>
            <button
              type="button"
              data-tab="ninos"
              role="tab"
              aria-selected={false}
              className="tab-btn inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-transform duration-300 bg-white dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 hover:bg-skybrand-50 dark:hover:bg-navy-700 hover:scale-105"
            >
              <i className="fa-solid fa-child-reaching text-skybrand-500 dark:text-sky-400"></i>
              <span>Niños y Menores</span>
            </button>
            <button
              type="button"
              data-tab="tercera-edad"
              role="tab"
              aria-selected={false}
              className="tab-btn inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-transform duration-300 bg-white dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 hover:bg-skybrand-50 dark:hover:bg-navy-700 hover:scale-105"
            >
              <i className="fa-solid fa-wheelchair text-skybrand-500 dark:text-sky-400"></i>
              <span>Tercera Edad y Asistencia</span>
            </button>
            <button
              type="button"
              data-tab="tips"
              role="tab"
              aria-selected={false}
              className="tab-btn inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-transform duration-300 bg-white dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 hover:bg-skybrand-50 dark:hover:bg-navy-700 hover:scale-105"
            >
              <i className="fa-solid fa-suitcase-rolling text-skybrand-500 dark:text-sky-400"></i>
              <span>Tips Esenciales de Vuelo</span>
            </button>
          </div>

          {/* Contenido de Pestañas */}
          <div className="bg-slate-50 dark:bg-navy-900 border border-slate-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-sm reveal">
            {/* Pestaña 1: Mascotas */}
            <div id="tab-mascotas" className="tab-content block animate-fade-in-up">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="group lg:col-span-5 bg-navy-900 dark:bg-navy-800 text-white rounded-2xl overflow-hidden border border-white/10">
                  <div className="h-44 overflow-hidden relative bg-navy-950 card-sheen">
                    <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80"
                        alt="Mascotas viajando felices"
                        data-fallback-label="Viajar con Mascotas"
                        referrerPolicy="no-referrer"
                        className="mv-illus-img w-full h-full object-cover object-[center_25%] animate-ken-burns"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/30 to-transparent pointer-events-none"></div>
                  </div>
                  <div className="p-6">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-400 uppercase tracking-wider mb-2">
                      <i className="fa-solid fa-shield-dog"></i> Protocolo Pet-Friendly
                    </span>
                    <h3 className="font-heading font-bold text-2xl mb-3">Viajar en avión con tu mascota</h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-6">
                      Cada aerolínea posee cupos limitados por vuelo para mascotas en cabina (PETC) o bodega presurizada (AVIH). Es fundamental notificar y reservar su cupo con anticipación.
                    </p>
                    <a
                      href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20voy%20a%20viajar%20con%20mi%20mascota%20y%20necesito%20asesor%C3%ADa%20sobre%20requisitos%20y%20cupos."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-skybrand-500 hover:bg-skybrand-400 text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <i className="fa-brands fa-whatsapp text-base"></i>
                      <span>Consultar viaje con mascota</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-file-medical text-skybrand-500 dark:text-sky-400"></i> Documentación Sanitaria
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Certificado de salud veterinario vigente (5 a 10 días antes del vuelo), cartilla de vacunación al día (antirrábica con 21-30 días de aplicación) y desparasitación. Para vuelos internacionales se exige permiso zoosanitario oficial (INSAI) y microchip ISO.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-box-open text-skybrand-500 dark:text-sky-400"></i> En Cabina vs. Bodega
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>En cabina (PETC):</strong> Perros y gatos pequeños cuyo peso sumado al transportín flexible no supere los 7 a 10 kg (según aerolínea) y quepan debajo del asiento.
                      <br />
                      <strong>En bodega (AVIH):</strong> Mascotas medianas o grandes en kennel rígido homologado IATA con ventilación en los 4 lados.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-heart-circle-exclamation text-amber-500"></i> Razas Braquicéfalas
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Razas de nariz chata (Pug, Bulldog, Boxer, Shih Tzu, gatos Persa) tienen restricciones en bodega por sensibilidad respiratoria. Muchas aerolíneas solo los aceptan en cabina si cumplen el peso límite.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-clock text-skybrand-500 dark:text-sky-400"></i> Consejos Antes del Vuelo
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Familiariza a tu mascota con su transportín días antes. Evita darle comida pesada 4 horas antes del vuelo, coloca empapadores absorbentes en el fondo y <strong>nunca la sedes sin prescripción veterinaria</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pestaña 2: Niños y Menores */}
            <div id="tab-ninos" className="tab-content hidden animate-fade-in-up">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="group lg:col-span-5 bg-navy-900 dark:bg-navy-800 text-white rounded-2xl overflow-hidden border border-white/10">
                  <div className="h-44 overflow-hidden relative bg-navy-950 card-sheen">
                    <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&q=80"
                        alt="Familia viajando feliz con niños"
                        data-fallback-label="Viajar con Niños"
                        referrerPolicy="no-referrer"
                        className="mv-illus-img w-full h-full object-cover object-[center_25%] animate-ken-burns-alt"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/30 to-transparent pointer-events-none"></div>
                  </div>
                  <div className="p-6">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-400 uppercase tracking-wider mb-2">
                      <i className="fa-solid fa-users"></i> Protección y Comodidad Familiar
                    </span>
                    <h3 className="font-heading font-bold text-2xl mb-3">Viajar con niños, bebés y menores</h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-6">
                      Los viajes con menores requieren documentación específica según si viajan con ambos padres, con uno solo o acompañados por terceros. Te ayudamos a verificar cada detalle.
                    </p>
                    <a
                      href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20necesito%20informaci%C3%B3n%20sobre%20requisitos%20y%20permisos%20para%20viajar%20con%20ni%C3%B1os%20o%20menores."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-skybrand-500 hover:bg-skybrand-400 text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <i className="fa-brands fa-whatsapp text-base"></i>
                      <span>Consultar viaje con menores</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-file-signature text-skybrand-500 dark:text-sky-400"></i> Documentos y Permisos Legales
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Vuelos nacionales:</strong> Partida de nacimiento original (o copia certificada) y cédula de identidad (desde los 9 años).
                      <br />
                      <strong>Vuelos internacionales:</strong> Pasaporte vigente y <strong>Autorización de Viaje Notariada / LOPNNA</strong> cuando viaja con un solo padre, solo o con un tercero.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-baby-carriage text-skybrand-500 dark:text-sky-400"></i> Bebés (Infantes 0 a 23 meses)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Los bebés menores de 2 años suelen viajar en el regazo de un adulto con cinturón especial o en asiento propio con silla homologada (FAA). Se permite <strong>1 cochecito plegable sin costo adicional</strong> hasta la puerta del avión.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-bottle-water text-skybrand-500 dark:text-sky-400"></i> Alimentación y Pañalera
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      En seguridad aeroportuaria se permite llevar leche materna, fórmula infantil, agua esterilizada y compotas en cantidades razonables para el vuelo (exentos del límite de 100 ml al declararlos).
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-user-shield text-skybrand-500 dark:text-sky-400"></i> Menores sin Acompañante (UMNR)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Para niños y adolescentes (entre 5 y 14/17 años según aerolínea) que viajan solos, se debe reservar con antelación el servicio de custodia de la aerolínea indicando quién entrega y quién recibe.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pestaña 3: Tercera Edad y Asistencia */}
            <div id="tab-tercera-edad" className="tab-content hidden animate-fade-in-up">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="group lg:col-span-5 bg-navy-900 dark:bg-navy-800 text-white rounded-2xl overflow-hidden border border-white/10">
                  <div className="h-44 overflow-hidden relative bg-navy-950 card-sheen">
                    <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1516733968668-dbdce39c4651?auto=format&fit=crop&w=800&q=80"
                        alt="Adultos mayores disfrutando su viaje con comodidad"
                        data-fallback-label="Tercera Edad"
                        referrerPolicy="no-referrer"
                        className="mv-illus-img w-full h-full object-cover object-[center_25%] animate-ken-burns"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/30 to-transparent pointer-events-none"></div>
                  </div>
                  <div className="p-6">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-400 uppercase tracking-wider mb-2">
                      <i className="fa-solid fa-hand-holding-heart"></i> Accesibilidad y Cuidado Integral
                    </span>
                    <h3 className="font-heading font-bold text-2xl mb-3">Tercera edad y asistencia especial</h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-6">
                      Garantizamos que nuestros adultos mayores y pasajeros con movilidad reducida o condiciones médicas reciban el apoyo necesario desde su llegada al aeropuerto hasta su destino final.
                    </p>
                    <a
                      href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20solicitar%20informaci%C3%B3n%20sobre%20asistencia%20para%20tercera%20edad%2C%20silla%20de%20ruedas%20o%20equipos%20m%C3%A9dicos."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-skybrand-500 hover:bg-skybrand-400 text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <i className="fa-brands fa-whatsapp text-base"></i>
                      <span>Coordinar asistencia especial</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-wheelchair-move text-skybrand-500 dark:text-sky-400"></i> Sillas de Ruedas (WCHR / WCHS / WCHC)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Servicio gratuito en aeropuerto solicitándolo al menos <strong>48 a 72 horas antes del vuelo</strong>:
                      <br />
                      • <strong>WCHR:</strong> Largas distancias en terminal.
                      <br />
                      • <strong>WCHS:</strong> No sube escaleras, camina tramos cortos.
                      <br />
                      • <strong>WCHC:</strong> Asistencia completa hasta el asiento.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-person-cane text-skybrand-500 dark:text-sky-400"></i> Bastones, Andadores y Ayudas
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Los pasajeros pueden llevar <strong>bastones, muletas o andadores plegables</strong> en cabina sin costo adicional y fuera de su franquicia de equipaje, ubicándolos en compartimentos superiores o bajo el asiento.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-pills text-skybrand-500 dark:text-sky-400"></i> Medicamentos y Equipos Médicos
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Lleva los medicamentos en el <strong>equipaje de mano</strong> en sus envases originales junto con su <strong>récipe médico</strong>. Equipos como oxígeno portátil (POC) o CPAP requieren autorización previa (MEDIF).
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-star text-gold-500"></i> Embarque Prioritario y Seguro
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Los adultos mayores y pasajeros con movilidad asistida disfrutan de <strong>embarque prioritario</strong>. Recomendamos complementar el viaje con un seguro médico que cubra condiciones preexistentes.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pestaña 4: Tips Esenciales de Vuelo */}
            <div id="tab-tips" className="tab-content hidden animate-fade-in-up">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="group lg:col-span-5 bg-navy-900 dark:bg-navy-800 text-white rounded-2xl overflow-hidden border border-white/10">
                  <div className="h-44 overflow-hidden relative bg-navy-950 card-sheen">
                    <div className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1553531384-cc64ac80f931?auto=format&fit=crop&w=800&q=80"
                        alt="Equipaje y pasaporte listos para viajar"
                        data-fallback-label="Tips de Vuelo"
                        referrerPolicy="no-referrer"
                        className="mv-illus-img w-full h-full object-cover object-center animate-ken-burns-alt"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/30 to-transparent pointer-events-none"></div>
                  </div>
                  <div className="p-6">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-400 uppercase tracking-wider mb-2">
                      <i className="fa-solid fa-lightbulb"></i> Recomendaciones Prácticas
                    </span>
                    <h3 className="font-heading font-bold text-2xl mb-3">Tips clave para volar sin estrés</h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-6">
                      Pequeños detalles marcan una gran diferencia en el aeropuerto. Sigue esta lista de verificación rápida antes de salir de casa hacia la terminal aérea.
                    </p>
                    <a
                      href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20tengo%20una%20duda%20sobre%20equipaje%20o%20check-in%20para%20mi%20pr%C3%B3ximo%20vuelo."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-skybrand-500 hover:bg-skybrand-400 text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <i className="fa-brands fa-whatsapp text-base"></i>
                      <span>Hacer consulta rápida</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-hourglass-half text-skybrand-500 dark:text-sky-400"></i> Tiempos en el Aeropuerto
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Preséntate en el mostrador con <strong>2 horas de antelación para vuelos nacionales</strong> y de <strong>3 a 4 horas para vuelos internacionales</strong>. Realiza tu Web Check-in 24 horas antes.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-pump-soap text-skybrand-500 dark:text-sky-400"></i> Regla de Líquidos y Baterías
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      En equipaje de mano, líquidos y geles deben ir en envases de <strong>máximo 100 ml</strong> dentro de una bolsa transparente resellable de 1 litro. Las <strong>baterías de litio y powerbanks</strong> van siempre en cabina.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-id-card text-skybrand-500 dark:text-sky-400"></i> Vigencia del Pasaporte
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      La mayoría de los países exigen que tu pasaporte tenga al menos <strong>6 meses de vigencia</strong> al momento de ingresar y hojas libres. Guarda copia digital de tus documentos y seguro en tu móvil.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-navy-800/80 p-5 rounded-2xl border border-slate-200/70 dark:border-white/10 card-hover">
                    <h4 className="font-heading font-bold text-navy-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-tag text-skybrand-500 dark:text-sky-400"></i> Identificación de Equipaje
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Coloca una etiqueta visible con tu nombre completo, teléfono y correo en cada maleta, además de un distintivo llamativo para reconocerla rápidamente en la cinta de equipajes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== NUEVA SECCIÓN: CHECKLIST INTERACTIVO PRE-VUELO ==================== */}
      <PreflightChecklist />

      {/* ==================== SECCIÓN: INFORMACIÓN DE AEROLÍNEAS ==================== */}
      <section id="aerolineas" className="py-20 lg:py-28 bg-navy-900 dark:bg-navy-900/90 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal">
            <div className="max-w-2xl">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-gold-400 font-semibold text-xs uppercase tracking-wider border border-gold-400/20 mb-3">
                Políticas y Operación Aérea
              </span>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
                Información General de Aerolíneas
              </h2>
              <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
                Conoce los estándares operativos de las principales aerolíneas nacionales e internacionales con las que trabajamos para planificar tu equipaje y conexiones.
              </p>
            </div>

            {/* Buscador / Filtro rápido */}
            <div className="w-full md:w-80">
              <label htmlFor="airline-search" className="sr-only">
                Buscar información de aerolíneas
              </label>
              <div className="relative">
                <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input
                  id="airline-search"
                  type="text"
                  placeholder="Filtrar tema (ej. equipaje, check-in)..."
                  className="w-full bg-navy-800 border border-white/15 focus:border-skybrand-400 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Grid de Tarjetas Informativas de Aerolíneas */}
          <div id="airlines-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div
              className="airline-card bg-navy-800/85 border border-white/10 rounded-2xl p-6 hover:border-skybrand-400/50 card-hover reveal"
              data-keywords="aerolineas nacionales venezuela equipaje mano facturado conviasa laser estelar rutaca"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-skybrand-500/20 text-sky-300 text-xs font-bold">Rutas Nacionales</span>
                <i className="fa-solid fa-plane-up text-gold-400 text-lg"></i>
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">Aerolíneas Nacionales</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Conexiones domésticas principales (Caracas, Margarita, Maracaibo, Valencia, Barquisimeto, Puerto Ordaz, Mérida, Los Roques).
              </p>
              <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <p>
                  <strong className="text-sky-300">Equipaje estándar:</strong> Generalmente 1 artículo personal + 1 maleta de mano (5-8 kg) y 1 pieza facturada (20-23 kg) según clase tarifaria.
                </p>
                <p>
                  <strong className="text-sky-300">Presentación:</strong> 2 horas antes del vuelo con cédula de identidad laminada o pasaporte.
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div
              className="airline-card bg-navy-800/85 border border-white/10 rounded-2xl p-6 hover:border-skybrand-400/50 card-hover reveal"
              data-keywords="aerolineas internacionales panama bogota madrid españa estados unidos copa iberia air europa avianca turkish"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-gold-500/20 text-gold-400 text-xs font-bold">Rutas Internacionales</span>
                <i className="fa-solid fa-globe text-sky-400 text-lg"></i>
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">Aerolíneas Internacionales</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Conexiones hacia América Latina, Caribe, Norteamérica y Europa a través de hubs estratégicos como Panamá, Bogotá, Madrid y Estambul.
              </p>
              <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <p>
                  <strong className="text-gold-400">Tarifas modernas:</strong> Muchas tarifas &quot;Basic/Light&quot; incluyen solo artículo personal y carry-on (10 kg); la maleta de 23 kg se añade en tarifas Classic/Flex.
                </p>
                <p>
                  <strong className="text-gold-400">Presentación:</strong> 3 a 4 horas antes en mostrador internacional.
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div
              className="airline-card bg-navy-800/85 border border-white/10 rounded-2xl p-6 hover:border-skybrand-400/50 card-hover reveal"
              data-keywords="check in online seleccion asientos abordaje pase abordar"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-skybrand-500/20 text-sky-300 text-xs font-bold">Proceso de Abordaje</span>
                <i className="fa-solid fa-mobile-screen-button text-gold-400 text-lg"></i>
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">Web Check-in y Asientos</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                La ventana de registro digital abre entre 24 y 48 horas antes de la salida programada del vuelo.
              </p>
              <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <p>
                  <strong className="text-sky-300">Asignación de asientos:</strong> En tarifas económicas básicas se asignan aleatoriamente al hacer check-in; en familias con niños menores de 12 años se procura ubicarlos juntos.
                </p>
                <p>
                  <strong className="text-sky-300">Acompañamiento:</strong> En M&amp;V te asistimos con tu check-in antes de viajar.
                </p>
              </div>
            </div>

            {/* Card 4 */}
            <div
              className="airline-card bg-navy-800/85 border border-white/10 rounded-2xl p-6 hover:border-skybrand-400/50 card-hover reveal"
              data-keywords="cambios reprogramacion cancelacion penalidad flexibilidad boleto"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-gold-500/20 text-gold-400 text-xs font-bold">Flexibilidad</span>
                <i className="fa-solid fa-calendar-check text-sky-400 text-lg"></i>
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">Políticas de Cambios y Fechas</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Cada familia tarifaria establece condiciones distintas para modificaciones de fecha, ruta o reembolsos.
              </p>
              <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <p>
                  <strong className="text-gold-400">Regla No-Show:</strong> Si no puedes abordar, es vital cancelar o modificar el itinerario <strong>antes de la hora de salida</strong> para evitar perder el valor del boleto.
                </p>
                <p>
                  <strong className="text-gold-400">Asesoría previa:</strong> Siempre te explicamos las reglas de tu tarifa antes de emitir.
                </p>
              </div>
            </div>

            {/* Card 5 */}
            <div
              className="airline-card bg-navy-800/85 border border-white/10 rounded-2xl p-6 hover:border-skybrand-400/50 card-hover reveal"
              data-keywords="escalas conexiones transito migracion visa aeropuerto"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-lg bg-skybrand-500/20 text-sky-300 text-xs font-bold">Conexiones</span>
                <i className="fa-solid fa-route text-gold-400 text-lg"></i>
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-2">Escalas y Tránsito Aéreo</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Planificar tiempos adecuados entre vuelos evita contratiempos por migración o cambio de terminal.
              </p>
              <div className="space-y-2 text-xs text-slate-200 border-t border-white/10 pt-4">
                <p>
                  <strong className="text-sky-300">Conexión protegida:</strong> Cuando ambos tramos están en un mismo boleto, la aerolínea protege tu conexión y traslada el equipaje directo a destino.
                </p>
                <p>
                  <strong className="text-sky-300">Visados de tránsito:</strong> Verificamos si el país de escala exige visa de tránsito.
                </p>
              </div>
            </div>

            {/* Card 6 */}
            <div
              className="airline-card bg-gradient-to-br from-skybrand-500/25 to-navy-800 border border-skybrand-400/35 rounded-2xl p-6 flex flex-col justify-between card-hover reveal"
              data-keywords="consulta personalizada aerolinea horarios ruta whatsapp"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-lg bg-white text-navy-900 text-xs font-bold">Soporte M&amp;V</span>
                  <i className="fa-brands fa-whatsapp text-emerald-400 text-xl"></i>
                </div>
                <h3 className="font-heading font-bold text-lg text-white mb-2">¿Buscas una aerolínea o ruta específica?</h3>
                <p className="text-xs text-slate-200 leading-relaxed mb-4">
                  Cuéntanos tu ciudad de origen, destino y fechas estimadas. Nuestro equipo revisará las opciones de aerolíneas y conexiones más convenientes para ti.
                </p>
              </div>
              <a
                href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20consultar%20qu%C3%A9%20aerol%C3%ADneas%20operan%20mi%20ruta%20y%20sus%20pol%C3%ADticas%20de%20equipaje."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-white text-navy-900 hover:bg-sky-50 font-bold text-xs py-3.5 px-4 rounded-xl transition-colors"
              >
                <i className="fa-brands fa-whatsapp text-emerald-600 text-base"></i>
                <span>Preguntar por mi ruta</span>
              </a>
            </div>
          </div>

          {/* Estado Vacío cuando no hay coincidencias */}
          <div id="airlines-empty" className="hidden text-center bg-navy-800/70 border border-white/10 rounded-2xl p-10 mt-6 animate-fade-in-up">
            <i className="fa-solid fa-plane-slash text-3xl text-gold-400 mb-3"></i>
            <h3 className="font-heading font-bold text-lg text-white">No encontramos coincidencias para tu búsqueda</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-md mx-auto">
              Intenta buscar con palabras como <em>equipaje</em>, <em>check-in</em>, <em>escalas</em> o <em>nacional</em>, o consúltanos directamente por WhatsApp.
            </p>
            <button
              id="reset-airline-search"
              type="button"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-skybrand-500 hover:bg-skybrand-400 text-white text-xs font-bold transition-colors"
            >
              <i className="fa-solid fa-rotate-left"></i>
              <span>Mostrar todas las tarjetas</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== SECCIÓN: PREGUNTAS FRECUENTES (FAQ DESPLEGABLE) ==================== */}
      <section id="faq" className="py-20 lg:py-24 bg-white dark:bg-navy-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 reveal">
            <span className="inline-block px-3.5 py-1 rounded-full bg-skybrand-50 dark:bg-skybrand-500/15 text-skybrand-500 dark:text-sky-300 font-semibold text-xs uppercase tracking-wider border border-skybrand-500/20 mb-3">
              Dudas Resueltas al Instante
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
              Preguntas Frecuentes de Nuestros Viajeros
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              Haz clic en cada pregunta para desplegar la respuesta detallada de nuestro equipo.
            </p>
          </div>

          <div className="space-y-4 reveal" id="faq-accordion">
            {/* FAQ 1 */}
            <div className="faq-item bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={false}
                className="faq-trigger w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left font-heading font-bold text-sm sm:text-base text-navy-900 dark:text-white hover:text-skybrand-500 dark:hover:text-gold-400 transition-colors"
              >
                <span>¿Con cuánta anticipación debo solicitar asesoría o reservar mi boleto?</span>
                <i className="fa-solid fa-chevron-down text-skybrand-500 dark:text-gold-400 transition-transform duration-300"></i>
              </button>
              <div className="faq-panel hidden px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-4">
                Para vuelos nacionales recomendamos planificar con al menos <strong>2 a 4 semanas de antelación</strong>, y para vuelos internacionales entre <strong>1 y 3 meses antes</strong>. Si viajas con mascotas, menores sin ambos padres o necesitas asistencia de silla de ruedas, es ideal notificarnos desde el momento de la reserva para asegurar los cupos especiales de la aerolínea.
              </div>
            </div>

            {/* FAQ 2 */}
            <div className="faq-item bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={false}
                className="faq-trigger w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left font-heading font-bold text-sm sm:text-base text-navy-900 dark:text-white hover:text-skybrand-500 dark:hover:text-gold-400 transition-colors"
              >
                <span>¿El seguro de viaje es obligatorio para viajar al extranjero?</span>
                <i className="fa-solid fa-chevron-down text-skybrand-500 dark:text-gold-400 transition-transform duration-300"></i>
              </button>
              <div className="faq-panel hidden px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-4">
                Sí, numerosos destinos (como los países del espacio Schengen en Europa y varios países de América Latina) exigen presentar una póliza de asistencia médica internacional vigente como requisito migratorio de entrada. Incluso cuando no es obligatorio, es altamente recomendable para evitar elevados gastos médicos en el exterior.
              </div>
            </div>

            {/* FAQ 3 */}
            <div className="faq-item bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={false}
                className="faq-trigger w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left font-heading font-bold text-sm sm:text-base text-navy-900 dark:text-white hover:text-skybrand-500 dark:hover:text-gold-400 transition-colors"
              >
                <span>¿M&amp;V Travel Agency me acompaña durante el proceso de Check-in y cambios?</span>
                <i className="fa-solid fa-chevron-down text-skybrand-500 dark:text-gold-400 transition-transform duration-300"></i>
              </button>
              <div className="faq-panel hidden px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-4">
                Por supuesto. Nuestro servicio no termina al emitir tu boleto: te recordamos la apertura de tu Web Check-in, te asistimos con la selección de asientos, verificamos tu franquicia de equipaje y estamos disponibles por WhatsApp ante cualquier reprogramación o duda antes de volar.
              </div>
            </div>

            {/* FAQ 4 */}
            <div className="faq-item bg-slate-50 dark:bg-navy-900 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={false}
                className="faq-trigger w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left font-heading font-bold text-sm sm:text-base text-navy-900 dark:text-white hover:text-skybrand-500 dark:hover:text-gold-400 transition-colors"
              >
                <span>¿Puedo armar un paquete personalizado con vuelo, hotel y traslados?</span>
                <i className="fa-solid fa-chevron-down text-skybrand-500 dark:text-gold-400 transition-transform duration-300"></i>
              </button>
              <div className="faq-panel hidden px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-4">
                Sí. Diseñamos paquetes a la medida según tus fechas, número de pasajeros (parejas, familias, grupos o viajes corporativos) y preferencias de alojamiento, coordinando vuelos, estadía, traslados aeropuerto-hotel y seguro de viaje en una sola planificación.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECCIÓN: CONTACTO Y CTA FINAL CON LOGO CENTRADO ==================== */}
      <section id="contacto" className="py-20 lg:py-24 bg-slate-50 dark:bg-navy-900/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-navy-900 rounded-3xl p-8 sm:p-12 lg:p-14 border border-slate-200 dark:border-white/10 shadow-xl text-center relative overflow-hidden reveal">
            <div className="absolute top-0 left-0 w-32 h-32 bg-skybrand-500/10 rounded-br-full pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-gold-500/10 rounded-tl-full pointer-events-none"></div>

            <div className="relative z-10 max-w-2xl mx-auto">
              {/* Sello Oficial Centrado */}
              <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-gold-400 bg-black shadow-xl mb-6 animate-float">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Logo oficial M&V Travel Agency"
                  className="w-full h-full object-contain"
                />
              </div>

              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-navy-900 dark:text-white tracking-tight">
                ¿Listo para planificar tu próximo viaje?
              </h2>
              <p className="mt-4 text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
                Sin formularios complicados ni esperas innecesarias. Escríbenos directamente a nuestro WhatsApp oficial y recibe atención personalizada de <strong className="text-navy-900 dark:text-gold-400">M&amp;V Travel Agency</strong>.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20me%20gustar%C3%ADa%20iniciar%20una%20consulta%20para%20planificar%20mi%20pr%C3%B3ximo%20viaje."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-gradient-to-r from-navy-900 via-navy-800 to-skybrand-500 hover:from-skybrand-500 hover:to-navy-900 text-white font-heading font-bold text-base px-8 py-4 rounded-2xl shadow-lg transition-transform duration-300 hover:scale-105 tabular-nums"
                >
                  <i className="fa-brands fa-whatsapp text-2xl text-emerald-400"></i>
                  <span>Escribir al +58 412 1752436</span>
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-2">
                  <i className="fa-solid fa-check-circle text-skybrand-500 dark:text-sky-400"></i> Atención directa por WhatsApp
                </span>
                <span className="flex items-center gap-2">
                  <i className="fa-solid fa-check-circle text-skybrand-500 dark:text-sky-400"></i> Asesoría en vuelos, planes y seguros
                </span>
                <span className="flex items-center gap-2">
                  <i className="fa-solid fa-check-circle text-skybrand-500 dark:text-sky-400"></i> Soporte antes y durante tu viaje
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FOOTER CON LOGO OFICIAL ==================== */}
      <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Marca y Eslogan */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold-400 bg-black flex-shrink-0">
                  <img
                    src={OFFICIAL_LOGO_SRC}
                    alt="Logo oficial M&V Travel Agency"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="font-heading font-bold text-white text-xl block leading-none">
                    M&amp;V <span className="text-gold-400">Travel Agency</span>
                  </span>
                  <span className="text-xs text-sky-300 block mt-1">Volando hacia nuevos horizontes</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Tu agencia aliada para explorar destinos nacionales e internacionales con orientación experta, seguros de viaje y acompañamiento personalizado en cada paso.
              </p>
            </div>

            {/* Enlaces Rápidos */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-heading font-bold text-white text-sm uppercase tracking-wider">Navegación</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <a href="#inicio" className="hover:text-gold-400 transition-colors">
                    Inicio
                  </a>
                </li>
                <li>
                  <a href="#servicios" className="hover:text-gold-400 transition-colors">
                    Planes y Servicios
                  </a>
                </li>
                <li>
                  <a href="#cotizador" className="hover:text-gold-400 transition-colors">
                    Cotizador Inteligente
                  </a>
                </li>
                <li>
                  <a href="#destinos" className="hover:text-gold-400 transition-colors">
                    Destinos y Experiencias
                  </a>
                </li>
                <li>
                  <a href="#guia-viajero" className="hover:text-gold-400 transition-colors">
                    Guía del Viajero
                  </a>
                </li>
                <li>
                  <a href="#checklist" className="hover:text-gold-400 transition-colors">
                    Checklist Pre-Vuelo
                  </a>
                </li>
                <li>
                  <a href="#aerolineas" className="hover:text-gold-400 transition-colors">
                    Información de Aerolíneas
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-gold-400 transition-colors">
                    Preguntas Frecuentes
                  </a>
                </li>
              </ul>
            </div>

            {/* Contacto Directo */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="font-heading font-bold text-white text-sm uppercase tracking-wider">Atención Directa</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                Comunícate con nosotros vía WhatsApp para resolver tus inquietudes sobre boletos, paquetes y requisitos de viaje.
              </p>
              <a
                href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20m%C3%A1s%20informaci%C3%B3n."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-xl transition-colors tabular-nums"
              >
                <i className="fa-brands fa-whatsapp text-lg text-emerald-400"></i>
                <span>+58 412 1752436</span>
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p className="tabular-nums">
              &copy; <span id="current-year"></span> M&amp;V Travel Agency. Todos los derechos reservados.
            </p>
            <p className="text-slate-400">Volando hacia nuevos horizontes</p>
          </div>
        </div>
      </footer>

      {/* ==================== MODAL INFORMATIVO DETALLADO CON GALERÍA ANIMADA ==================== */}
      <DetailModal activeKey={activeModalKey} onClose={() => setActiveModalKey(null)} />

      {/* ==================== BOTONES FLOTANTES: WHATSAPP + ASISTENTE VIRTUAL IA ==================== */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-3">
        {/* Ventana del Chat Asistente Virtual M&V */}
        <div
          id="ai-chat-window"
          className="hidden w-[calc(100vw-2rem)] sm:w-96 bg-white dark:bg-navy-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/15 overflow-hidden flex flex-col animate-fade-in-up"
          style={{ maxHeight: '76vh' }}
        >
          {/* Header del Chat con Logo Oficial */}
          <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-skybrand-500 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold-400/80 bg-black relative flex-shrink-0">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Logo oficial M&V Travel Agency"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm leading-tight">Asistente Virtual M&amp;V</h3>
                <p className="text-[11px] text-sky-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span> En línea
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                id="clear-chat-btn"
                type="button"
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center text-sky-200 hover:text-white transition-colors"
              >
                <i className="fa-solid fa-rotate-right text-xs"></i>
              </button>
              <button
                id="close-chat-btn"
                type="button"
                title="Cerrar asistente"
                aria-label="Cerrar asistente"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          {/* Área de Mensajes */}
          <div
            id="chat-messages"
            className="p-4 space-y-3 overflow-y-auto chat-scroll bg-slate-50 dark:bg-navy-950/70 flex-1"
            style={{ minHeight: '230px', maxHeight: '320px' }}
          >
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-gold-400/60 bg-black flex-shrink-0 mt-0.5">
                <img
                  src={OFFICIAL_LOGO_SRC}
                  alt="Logo oficial M&V Travel Agency"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="bg-white dark:bg-navy-800 border border-slate-200/80 dark:border-white/10 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-700 dark:text-slate-200 shadow-sm leading-relaxed">
                ¡Hola! Bienvenido a <strong className="text-navy-900 dark:text-gold-400">M&amp;V Travel Agency</strong>. Soy tu asistente virtual. Puedo ayudarte con información sobre <strong>viajes con mascotas, niños, tercera edad, documentación, seguros o aerolíneas</strong>. ¿Qué te gustaría consultar?
              </div>
            </div>
          </div>

          {/* Preguntas Rápidas */}
          <div className="px-3 py-2.5 bg-white dark:bg-navy-900 border-t border-slate-100 dark:border-white/10">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">Consultas frecuentes:</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="quick-q text-[11px] bg-skybrand-50 dark:bg-navy-800 hover:bg-skybrand-500 dark:hover:bg-skybrand-500 text-navy-900 dark:text-slate-200 hover:text-white border border-skybrand-500/20 dark:border-white/10 px-2.5 py-1.5 rounded-full font-medium transition-colors"
                data-question="¿Qué necesito para viajar con mascotas?"
              >
                Viajar con mascotas
              </button>
              <button
                type="button"
                className="quick-q text-[11px] bg-skybrand-50 dark:bg-navy-800 hover:bg-skybrand-500 dark:hover:bg-skybrand-500 text-navy-900 dark:text-slate-200 hover:text-white border border-skybrand-500/20 dark:border-white/10 px-2.5 py-1.5 rounded-full font-medium transition-colors"
                data-question="Requisitos para viajar con niños"
              >
                Viajar con niños
              </button>
              <button
                type="button"
                className="quick-q text-[11px] bg-skybrand-50 dark:bg-navy-800 hover:bg-skybrand-500 dark:hover:bg-skybrand-500 text-navy-900 dark:text-slate-200 hover:text-white border border-skybrand-500/20 dark:border-white/10 px-2.5 py-1.5 rounded-full font-medium transition-colors"
                data-question="Asistencia para tercera edad y silla de ruedas"
              >
                Tercera edad
              </button>
              <button
                type="button"
                className="quick-q text-[11px] bg-skybrand-50 dark:bg-navy-800 hover:bg-skybrand-500 dark:hover:bg-skybrand-500 text-navy-900 dark:text-slate-200 hover:text-white border border-skybrand-500/20 dark:border-white/10 px-2.5 py-1.5 rounded-full font-medium transition-colors"
                data-question="Información sobre seguros de viaje"
              >
                Seguros de viaje
              </button>
            </div>
          </div>

          {/* Input de Usuario + Enlace Directo WhatsApp */}
          <div className="p-3 bg-white dark:bg-navy-900 border-t border-slate-200 dark:border-white/10 space-y-2">
            <form id="chat-form" className="flex items-center gap-2">
              <input
                id="chat-input"
                type="text"
                placeholder="Escribe tu pregunta aquí..."
                autoComplete="off"
                className="flex-1 bg-slate-100 dark:bg-navy-800 focus:bg-white dark:focus:bg-navy-950 border border-slate-200 dark:border-white/15 focus:border-skybrand-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none transition-colors"
              />
              <button
                type="submit"
                aria-label="Enviar mensaje"
                className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-skybrand-500 hover:bg-skybrand-500 dark:hover:bg-skybrand-400 text-white flex items-center justify-center transition-colors flex-shrink-0"
              >
                <i className="fa-solid fa-paper-plane text-xs"></i>
              </button>
            </form>
            <a
              href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20vengo%20desde%20el%20asistente%20virtual%20de%20la%20web%20y%20me%20gustar%C3%ADa%20hablar%20con%20un%20asesor."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-2 px-3 rounded-xl transition-colors"
            >
              <i className="fa-brands fa-whatsapp text-sm"></i>
              <span>Hablar con un asesor en WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Fila de Botones Flotantes */}
        <div className="flex items-center gap-3">
          <button
            id="toggle-chat-btn"
            type="button"
            aria-label="Abrir Asistente Virtual M&V"
            className="group flex items-center gap-2.5 bg-navy-900 hover:bg-navy-800 text-white px-4 py-3.5 rounded-full shadow-xl border border-gold-400/45 transition-transform duration-300 hover:scale-105"
          >
            <span className="w-8 h-8 rounded-full overflow-hidden border border-gold-400/70 bg-black flex items-center justify-center">
              <img
                src={OFFICIAL_LOGO_SRC}
                alt="Logo oficial M&V Travel Agency"
                className="w-full h-full object-contain"
              />
            </span>
            <div className="text-left pr-1">
              <span className="block text-xs font-heading font-bold leading-none text-white">Asistente IA</span>
              <span className="block text-[10px] text-sky-200 mt-0.5">¿Dudas de viaje?</span>
            </div>
          </button>

          <a
            href="https://wa.me/584121752436?text=Hola%20M%26V%20Travel%20Agency%2C%20quisiera%20recibir%20asesor%C3%ADa%20personalizada%20para%20mi%20viaje."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar por WhatsApp"
            className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center text-2xl shadow-xl transition-transform duration-300 hover:scale-110"
          >
            <i className="fa-brands fa-whatsapp"></i>
          </a>
        </div>
      </div>
    </>
  );
}
