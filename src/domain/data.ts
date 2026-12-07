import { RAW } from '@/mock/instrument'

export type PhaseId = 'PLA' | 'COD' | 'CON' | 'PRU' | 'LIB' | 'DES' | 'OPE' | 'MON'
export type AgentId = 'DEV' | 'OPS' | 'MED'
export type Level = 'Básico' | 'Intermedio' | 'Avanzado'

export interface Question {
  id: string
  phase: PhaseId
  group: string
  practice: string
  text: string
  type: 'scale' | 'yn'
  tip: string
  stack?: string
}
/** Práctica = categoría del instrumento (grupo de preguntas). Su id es el de su primera pregunta. */
export interface Practice { id: string; phase: PhaseId; name: string; tip: string; stack?: string; qids: string[] }
export interface Phase { id: PhaseId; name: string; agent: AgentId; blurb: string; max: number; thr: [number, number]; questions: Question[]; practices: Practice[] }

/** Escala 1 a 5 del instrumento: 4 o 5 suman 1 punto; 1 a 3 suman 0. */
export const SCALE = [
  { v: 1, label: 'Mínimo', hint: 'Casi nada' },
  { v: 2, label: 'Bajo', hint: 'Muy poco' },
  { v: 3, label: 'Medio', hint: 'A medias' },
  { v: 4, label: 'Alto', hint: 'En buena medida' },
  { v: 5, label: 'Máximo', hint: 'Plenamente' },
]

export const AGENTS: Record<AgentId, { name: string; short: string; color: string; tint: string; role: string; phases: PhaseId[] }> = {
  DEV: { name: 'Agente DEV', short: 'DEV', color: '#7c3aed', tint: '#f5f0ff', role: 'Acompaña las fases de desarrollo: planificación, código, construcción y pruebas.', phases: ['PLA', 'COD', 'CON', 'PRU'] },
  OPS: { name: 'Agente OPS', short: 'OPS', color: '#ea580c', tint: '#fff7ed', role: 'Acompaña las fases de operaciones: release, despliegue, operación y monitoreo.', phases: ['LIB', 'DES', 'OPE', 'MON'] },
  MED: { name: 'Agente de Medición Continua', short: 'MED', color: '#2563eb', tint: '#eff6ff', role: 'Calcula el nivel por fase, mide el progreso y consolida el reporte de recomendaciones.', phases: [] },
}


const T: Record<string, { tip: string; stack?: string }> = {
  'Comunicación y colaboración en equipo': { tip: 'Acuerde un canal único por tema y una reunión corta y fija para revisar avances, bloqueos y dependencias.' },
  'Colaboración multifuncional': { tip: 'Invite a desarrollo, pruebas y operaciones a las mismas sesiones de planificación y reparta la responsabilidad del resultado.' },
  'Documentación e intercambio de conocimientos': { tip: 'Centralice la documentación en un solo repositorio y hágala parte del trabajo terminado, no un extra.' },
  'Selección e integración de herramientas': { tip: 'Elija pocas herramientas, intégrelas entre sí y defina cómo evalúan una nueva antes de adoptarla.', stack: 'GitHub, GitLab, Jira, Slack' },
  'Automatización de herramientas de colaboración y flujos de trabajo': { tip: 'Conecte su gestor de tareas, el chat y el control de versiones para que el estado del proyecto se actualice solo.', stack: 'Jira, Trello, Slack, GitHub Actions' },
  'Mejora continua y bucle de retroalimentación': { tip: 'Haga retrospectivas periódicas y revise cada incidente para convertirlo en una mejora concreta.' },
  'Pruebas y comentarios colaborativos': { tip: 'Defina cómo se comunican los defectos y los resultados de pruebas entre desarrollo, calidad y operaciones.' },
  'Empoderamiento y autonomía': { tip: 'Dé a cada equipo decisión sobre su trabajo y espacio para proponer cambios en los procesos.' },
  'Alineación y apoyo organizacional': { tip: 'Consiga patrocinio de la dirección, fije objetivos ligados a DevOps y reserve tiempo para capacitación.' },
  'SLA y KPI': { tip: 'Defina uno o dos indicadores ligados al negocio, mídalos con un informe periódico y actúe cuando se desvíen.' },
  'Control de versiones': { tip: 'Use ramas cortas, solicitudes de cambio con revisión y un procedimiento claro para resolver conflictos.', stack: 'Git, GitHub, GitLab' },
  'Prácticas de desarrollo seguras': { tip: 'Valide entradas, maneje errores con cuidado y agregue análisis de seguridad al flujo de desarrollo.' },
  'Automatización de la respuesta a incidentes y la corrección': { tip: 'Automatice la detección y la reversa de lo que más se repite, y haga siempre un análisis de causa raíz.' },
  'Automatización de la construcción': { tip: 'Cada cambio debe compilarse solo, en un entorno estándar y reproducible, con dependencias controladas.', stack: 'GitHub Actions, GitLab CI, Jenkins, Docker' },
  'Calidad y Análisis del Código': { tip: 'Acuerde estándares de código, automatice su verificación y vigile la cobertura y la complejidad.', stack: 'SonarQube, ESLint, Ruff' },
  'Pruebas Automatizadas': { tip: 'Incluya pruebas unitarias, de integración y de extremo a extremo en el flujo, empezando por las reglas críticas.', stack: 'pytest, Jest, JUnit' },
  'Automatización de pruebas': { tip: 'Elija un marco de pruebas y construya una estrategia que unifique cobertura unitaria, integración y extremo a extremo.', stack: 'Selenium, Cypress, Playwright' },
  'Pruebas continuas': { tip: 'Ejecute las pruebas en cada integración y muévalas a la izquierda: empiece a probar cuanto antes.' },
  'Pruebas de seguridad y gestión de vulnerabilidades': { tip: 'Analice con regularidad aplicaciones e infraestructura, priorice lo crítico y aplique el mínimo privilegio.', stack: 'Trivy, Dependabot, OWASP ZAP' },
  'Pruebas de rendimiento automatizadas': { tip: 'Integre pruebas de carga en el pipeline y compare los resultados para detectar regresiones.', stack: 'k6, JMeter, Locust' },
  'Integración Continua (IC)': { tip: 'Un pipeline mínimo que compile y valide cada cambio ya aporta retroalimentación en minutos.', stack: 'GitHub Actions, GitLab CI, Jenkins' },
  'Despliegue Continuo (DC)': { tip: 'Automatice el despliegue de punta a punta y reduzca el tiempo de inactividad con estrategias graduales.', stack: 'ArgoCD, GitHub Actions, Ansible' },
  'Automatización de la infraestructura': { tip: 'Describa la infraestructura en archivos versionados con plantillas estándar para poder reproducirla.', stack: 'Terraform, Ansible, Kubernetes' },
  'Gestión de la configuración y de secretos': { tip: 'Centralice la configuración y guarde credenciales en un gestor de secretos, nunca en el código.', stack: 'Vault, Ansible, AWS SSM' },
  'Control de acceso y gestión de identidades': { tip: 'Active la autenticación multifactor, centralice las identidades y documente un plan de respuesta ante incidentes.', stack: 'Keycloak, Okta, AWS IAM' },
  'Escalado de aplicaciones e infraestructura': { tip: 'Defina una estrategia de escalado y automatice el crecimiento o la reducción según métricas reales.' },
  'Gestión de entornos de prueba y gestión de datos': { tip: 'Cree los entornos de prueba con infraestructura como código y use datos realistas pero protegidos.' },
  'Herramientas e infraestructura de supervisión': { tip: 'Empiece con una herramienta que cubra estado y rendimiento y hágala crecer con el sistema.', stack: 'Prometheus, Grafana, Datadog' },
  'Alertas y respuesta a incidentes': { tip: 'Alerte sobre síntomas que sienten los usuarios y con umbrales accionables, no sobre cada variación.', stack: 'Alertmanager, PagerDuty, Opsgenie' },
  'Gestión y análisis de registros (logs)': { tip: 'Centralice primero los registros de errores y use herramientas de análisis para entender el comportamiento.', stack: 'Loki, ELK, CloudWatch' },
  'Supervisión y mejora del rendimiento': { tip: 'Mida tiempos de respuesta y uso de recursos, fije una línea base y mejore a partir de los datos.' },
  'Cuadros de mando e informes': { tip: 'Cree paneles distintos para desarrollo, operaciones y dirección, y revíselos con regularidad.', stack: 'Grafana, Metabase, Kibana' },
  'Gestión de Incidencias': { tip: 'Detecte problemas antes que sus usuarios y formalice la respuesta, la escalada y el análisis posterior.' },
  'Cobertura y métricas de las pruebas': { tip: 'Mida cobertura y fuga de defectos, y haga visibles los resultados de pruebas en un panel.' },
  'Respuesta a incidentes y monitoreo de seguridad': { tip: 'Supervise eventos de seguridad, investigue con rapidez y alinee los controles con los estándares aplicables.' },
  'Auditoría': { tip: 'Programe auditorías de seguridad periódicas y un proceso para notificar infracciones e incumplimientos.' },
  'Automatización de monitoreo y alertas': { tip: 'Incluya comprobaciones de estado y alertas automáticas dentro del pipeline de entrega.' },
  'Supervisión y análisis del rendimiento': { tip: 'Capture métricas relevantes, analice cuellos de botella y compare las tendencias con sus objetivos de servicio.' },
}

const META: Record<string, { name: string; agent: AgentId; blurb: string; thr: [number, number] }> = {
  PLA: { name: 'Planeación', agent: 'DEV', blurb: 'Comunicación, colaboración, herramientas, mejora continua y objetivos del equipo.', thr: [9, 19] },
  COD: { name: 'Codificación', agent: 'DEV', blurb: 'Control de versiones, desarrollo seguro y corrección de incidentes.', thr: [3, 6] },
  CON: { name: 'Construcción', agent: 'DEV', blurb: 'Compilar y empaquetar de forma repetible, sin pasos manuales.', thr: [2, 4] },
  PRU: { name: 'Pruebas', agent: 'DEV', blurb: 'Calidad del código, automatización y pruebas continuas, de seguridad y de rendimiento.', thr: [6, 12] },
  LIB: { name: 'Liberación', agent: 'OPS', blurb: 'Integración continua para liberar con confianza.', thr: [1, 2] },
  DES: { name: 'Despliegue', agent: 'OPS', blurb: 'Llevar los cambios a producción de forma automática y segura.', thr: [2, 4] },
  OPE: { name: 'Operación', agent: 'OPS', blurb: 'Infraestructura, secretos, accesos, escalado y entornos de prueba.', thr: [6, 12] },
  MON: { name: 'Monitoreo', agent: 'OPS', blurb: 'Observar, alertar, auditar y devolver aprendizajes al plan.', thr: [9, 19] },
}

export const PHASES: Phase[] = RAW.map((p) => {
  const m = META[p.id]
  const questions: Question[] = []
  const practices: Practice[] = []
  p.groups.forEach((g) => {
    const t = T[g.name] ?? { tip: 'Revise cómo está esta práctica en su equipo y acuerde un primer paso concreto.' }
    const ids = g.qs.map((x) => `${p.id}-${String(x.n).padStart(2, '0')}`)
    practices.push({ id: ids[0], phase: p.id as PhaseId, name: g.name, tip: t.tip, stack: t.stack, qids: ids })
    g.qs.forEach((x, i) => questions.push({ id: ids[i], phase: p.id as PhaseId, group: g.name, practice: g.name, text: x.t, type: x.k, tip: t.tip, stack: i === 0 ? t.stack : undefined }))
  })
  return { id: p.id as PhaseId, name: m.name, agent: m.agent, blurb: m.blurb, max: questions.length, thr: m.thr, questions, practices }
})

export const PCOL: Record<PhaseId, { c: string; d: string; t: string }> = {
  PLA: { c: '#7c3aed', d: '#5b21b6', t: '#f5f0ff' },
  COD: { c: '#2563eb', d: '#1d4ed8', t: '#eff6ff' },
  CON: { c: '#0891b2', d: '#0e7490', t: '#ecfeff' },
  PRU: { c: '#16a34a', d: '#15803d', t: '#f0fdf4' },
  LIB: { c: '#ca8a04', d: '#a16207', t: '#fefce8' },
  DES: { c: '#ea580c', d: '#c2410c', t: '#fff7ed' },
  OPE: { c: '#e11d48', d: '#be123c', t: '#fff1f2' },
  MON: { c: '#c026d3', d: '#a21caf', t: '#fdf4ff' },
}


export const ALL_QUESTIONS = PHASES.flatMap((p) => p.questions)
export const ALL_PRACTICES = PHASES.flatMap((p) => p.practices)
export const phaseOf = (id: PhaseId) => PHASES.find((p) => p.id === id)!
export const questionById = (id: string) => ALL_QUESTIONS.find((x) => x.id === id)!
export const practiceOf = (id: string) => ALL_PRACTICES.find((x) => x.id === id || x.qids.includes(id))!

/** Puntaje binario: Sí = 1; escala 4 o 5 = 1. */
export const norm = (qu: Question, v: number) => (qu.type === 'yn' ? (v >= 1 ? 1 : 0) : v >= 4 ? 1 : 0)

export interface PhaseScore { pct: number; level: Level; score: number; max: number }
export const levelFor = (p: PhaseId, score: number): Level => { const [b, i] = phaseOf(p).thr; return score <= b ? 'Básico' : score <= i ? 'Intermedio' : 'Avanzado' }
/** Porcentaje de adopción desde el que la fase es Avanzada. */
export const targetPct = (p: PhaseId) => Math.round(((phaseOf(p).thr[1] + 1) / phaseOf(p).max) * 100)

export function computeScores(answers: Record<string, number>, phases: PhaseId[]) {
  const out: Partial<Record<PhaseId, PhaseScore>> = {}
  for (const id of phases) {
    const ph = phaseOf(id)
    const score = ph.questions.reduce((a, x) => a + (answers[x.id] === undefined ? 0 : norm(x, answers[x.id])), 0)
    out[id] = { score, max: ph.max, pct: Math.round((score / ph.max) * 100), level: levelFor(id, score) }
  }
  return out
}

/** Puntaje de una práctica (categoría) y su nivel: en grupos de 3, 3 = Avanzado, 2 = Intermedio, 0–1 = Básico. */
export function practiceScore(pr: Practice, answers: Record<string, number>) {
  const answered = pr.qids.filter((id) => answers[id] !== undefined).length
  const score = pr.qids.reduce((a, id) => a + (answers[id] === undefined ? 0 : norm(questionById(id), answers[id])), 0)
  const max = pr.qids.length, pct = (score / max) * 100
  const level: Level = pct <= 34 ? 'Básico' : pct >= 83 ? 'Avanzado' : 'Intermedio'
  return { score, max, answered, level }
}
export const phaseRanges = (p: PhaseId) => { const { thr, max } = phaseOf(p); return `Básico 0–${thr[0]} · Intermedio ${thr[0] + 1}–${thr[1]} · Avanzado ${thr[1] + 1}–${max}` }

export const LEVEL_STYLE: Record<Level, { bar: string; chip: string }> = {
  Básico: { bar: '#f97316', chip: 'bg-orange-50 text-orange-800 border-orange-200' },
  Intermedio: { bar: '#2563eb', chip: 'bg-blue-50 text-blue-800 border-blue-200' },
  Avanzado: { bar: '#7c3aed', chip: 'bg-violet-50 text-violet-800 border-violet-200' },
}

export const DOC_TYPES = ['Guía metodológica', 'Estándar', 'Artículo científico', 'Manual técnico']
