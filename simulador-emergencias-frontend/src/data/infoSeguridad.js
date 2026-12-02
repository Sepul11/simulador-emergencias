export const categorias = [
  {
    id: 'plan',
    icon: '📘',
    nombre: 'El plan',
    resumen: 'Preparación institucional para proteger la vida y organizar la respuesta ante una emergencia.',
    secciones: [
      {
        icon: '🎯',
        titulo: 'Propósito',
        texto: 'Orientar la preparación y la actuación coordinada de las personas adultas de la Fundación Crece y Aprende en Valores ante una emergencia.',
      },
      {
        icon: '🧭',
        titulo: 'Por qué prepararse',
        texto: 'Conocer las responsabilidades, practicar y mantener disponibles las rutas ayuda a que la comunidad responda de forma organizada siguiendo el plan institucional.',
      },
      {
        icon: '🧒',
        titulo: 'Protección de niñas y niños',
        texto: 'La supervisión y el acompañamiento de la población infantil son prioritarios. Las actividades de preparación son facilitadas por docentes y personal adulto.',
      },
    ],
  },
  {
    id: 'responsabilidades',
    icon: '👥',
    nombre: 'Organización y responsabilidades',
    resumen: 'Roles indicados por el Plan de Emergencias de la fundación.',
    secciones: [
      {
        icon: '🧭',
        titulo: 'Jefatura de Emergencias',
        texto: 'La directora de la fundación cumple el rol de Jefe de Emergencias.',
      },
      {
        icon: '🦺',
        titulo: 'Brigada integral',
        texto: 'Todas las docentes forman parte de la brigada integral.',
      },
      {
        icon: '🚸',
        titulo: 'Liderazgo de evacuación',
        texto: 'Las docentes guían la evacuación de sus respectivos grupos y mantienen supervisión de los niños a su cargo.',
      },
      {
        icon: '🤝',
        titulo: 'Coordinación externa',
        texto: 'La respuesta institucional contempla coordinación con los organismos de emergencia.',
      },
    ],
  },
  {
    id: 'evacuacion',
    icon: '🚪',
    nombre: 'Evacuación segura',
    resumen: 'Principios para la conducción del grupo por parte del personal adulto. Las rutas concretas están pendientes de validación.',
    secciones: [
      {
        icon: '👀',
        titulo: 'Acompañamiento permanente',
        texto: 'Mantén supervisión continua de los niños durante el desplazamiento y guía al grupo de forma organizada.',
      },
      {
        icon: '🪜',
        titulo: 'Desplazamiento por escaleras',
        texto: 'Utiliza las escaleras de forma guiada y sin correr, de acuerdo con las indicaciones del plan y de la Jefatura de Emergencias.',
      },
      {
        icon: '🫶',
        titulo: 'Apoyo y conteo',
        texto: 'Brinda apoyo a los niños que lo requieran. Al llegar al lugar definido institucionalmente, realiza el conteo nominal del grupo y reporta de inmediato cualquier persona faltante.',
      },
      {
        icon: '⛔',
        titulo: 'No reingresar a una zona insegura',
        texto: 'No regreses al edificio o a una zona insegura. Espera indicaciones de la Jefatura de Emergencias y de los organismos competentes.',
      },
      {
        icon: '🏠',
        titulo: 'Reunificación familiar',
        texto: 'La entrega de los niños se realiza con sus acudientes autorizados, según el procedimiento institucional.',
      },
    ],
  },
  {
    id: 'prevencion',
    icon: '🛡️',
    nombre: 'Prevención y preparación',
    resumen: 'Acciones cotidianas para que el personal adulto esté preparado.',
    secciones: [
      {
        icon: '🧹',
        titulo: 'Mantener el paso despejado',
        texto: 'Mantén despejadas las rutas de evacuación. La ubicación y el trazado específico deben confirmarse con los planos y el plan institucional vigentes.',
      },
      {
        icon: '🎓',
        titulo: 'Capacitarse y practicar',
        texto: 'Participa en las capacitaciones y simulacros programados por la fundación.',
      },
      {
        icon: '📋',
        titulo: 'Conocer las responsabilidades',
        texto: 'Conoce las funciones que te corresponden dentro de la organización de emergencias.',
      },
      {
        icon: '❤️',
        titulo: 'Priorizar la vida',
        texto: 'La protección de las personas tiene prioridad sobre los bienes materiales.',
      },
    ],
  },
  {
    id: 'directorio',
    icon: '☎️',
    nombre: 'Directorio de emergencias',
    resumen: 'Números consignados en el Plan de Emergencias institucional.',
    nota: 'Estos números provienen del plan institucional, versión 2.0 (septiembre de 2026). Verifícalos periódicamente antes de utilizarlos.',
    secciones: [
      { icon: '🚨', titulo: 'Línea general', telefono: '123' },
      { icon: '🚒', titulo: 'Bomberos Cali', telefono: '119' },
      { icon: '⛑️', titulo: 'Cruz Roja', telefono: '132' },
      { icon: '🦺', titulo: 'Defensa Civil', telefono: '144' },
    ],
  },
  {
    id: 'pendiente',
    icon: '📍',
    nombre: 'Información pendiente',
    resumen: 'Estos datos requieren confirmación institucional. No se presentan aquí como información confirmada.',
    pendiente: true,
    secciones: [
      { icon: '📍', titulo: 'Punto de encuentro', texto: 'Ubicación exacta pendiente de validación institucional.' },
      { icon: '🗺️', titulo: 'Planos y rutas', texto: 'Planos y rutas específicas de evacuación pendientes de validación institucional.' },
      { icon: '🔔', titulo: 'Señal de alarma', texto: 'Señal institucional pendiente de validación.' },
      { icon: '👥', titulo: 'Aforo por jornada', texto: 'Aforo actualizado para cada jornada pendiente de validación institucional.' },
    ],
  },
]
