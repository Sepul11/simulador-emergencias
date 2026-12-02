export const simulaciones = [
  {
    id: 'sismo',
    nombre: 'Simulacro de Sismo',
    icon: '🌊',
    color: '#f4a261',
    colorBg: 'rgba(244,162,97,0.1)',
    colorBorder: 'rgba(244,162,97,0.25)',
    desc: 'Practica cómo proteger al grupo durante el movimiento y evaluar una evacuación segura cuando las condiciones lo permitan.',
    duracion: '~15 min',
    totalEscenas: 5,
    primeraEscena: 'sismo-01',
  },
  {
    id: 'incendio',
    nombre: 'Simulacro de Incendio',
    icon: '🔥',
    color: '#e63946',
    colorBg: 'rgba(230,57,70,0.1)',
    colorBorder: 'rgba(230,57,70,0.25)',
    desc: 'Ensaya la alerta, evacuación infantil por una ruta libre de humo, conteo y coordinación con la Jefe de Emergencias.',
    duracion: '~15 min',
    totalEscenas: 5,
    primeraEscena: 'incendio-01',
  },
]

export const escenas = {
  // PON 01 · Sismo / terremoto
  'sismo-01': {
    id: 'sismo-01', tipo: 'sismo', paso: 1,
    titulo: 'El movimiento comienza',
    situacion: 'Durante una jornada habitual, eres la docente responsable de un grupo en el segundo piso. El movimiento aumenta y algunos objetos se desplazan. Hay niños cerca de las ventanas y de un mueble alto.',
    pregunta: '¿Cómo proteges al grupo mientras el movimiento sigue activo?',
    opciones: [
      { id: 'a', texto: 'Tomas el control del grupo y aplicas autoprotección junto a un elemento firme, lejos de vidrio u objetos que puedan caer; no expones a los niños para alcanzar una salida.', siguiente: 'sismo-02', esCorrecta: true, feedback: 'El PON 01 prioriza proteger la vida y mantener el control del grupo durante el movimiento. Si desplazarse expone a caída de objetos o a perder el equilibrio, se aplica autoprotección y se revalora la salida.' },
      { id: 'b', texto: 'Desde una posición segura confirmas que la ruta y la escalera son transitables y que salir no expone al grupo; guías la evacuación de inmediato y avisas a la Jefe de Emergencias.', siguiente: 'sismo-escaleras', esCorrecta: true, feedback: 'El PON 01 permite iniciar la evacuación durante el movimiento cuando la ruta y las escaleras son transitables y salir no expone a caídas, colapso o impacto de objetos. La decisión depende de esa valoración; no es una regla automática.' },
      { id: 'c', texto: 'Sales primero para revisar el pasillo y dejas que el grupo te siga como pueda.', siguiente: 'sismo-movimiento', esCorrecta: false, feedback: 'Separarte del grupo rompe la supervisión y aumenta el riesgo de caídas y lesiones. La docente conserva el control del grupo y no lo expone a una ruta que aún no ha sido evaluada.' },
    ],
  },
  'sismo-02': {
    id: 'sismo-02', tipo: 'sismo', paso: 2,
    titulo: 'La intensidad disminuye',
    situacion: 'El movimiento cesa. Desde el salón no se aprecian daños, pero hay objetos en el corredor. La escalera está a la vista y la Jefe de Emergencias coordina la respuesta.',
    pregunta: '¿Qué valoras antes de iniciar el desplazamiento desde el segundo piso?',
    opciones: [
      { id: 'a', texto: 'Compruebas, sin exponer al grupo, que la ruta y la escalera sean transitables; informas a la Jefe de Emergencias y evacúas si las condiciones permiten hacerlo con seguridad.', siguiente: 'sismo-escaleras', esCorrecta: true, feedback: 'El PON 01 indica evaluar si las escaleras son transitables y el desplazamiento es seguro. Cuando la salida es viable, la docente guía al grupo y coordina novedades con la Jefe de Emergencias.' },
      { id: 'b', texto: 'Entras a una escalera con desprendimientos para ganar tiempo y esperas que el grupo pase detrás.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'El plan advierte no permanecer ni transitar por escaleras con daño o desprendimientos. La docente no expone al grupo: reporta la condición y espera una alternativa segura conforme a la coordinación institucional.' },
      { id: 'c', texto: 'Como el movimiento paró, envías al grupo sin comprobar el corredor ni comunicar la situación.', siguiente: 'sismo-escenario-riesgo', esCorrecta: false, feedback: 'Que el movimiento haya cesado no confirma que una ruta sea segura. Se debe valorar la transitabilidad, conservar el control del grupo y comunicar la situación a la Jefe de Emergencias.' },
    ],
  },
  'sismo-movimiento': {
    id: 'sismo-movimiento', tipo: 'sismo', paso: 2,
    titulo: 'El grupo queda expuesto',
    situacion: 'Al intentar desplazarse, el grupo pierde estabilidad y caen objetos en el corredor. El movimiento aún continúa.',
    pregunta: '¿Qué haces ahora para reducir el riesgo y recuperar el control?',
    opciones: [
      { id: 'a', texto: 'Detienes el desplazamiento, reúnes al grupo en una zona de autoprotección y proteges cabeza y cuello; esperas a que sea seguro valorar la ruta.', siguiente: 'sismo-evaluacion-tardia', esCorrecta: true, feedback: 'Ante caída de objetos o una ruta insegura, el PON 01 indica aplicar autoprotección. La prioridad es mantener a los niños supervisados; la evacuación se retoma cuando la ruta sea viable.' },
      { id: 'b', texto: 'Sigues avanzando por el corredor para salir antes de que el movimiento termine.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'Continuar por una ruta con objetos cayendo mantiene al grupo en peligro. No se fuerza la salida: se aplica autoprotección y se reporta la condición cuando sea posible.' },
    ],
  },
  'sismo-evaluacion-tardia': {
    id: 'sismo-evaluacion-tardia', tipo: 'sismo', paso: 3,
    titulo: 'La ruta vuelve a ser transitable',
    situacion: 'El movimiento cesó. La docente confirma que la escalera está transitable y sin desprendimientos; la Jefe de Emergencias indica continuar la evacuación. Una niña requiere el apoyo previamente asignado para bajar.',
    pregunta: '¿Cómo organizas el descenso?',
    opciones: [
      { id: 'a', texto: 'Organizas una sola fila y un solo sentido, sin correr; coordinas el apoyo previamente asignado y mantienes al grupo supervisado.', siguiente: 'sismo-conteo', esCorrecta: true, feedback: 'El procedimiento vertical indica bajar en una sola dirección, sin correr ni saltarse escalones, y dar apoyo previamente asignado a quienes lo requieren. La docente regula el flujo y no improvisa maniobras que puedan causar caídas.' },
      { id: 'b', texto: 'Pides a la niña que baje sola mientras tú te adelantas para despejar la salida.', siguiente: 'sismo-reporte', esCorrecta: false, feedback: 'La docente no deja sin apoyo a una niña que lo requiere ni abandona la supervisión del grupo. El apoyo debe estar previsto y coordinarse en el descenso seguro.' },
      { id: 'c', texto: 'Permites que cada niño baje a su ritmo, adelantándose o regresando por sus pertenencias.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'El flujo desordenado aumenta las caídas y puede bloquear la escalera. Los niños descienden en un solo sentido, sin correr ni regresar por objetos.' },
    ],
  },
  'sismo-escaleras': {
    id: 'sismo-escaleras', tipo: 'sismo', paso: 3,
    titulo: 'Descenso desde el segundo piso',
    situacion: 'La ruta y la escalera se confirmaron transitables, y el desplazamiento no expone al grupo a caída de objetos. La Jefe de Emergencias coordina la evacuación. Otras personas también se están movilizando.',
    pregunta: '¿Cómo guía la docente el descenso del grupo?',
    opciones: [
      { id: 'a', texto: 'Regulas el acceso y el flujo para que el grupo baje en un solo sentido, en orden y sin correr; mantienes la supervisión y el apoyo asignado.', siguiente: 'sismo-conteo', esCorrecta: true, feedback: 'La asignación por piso indica que la docente responsable guía la salida del grupo y que la docente designada en la escalera regula el descenso para evitar cruces, caídas y contraflujos.' },
      { id: 'b', texto: 'Dejas que el grupo corra para adelantarse a las demás personas.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'Correr y cruzar flujos puede causar caídas en la escalera. El PON 01 asigna a una docente el control del descenso y pide desplazamiento ordenado, sin correr.' },
    ],
  },
  'sismo-escenario-riesgo': {
    id: 'sismo-escenario-riesgo', tipo: 'sismo', paso: 3,
    titulo: 'La ruta presenta daño',
    situacion: 'Al aproximarse al corredor, observas desprendimientos en la escalera. El grupo está completo y la Jefe de Emergencias aún no ha confirmado otra ruta.',
    pregunta: '¿Cómo procedes?',
    opciones: [
      { id: 'a', texto: 'Mantienes al grupo en un lugar protegido fuera de la zona dañada, reportas el riesgo a la Jefe de Emergencias y esperas una indicación segura.', siguiente: 'sismo-reporte', esCorrecta: true, feedback: 'No se usa una escalera con daño o desprendimientos. Se mantiene al grupo supervisado y se informa la novedad para coordinar la salida segura.' },
      { id: 'b', texto: 'Cruzas por la escalera dañada porque no conoces otra salida.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'La falta de una ruta confirmada no vuelve segura una escalera dañada. No se improvisa el paso por un área con desprendimientos; se comunica la condición y se espera coordinación.' },
    ],
  },
  'sismo-conteo': {
    id: 'sismo-conteo', tipo: 'sismo', paso: 4,
    titulo: 'Conteo y reporte',
    situacion: 'El grupo llega al área de encuentro designada por la institución. La docente tiene el listado nominal; la Jefe de Emergencias está recibiendo novedades.',
    pregunta: '¿Qué haces al llegar?',
    opciones: [
      { id: 'a', texto: 'Realizas el conteo nominal, confirmas el estado del grupo y reportas a la Jefe de Emergencias que todas las personas están presentes.', siguiente: 'sismo-fin-excelente', esCorrecta: true, feedback: 'El PON 01 pide conteo nominal y reporte de faltantes. La Jefe de Emergencias consolida la información y coordina los pasos posteriores.' },
      { id: 'b', texto: 'Informas que falta una niña, indicas dónde fue vista por última vez y permaneces con el resto del grupo mientras la Jefe coordina ayuda.', siguiente: 'sismo-fin-aceptable', esCorrecta: false, feedback: 'Reportar de inmediato quién falta y dónde fue vista por última vez permite que la Jefe de Emergencias coordine a los organismos de socorro. La docente no regresa a buscarla por cuenta propia.' },
      { id: 'c', texto: 'Regresas al edificio para buscar a una persona que no aparece en el conteo.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'El PON 01 prohíbe el reingreso inseguro. Reporta la persona faltante y su última ubicación; la búsqueda se coordina con los organismos de rescate.' },
    ],
  },
  'sismo-reporte': {
    id: 'sismo-reporte', tipo: 'sismo', paso: 4,
    titulo: 'La Jefe de Emergencias recibe la novedad',
    situacion: 'La ruta se habilita tras la valoración coordinada. El grupo puede evacuar acompañado; en el punto designado se hará el conteo nominal.',
    pregunta: '¿Cómo completas la respuesta?',
    opciones: [
      { id: 'a', texto: 'Sigues la indicación segura, guías al grupo sin correr y, al llegar, haces el conteo nominal y reportas cualquier novedad.', siguiente: 'sismo-fin-aceptable', esCorrecta: true, feedback: 'Comunicar el riesgo y esperar una ruta segura permitió continuar sin exponer al grupo. El conteo nominal y el reporte cierran el ciclo de evacuación.' },
      { id: 'b', texto: 'Vuelves por la zona dañada para recuperar objetos antes de salir.', siguiente: 'sismo-fin-riesgo', esCorrecta: false, feedback: 'Los bienes materiales no justifican regresar a una zona con daño. La vida y la supervisión del grupo tienen prioridad.' },
    ],
  },
  'sismo-fin-excelente': {
    id: 'sismo-fin-excelente', tipo: 'sismo', paso: 5, fin: true, resultado: 'excelente',
    titulo: 'Respuesta coordinada',
    situacion: 'La docente mantuvo al grupo supervisado, evaluó la ruta, siguió la coordinación de la Jefe de Emergencias y completó el conteo nominal.',
    pregunta: null, opciones: [],
    mensaje: 'El PON 01 no ordena evacuar sin valorar las condiciones: primero protege al grupo durante el movimiento; después, si la ruta y las escaleras son transitables, guía el descenso seguro y reporta el conteo. Referencia: PON 01 · Sismo / Terremoto.',
  },
  'sismo-fin-aceptable': {
    id: 'sismo-fin-aceptable', tipo: 'sismo', paso: 5, fin: true, resultado: 'aceptable',
    titulo: 'La novedad fue reportada',
    situacion: 'El grupo quedó a salvo y la Jefe de Emergencias recibió información para coordinar la atención de la persona faltante o completar la evacuación.',
    pregunta: null, opciones: [],
    mensaje: 'Informar con precisión quién falta y dónde se le vio por última vez es esencial. La búsqueda se coordina con los organismos de rescate; el personal educativo no reingresa por cuenta propia. Referencia: PON 01 · Sismo / Terremoto.',
  },
  'sismo-fin-riesgo': {
    id: 'sismo-fin-riesgo', tipo: 'sismo', paso: 5, fin: true, resultado: 'critico',
    titulo: 'Decisión de alto riesgo',
    situacion: 'La decisión expuso al grupo a una escalera dañada, a un desplazamiento durante el movimiento o a la pérdida de supervisión.',
    pregunta: null, opciones: [],
    mensaje: 'Ante movimiento activo o una ruta con daño, la prioridad es autoprotección y cuidado continuo del grupo. No se corre ni se reingresa; se comunica la novedad y se evacúa cuando la ruta sea viable. Referencia: PON 01 · Sismo / Terremoto.',
  },

  // PON 02 · Incendio / humo / conato
  'incendio-01': {
    id: 'incendio-01', tipo: 'incendio', paso: 1,
    titulo: 'Humo durante la jornada',
    situacion: 'Eres la docente responsable de un grupo en el segundo piso cuando percibes humo cerca del corredor. La señal de alarma institucional no se detalla aquí: en la simulación, debes activar el mecanismo definido por la fundación y comunicarte con la Jefe de Emergencias.',
    pregunta: '¿Qué haces al detectar humo?',
    opciones: [
      { id: 'a', texto: 'Das la voz de “Incendio”, activas la alarma según el procedimiento institucional y avisas a la Jefe de Emergencias. Sin retrasar la salida, solicitas al personal designado llamar a Bomberos (119/123) mientras guías al grupo por una ruta libre de humo.', siguiente: 'incendio-ruta', esCorrecta: true, feedback: 'El PON 02 indica dar la voz de “Incendio”, activar la alarma, avisar a la Jefe de Emergencias y llamar a Bomberos (119/123). La salida de los niños no se demora: si otro adulto puede asumir la llamada sin dejar grupos desatendidos, se coordinan ambas acciones.' },
      { id: 'b', texto: 'Te acercas al origen del humo para confirmar el tamaño antes de alertar o mover al grupo.', siguiente: 'incendio-retraso', esCorrecta: false, feedback: 'Investigar el foco retrasa la alerta y expone a la docente y a los niños. Se comunica la emergencia y se prioriza evacuar por una ruta libre de humo.' },
      { id: 'c', texto: 'Buscas un extintor y comienzas a usarlo antes de dar la alarma o sacar a los niños.', siguiente: 'incendio-retraso', esCorrecta: false, feedback: 'Esta actividad no entrena combate de incendios. El PON 02 establece que la evacuación infantil no se retrasa para intentar controlar el fuego; primero se alerta y se evacúa.' },
    ],
  },
  'incendio-ruta': {
    id: 'incendio-ruta', tipo: 'incendio', paso: 2,
    titulo: 'Salida del segundo piso',
    situacion: 'La alerta fue activada y la Jefe de Emergencias recibió el aviso. La escalera inicialmente prevista presenta humo; otra ruta solo puede usarse si se confirma libre de humo y transitable.',
    pregunta: '¿Cómo decides la salida del grupo?',
    opciones: [
      { id: 'a', texto: 'No ingresas a la escalera con humo. Informas el bloqueo a la Jefe de Emergencias y evacúas por una ruta alternativa confirmada como libre de humo.', siguiente: 'incendio-descenso', esCorrecta: true, feedback: 'El PON 02 prioriza una ruta libre de humo. La docente informa el bloqueo y usa solo una alternativa confirmada como transitable conforme a la organización institucional.' },
      { id: 'b', texto: 'Cruzas rápidamente la escalera con humo para seguir la ruta que el grupo conoce.', siguiente: 'incendio-fin-critico', esCorrecta: false, feedback: 'No se atraviesa una zona con humo ni se elige la ruta por familiaridad. Se reporta el bloqueo y se utiliza una salida libre de humo confirmada.' },
      { id: 'c', texto: 'Detienes al grupo para recoger objetos y esperas que el humo desaparezca.', siguiente: 'incendio-fin-critico', esCorrecta: false, feedback: 'No se retrasa la evacuación por objetos ni se espera dentro de una zona amenazada. La salida prioritaria se coordina por una ruta libre de humo.' },
    ],
  },
  'incendio-retraso': {
    id: 'incendio-retraso', tipo: 'incendio', paso: 2,
    titulo: 'El humo se aproxima',
    situacion: 'El tiempo perdido permite que el humo avance hacia el corredor. El grupo está contigo; la Jefe de Emergencias solicita evacuar sin demora por una ruta segura.',
    pregunta: '¿Qué corriges primero?',
    opciones: [
      { id: 'a', texto: 'Das la voz de alarma, notificas a la Jefe de Emergencias y conduces al grupo por la ruta confirmada libre de humo.', siguiente: 'incendio-descenso', esCorrecta: true, feedback: 'Aunque hubo una demora, la respuesta adecuada es alertar, comunicar y evacuar sin más retraso. No se intenta extinguir el incendio en esta actividad.' },
      { id: 'b', texto: 'Buscas otro extintor y dejas al grupo esperando mientras evalúas el conato.', siguiente: 'incendio-fin-critico', esCorrecta: false, feedback: 'La presencia de humo y niños bajo tu cuidado exige evacuar. El PON 02 no permite que un intento de extinción retrase la salida prioritaria.' },
    ],
  },
  'incendio-descenso': {
    id: 'incendio-descenso', tipo: 'incendio', paso: 3,
    titulo: 'Descenso guiado',
    situacion: 'El grupo avanza por una ruta sin humo. Una niña requiere apoyo de movilidad que ya está asignado. En la escalera hay flujo de otras personas.',
    pregunta: '¿Cómo mantienes una evacuación ordenada?',
    opciones: [
      { id: 'a', texto: 'Guías al grupo en una sola dirección, sin correr ni detenerse por pertenencias; coordinas el apoyo asignado y evitas que los grupos se crucen.', siguiente: 'incendio-conteo', esCorrecta: true, feedback: 'La docente mantiene al grupo bajo cuidado y regula la salida. El plan pide descenso en una sola dirección, sin correr ni saltar escalones, con apoyo previamente asignado y control del flujo en la escalera.' },
      { id: 'b', texto: 'Dejas que la niña baje sola y te adelantas para abrir paso al resto.', siguiente: 'incendio-conteo-incompleto', esCorrecta: false, feedback: 'No se abandona a una niña que requiere apoyo. El apoyo se coordina durante el descenso y la docente conserva supervisión del grupo.' },
      { id: 'c', texto: 'Permites correr para que todos salgan antes de que llegue más humo.', siguiente: 'incendio-conteo-incompleto', esCorrecta: false, feedback: 'Correr aumenta el riesgo de caídas y de contraflujo. La salida debe ser continua, organizada y sin perder el control de los niños.' },
    ],
  },
  'incendio-conteo': {
    id: 'incendio-conteo', tipo: 'incendio', paso: 4,
    titulo: 'Conteo en el área de encuentro',
    situacion: 'El grupo alcanzó el área de encuentro definida por la institución. La Jefe de Emergencias está consolidando los reportes y hay organismos de emergencia en camino.',
    pregunta: '¿Cómo cierras la evacuación de tu grupo?',
    opciones: [
      { id: 'a', texto: 'Haces el conteo nominal, confirmas que el grupo está completo y reportas el resultado a la Jefe de Emergencias.', siguiente: 'incendio-fin-excelente', esCorrecta: true, feedback: 'El PON 02 pide conteo nominal en el punto de encuentro. La Jefe de Emergencias consolida los reportes y coordina la atención externa.' },
      { id: 'b', texto: 'Reportas que falta un niño, indicas dónde fue visto por última vez y permaneces con el resto del grupo.', siguiente: 'incendio-fin-aceptable', esCorrecta: false, feedback: 'Informar quién falta y su última ubicación permite a la Jefe de Emergencias comunicarlo a Bomberos o al organismo de rescate. El personal educativo no regresa al edificio.' },
      { id: 'c', texto: 'Regresas al edificio para buscar a quien no aparece en el conteo.', siguiente: 'incendio-fin-critico', esCorrecta: false, feedback: 'El PON 02 prohíbe reingresar hasta contar con autorización competente. La docente reporta al faltante y su última ubicación; la búsqueda corresponde a los organismos coordinados.' },
    ],
  },
  'incendio-conteo-incompleto': {
    id: 'incendio-conteo-incompleto', tipo: 'incendio', paso: 4,
    titulo: 'El grupo llega con una novedad',
    situacion: 'El grupo llegó al área de encuentro, pero el descenso desordenado hizo difícil confirmar a todos de inmediato. La Jefe de Emergencias solicita un reporte claro.',
    pregunta: '¿Qué haces ahora?',
    opciones: [
      { id: 'a', texto: 'Mantienes al grupo reunido, haces el conteo nominal y reportas enseguida cualquier faltante y su última ubicación conocida.', siguiente: 'incendio-fin-aceptable', esCorrecta: true, feedback: 'La verificación nominal y el reporte inmediato permiten coordinar la respuesta sin exponer al grupo ni reingresar. La docente conserva la supervisión de quienes están presentes.' },
      { id: 'b', texto: 'Pides a otra persona que se quede con el grupo y vuelves a buscar a quien falta.', siguiente: 'incendio-fin-critico', esCorrecta: false, feedback: 'El personal educativo no reingresa a una edificación afectada. Informa el faltante y su última ubicación; la Jefe de Emergencias coordina con los organismos de socorro.' },
    ],
  },
  'incendio-fin-excelente': {
    id: 'incendio-fin-excelente', tipo: 'incendio', paso: 5, fin: true, resultado: 'excelente',
    titulo: 'Evacuación y reporte coordinados',
    situacion: 'La docente alertó, coordinó con la Jefe de Emergencias, guio al grupo por una ruta libre de humo y completó el conteo en el área de encuentro.',
    pregunta: null, opciones: [],
    mensaje: 'El PON 02 prioriza alertar y evacuar a niños y ocupantes por una ruta libre de humo, sin demorar la salida para combatir el fuego. Después se realiza conteo nominal y se reportan novedades. Referencia: PON 02 · Incendio / Humo / Conato.',
  },
  'incendio-fin-aceptable': {
    id: 'incendio-fin-aceptable', tipo: 'incendio', paso: 5, fin: true, resultado: 'aceptable',
    titulo: 'La novedad fue comunicada',
    situacion: 'El grupo permaneció reunido y la Jefe de Emergencias recibió el reporte para coordinar con Bomberos u organismos de rescate.',
    pregunta: null, opciones: [],
    mensaje: 'El reporte de la persona faltante y de su última ubicación conocida permite orientar a los organismos de socorro. No se reingresa hasta recibir autorización competente. Referencia: PON 02 · Incendio / Humo / Conato.',
  },
  'incendio-fin-critico': {
    id: 'incendio-fin-critico', tipo: 'incendio', paso: 5, fin: true, resultado: 'critico',
    titulo: 'Decisión de alto riesgo',
    situacion: 'La decisión pudo retrasar la evacuación, llevar al grupo hacia humo o interrumpir la supervisión infantil.',
    pregunta: null, opciones: [],
    mensaje: 'Ante humo o fuego, activa la alarma institucional y avisa a la Jefe de Emergencias. Evacúa por una ruta libre de humo, mantén a los niños bajo supervisión y no reingreses sin autorización. Esta simulación no es entrenamiento de combate de incendios. Referencia: PON 02 · Incendio / Humo / Conato.',
  },
}
