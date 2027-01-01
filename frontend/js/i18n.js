// Lightweight i18n: English (default) and Spanish. Language is stored in
// localStorage; first visit follows the browser language.
const I18N = {
    en: {
        'nav.dashboard': 'Dashboard',
        'nav.macrocycle': 'Macrocycle',
        'nav.today': 'Today',
        'nav.feedback': 'Feedback',
        'nav.profile': 'Profile',
        'bottom.today': 'Today',
        'bottom.week': 'Week',
        'bottom.plan': 'Plan',
        'bottom.log': 'Log',
        'bottom.profile': 'Profile',
        'footer.upgrade': 'Upgrade to Pro',
        'footer.home': 'Home',
        'footer.privacy': 'Privacy',
        'footer.terms': 'Terms',
        'footer.contact': 'Contact',
        'lang.label': 'Language',

        'login.title': 'Welcome back',
        'login.subtitle': 'Log in to continue training',
        'login.email': 'Email',
        'login.password': 'Password',
        'login.submit': 'Log in',
        'login.submitting': 'Logging in…',
        'login.noAccount': 'No account?',
        'login.create': 'Create one',
        'login.missing': 'Please enter email and password.',
        'login.invalid': 'Incorrect email or password.',

        'register.title': 'Create account',
        'register.subtitle': 'Start your periodized swim plan',
        'register.name': 'Full name',
        'register.email': 'Email',
        'register.password': 'Password (min 8 characters)',
        'register.submit': 'Create account',
        'register.submitting': 'Creating…',
        'register.agree': 'By creating an account you agree to our',
        'register.terms': 'Terms',
        'register.and': 'and',
        'register.privacy': 'Privacy Policy',
        'register.haveAccount': 'Already have an account?',
        'register.login': 'Log in',
        'register.missing': 'Please complete all fields.',
        'register.short': 'Password must be at least 8 characters.',
        'register.failed': 'Registration failed',

        'dash.countdown': 'days until competition · {weeks} weeks',
        'dash.thisWeek': 'This Week',
        'dash.weekSummary': '{swim} swim + {strength} strength',
        'dash.avgFeeling': 'Avg Feeling (7d)',
        'dash.completion': 'Completion Rate',
        'dash.thisWeekLabel': 'This week',
        'dash.todaySession': "Today's Session",
        'dash.viewDetails': 'View Details →',
        'dash.noSession': 'No session scheduled for today',
        'dash.restHint': 'Rest day or check your training days',
        'dash.quick': 'Quick Actions',
        'dash.startSession': '🏊 Start session',
        'dash.logFeedback': '📝 Log feedback',
        'dash.ad': 'Advertisement',
        'dash.cssOld': 'CSS test is {days} days old — retest to keep zones honest',
        'dash.cssNone': 'No CSS test yet — calibrate your zones',
        'dash.cssHint': 'Swim 400m + 200m all-out, update your test in onboarding step 1.',
        'dash.retest': 'Retest CSS',
        'dash.takeTest': 'Take the CSS test',
        'dash.targetPace': 'Target pace (CSS)',
        'dash.tier': 'Tier',
        'dash.swimBadge': '🏊 Swim',
        'dash.strengthBadge': '💪 Strength',
        'dash.exercises': 'exercises',
        'dash.sets': 'sets',
        'dash.estimated': 'estimated',
        'dash.estimatedLabel': 'Estimated',
        'dash.pool': 'Pool',
        'dash.openWater': 'Open Water',
        'dash.swimLabel': 'Swim',
        'dash.strengthLabel': 'Strength',

        'land.start': 'Start free — 1 month trial',
        'land.howTitle': 'How it works',
        'land.freeNote': 'Free trial included. Upgrade to Pro for $100 MXN/month.',
        'land.faqTitle': 'Frequently asked questions',
        'land.forWho': 'Who is it for?',
        'land.equipment': 'Do I need equipment?',
        'land.equipmentA': 'No. Swim in any 25 m or 50 m pool; strength adapts to what you have (KB, TRX, or bodyweight only).',
        'land.free': 'Is there a free plan?',
        'land.freeA': 'Yes. The free tier includes full training generation with ads. Pro ($100 MXN/month) removes ads and unlocks drag & drop rescheduling and week regeneration.',
        'land.data': 'How is my data used?',
        'land.dataA': 'Training data improves your plan only. Anonymous data is used for research solely with your explicit consent. See',
        'land.and': 'and',
        'land.ad': 'Advertisement',
        'land.title': 'MiBrazada — Competition-focused swim periodization',
        'land.heroText': 'Personalized swim training plans built around your goal race: CSS-based zones, strength with KB / TRX / bodyweight, and guided sessions with timer and RPE.',
        'land.step1Title': 'Tell us your level:',
        'land.step1': '400m time or CSS test, swim days per week, available equipment, strength days.',
        'land.step2Title': 'Get your 6-week macrocycle:',
        'land.step2': 'Base → Build → Peak → Taper → Race, with weekly volume matched to your level (up to 12k / 16k / 25k m).',
        'land.step3Title': 'Train guided:',
        'land.step3': 'each swim session has warm-up with drills, main set by CSS zones Z1–Z5 with target paces and strokes per minute, and cool-down. Strength sessions rotate A/B/C (Pull+Core TRX, Legs+Hips KB, Stamina BW).',
        'land.step4Title': 'Log and adapt:',
        'land.step4': 'RPE and per-exercise effort feed progression. Retest CSS every 6 weeks.',
        'land.card1Title': 'CSS zones',
        'land.card1': 'Z1 recovery through Z5 sprint, with paces derived from your critical swim speed. Every length is a multiple of 25m.',
        'land.card2Title': 'Strength that fits swimming',
        'land.card2': 'Kettlebell, TRX and bodyweight templates, max 4 sessions/week, respecting your availability and AM/PM overlap.',
        'land.card3Title': 'Guided player',
        'land.card3': 'Interval timer, metronome for stroke rate, drill library in warm-ups, and weekly Mon–Sun view with drag & drop for Pro.',
        'land.forWhoText': 'MiBrazada is for triathletes, open-water swimmers and pool competitors who want a structured plan without hiring a full-time coach. Beginners use technique-biased sets and conservative volume; advanced swimmers get threshold and VO2max work plus race-pace rehearsals. All plans respect rest days — recovery is part of the program.'
    },
    es: {
        'nav.dashboard': 'Panel',
        'nav.macrocycle': 'Macrociclo',
        'nav.today': 'Hoy',
        'nav.feedback': 'Comentarios',
        'nav.profile': 'Perfil',
        'bottom.today': 'Hoy',
        'bottom.week': 'Semana',
        'bottom.plan': 'Plan',
        'bottom.log': 'Registro',
        'bottom.profile': 'Perfil',
        'footer.upgrade': 'Hazte Pro',
        'footer.home': 'Inicio',
        'footer.privacy': 'Privacidad',
        'footer.terms': 'Términos',
        'footer.contact': 'Contacto',
        'lang.label': 'Idioma',

        'login.title': 'Bienvenido de nuevo',
        'login.subtitle': 'Inicia sesión para seguir entrenando',
        'login.email': 'Correo',
        'login.password': 'Contraseña',
        'login.submit': 'Iniciar sesión',
        'login.submitting': 'Entrando…',
        'login.noAccount': '¿No tienes cuenta?',
        'login.create': 'Crea una',
        'login.missing': 'Escribe tu correo y contraseña.',
        'login.invalid': 'Correo o contraseña incorrectos.',

        'register.title': 'Crear cuenta',
        'register.subtitle': 'Comienza tu plan de natación periodizado',
        'register.name': 'Nombre completo',
        'register.email': 'Correo',
        'register.password': 'Contraseña (mínimo 8 caracteres)',
        'register.submit': 'Crear cuenta',
        'register.submitting': 'Creando…',
        'register.agree': 'Al crear tu cuenta aceptas nuestros',
        'register.terms': 'Términos',
        'register.and': 'y',
        'register.privacy': 'Política de privacidad',
        'register.haveAccount': '¿Ya tienes cuenta?',
        'register.login': 'Inicia sesión',
        'register.missing': 'Completa todos los campos.',
        'register.short': 'La contraseña debe tener al menos 8 caracteres.',
        'register.failed': 'No se pudo crear la cuenta',

        'dash.countdown': 'días para la competencia · {weeks} semanas',
        'dash.thisWeek': 'Esta semana',
        'dash.weekSummary': '{swim} natación + {strength} fuerza',
        'dash.avgFeeling': 'Sensación promedio (7 días)',
        'dash.completion': 'Cumplimiento',
        'dash.thisWeekLabel': 'Esta semana',
        'dash.todaySession': 'Sesión de hoy',
        'dash.viewDetails': 'Ver detalle →',
        'dash.noSession': 'No hay sesión programada para hoy',
        'dash.restHint': 'Día de descanso o revisa tus días de entrenamiento',
        'dash.quick': 'Acciones rápidas',
        'dash.startSession': '🏊 Iniciar sesión',
        'dash.logFeedback': '📝 Registrar comentarios',
        'dash.ad': 'Publicidad',
        'dash.cssOld': 'La prueba CSS tiene {days} días — repítela para mantener tus zonas al día',
        'dash.cssNone': 'Aún no tienes prueba CSS — calibra tus zonas',
        'dash.cssHint': 'Nada 400 m + 200 m a máxima intensidad; actualiza tu prueba en el paso 1 del registro inicial.',
        'dash.retest': 'Repetir prueba CSS',
        'dash.takeTest': 'Haz la prueba CSS',
        'dash.targetPace': 'Ritmo objetivo (CSS)',
        'dash.tier': 'Nivel',
        'dash.swimBadge': '🏊 Natación',
        'dash.strengthBadge': '💪 Fuerza',
        'dash.exercises': 'ejercicios',
        'dash.sets': 'series',
        'dash.estimated': 'estimados',
        'dash.estimatedLabel': 'Estimado',
        'dash.pool': 'Alberca',
        'dash.openWater': 'Aguas abiertas',
        'dash.swimLabel': 'Natación',
        'dash.strengthLabel': 'Fuerza',

        'land.start': 'Empieza gratis — 1 mes de prueba',
        'land.howTitle': 'Cómo funciona',
        'land.freeNote': 'Prueba gratuita incluida. Hazte Pro por $100 MXN al mes.',
        'land.faqTitle': 'Preguntas frecuentes',
        'land.forWho': '¿Para quién es?',
        'land.equipment': '¿Necesito equipo?',
        'land.equipmentA': 'No. Entrena en cualquier alberca de 25 m o 50 m; la fuerza se adapta a lo que tengas (KB, TRX o solo peso corporal).',
        'land.free': '¿Hay plan gratuito?',
        'land.freeA': 'Sí. El plan gratuito incluye la generación completa de entrenamiento con anuncios. Pro ($100 MXN al mes) quita los anuncios y desbloquea reprogramar arrastrando y regenerar la semana.',
        'land.data': '¿Cómo se usan mis datos?',
        'land.dataA': 'Los datos de entrenamiento solo mejoran tu plan. Los datos anónimos se usan para investigación únicamente con tu consentimiento explícito. Consulta',
        'land.and': 'y',
        'land.ad': 'Publicidad',
        'land.title': 'MiBrazada — Periodización de natación para competir',
        'land.heroText': 'Planes de natación personalizados alrededor de tu competencia: zonas basadas en CSS, fuerza con KB / TRX / peso corporal y sesiones guiadas con temporizador y RPE.',
        'land.step1Title': 'Cuéntanos tu nivel:',
        'land.step1': 'tiempo de 400 m o prueba CSS, días de natación por semana, equipo disponible y días de fuerza.',
        'land.step2Title': 'Obtén tu macrociclo de 6 semanas:',
        'land.step2': 'Base → Construcción → Pico → Tapering → Competencia, con volumen semanal ajustado a tu nivel (hasta 12k / 16k / 25k m).',
        'land.step3Title': 'Entrena guiado:',
        'land.step3': 'cada sesión de natación tiene calentamiento con drills, serie principal por zonas CSS Z1–Z5 con ritmos objetivo y brazadas por minuto, y enfriamiento. Las sesiones de fuerza rotan A/B/C (tirón y core con TRX, piernas y cadera con KB, resistencia con peso corporal).',
        'land.step4Title': 'Registra y adapta:',
        'land.step4': 'el RPE y el esfuerzo por ejercicio alimentan la progresión. Repite la prueba CSS cada 6 semanas.',
        'land.card1Title': 'Zonas CSS',
        'land.card1': 'De Z1 recuperación a Z5 sprint, con ritmos derivados de tu velocidad crítica de natación. Cada tramo es múltiplo de 25 m.',
        'land.card2Title': 'Fuerza que encaja con la natación',
        'land.card2': 'Plantillas con kettlebell, TRX y peso corporal, máximo 4 sesiones por semana, respetando tu disponibilidad y el traslape de horarios AM/PM.',
        'land.card3Title': 'Reproductor guiado',
        'land.card3': 'Temporizador de intervalos, metrónomo para la frecuencia de brazada, biblioteca de drills en el calentamiento y vista semanal lunes a domingo con arrastrar y soltar para Pro.',
        'land.forWhoText': 'MiBrazada es para triatletas, nadadores de aguas abiertas y competidores de alberca que quieren un plan estructurado sin contratar un entrenador de tiempo completo. Los principiantes usan series enfocadas en técnica y volumen conservador; los avanzados trabajan umbral y VO2máx, además de ensayos al ritmo de competencia. Todos los planes respetan los días de descanso: la recuperación es parte del programa.'
    }
};

const LANG_KEY = 'mibrazada_lang';
const currentLang = (function () {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'es') return saved;
    return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
})();

function t(key, vars) {
    let text = (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
    if (vars) {
        Object.keys(vars).forEach(k => { text = text.replace(`{${k}}`, vars[k]); });
    }
    return text;
}

function setLang(lang) {
    if (lang !== 'en' && lang !== 'es') return;
    localStorage.setItem(LANG_KEY, lang);
    window.location.reload();
}

function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    const select = document.getElementById('lang-select');
    if (select) select.value = currentLang;
}

window.t = t;
window.setLang = setLang;
window.currentLang = currentLang;
document.addEventListener('DOMContentLoaded', applyStaticTranslations);
