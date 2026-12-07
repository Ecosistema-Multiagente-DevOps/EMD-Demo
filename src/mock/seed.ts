import { ALL_PRACTICES, ALL_QUESTIONS, computeScores, practiceScore, type PhaseId } from '@/domain/data'
import type { Assessment, Chat, DB, KDoc, Org, PlanItem, User } from '@/store/types'
import { ALL_PHASES, AVATAR_COLORS, uid } from '@/store/types'

const prefs = () => ({ notify: true, motion: true, tips: true })
const nu = (name: string, email: string, password: string, over: Partial<User> = {}): User => ({
  name,
  email,
  password,
  orgIds: [],
  activeOrg: null,
  status: 'activo',
  lastSeen: new Date().toISOString(),
  color: AVATAR_COLORS[name.length % AVATAR_COLORS.length],
  title: '',
  prefs: prefs(),
  ...over,
})

/** Datos de demostración iniciales (localStorage). */
export function createSeedDatabase(): DB {
  const mk = (by: string, bias: number, date: string, phases: PhaseId[]): Assessment => {
    const answers: Record<string, number> = {}
    ALL_QUESTIONS.filter((x) => phases.includes(x.phase)).forEach((x, i) => {
      const r = (i * 7 + 3 + bias * 2) % 5
      answers[x.id] = x.type === 'yn' ? (r < 2 - Math.min(bias, 1) ? 0 : 1) : Math.max(1, Math.min(5, r + 1 + bias))
    })
    return {
      id: uid(),
      date,
      by,
      phases,
      answers,
      stack: { 'PLA-13': 'Trello', 'COD-01': 'GitHub', 'CON-01': 'GitHub Actions' },
      scores: computeScores(answers, phases),
    }
  }
  const a1 = mk('Camila Restrepo', 0, '2026-02-10T10:00:00.000Z', ALL_PHASES)
  const a2 = mk('Camila Restrepo', 1, '2026-04-22T15:30:00.000Z', ALL_PHASES)
  const a3 = mk('Laura Ortiz', 2, '2026-05-12T09:10:00.000Z', ['PLA', 'COD', 'CON', 'PRU'])
  const weak = ALL_PRACTICES.filter((x) => practiceScore(x, a2.answers).level === 'Básico').slice(0, 7)
  const plan: PlanItem[] = weak.map((x, i) => ({
    id: uid(),
    qid: x.id,
    phase: x.phase,
    status: i < 1 ? 'hecha' : i < 4 ? 'en curso' : 'pendiente',
    owner: ['Camila', 'Laura', 'Julián'][i % 3],
    due: `2026-0${6 + (i % 3)}-1${i}`,
    tool: a2.stack[x.id] ?? '',
  }))
  const d = '2026-05-10T12:00:00.000Z'
  const o1: Org = {
    id: 'o1',
    name: 'Taller Andino Software',
    sector: 'Desarrollo de software a la medida',
    size: '6 a 15 personas',
    members: [
      { id: uid(), name: 'Camila Restrepo', email: 'lider@emd.co', role: 'orgadmin', phases: ALL_PHASES, status: 'activo' },
      { id: uid(), name: 'Laura Ortiz', email: 'laura@emd.co', role: 'colaborador', phases: ['PLA', 'COD', 'CON', 'PRU'], status: 'activo' },
      { id: uid(), name: 'Julián Mora', email: 'julian@emd.co', role: 'colaborador', phases: ['LIB', 'DES', 'OPE', 'MON'], status: 'activo' },
      { id: 'inv-mateo', name: 'Mateo Ríos', email: 'mateo@tallerandino.co', role: 'colaborador', phases: ['PRU', 'LIB'], status: 'pendiente' },
    ],
    assessments: [a1, a2, a3],
    plan,
    stack: {
      'PLA-13': { adopted: { tool: 'Trello', by: 'Camila Restrepo', how: 'caracterización', date: d }, proposals: [] },
      'COD-01': { adopted: { tool: 'GitHub', by: 'Camila Restrepo', how: 'caracterización', date: d }, proposals: [] },
      'CON-01': { adopted: { tool: 'GitHub Actions', by: 'Laura Ortiz', how: 'votación', date: d }, proposals: [] },
      'PRU-04': {
        proposals: [
          { id: uid(), tool: 'pytest', by: 'Laura Ortiz', note: 'Ya lo usamos en dos proyectos.', votes: ['laura@emd.co'] },
          { id: uid(), tool: 'Jest', by: 'Camila Restrepo', note: 'Para el front.', votes: [] },
        ],
      },
      'OPE-01': {
        proposals: [{ id: uid(), tool: 'Terraform', by: 'Julián Mora', note: 'Estándar de la industria.', votes: ['julian@emd.co', 'lider@emd.co'] }],
      },
    },
    drafts: {},
    ctx: { kind: 'Aplicaciones web a la medida', lang: 'Python, TypeScript', hosting: 'AWS (EC2 + S3)', notes: 'Equipo de 8 personas, entregas quincenales.' },
    activity: [
      { id: uid(), kind: 'diag', text: 'Laura Ortiz envió la caracterización de Plan a Pruebas', by: 'Laura Ortiz', date: '2026-05-12T09:10:00.000Z' },
      { id: uid(), kind: 'stack', text: 'GitHub Actions fue adoptada por votación para CON-01', by: 'Laura Ortiz', date: '2026-05-11T16:00:00.000Z' },
      { id: uid(), kind: 'team', text: 'Se invitó a Mateo Ríos al equipo', by: 'Camila Restrepo', date: '2026-05-09T11:00:00.000Z' },
      { id: uid(), kind: 'plan', text: 'Se completó la acción COD-01', by: 'Camila Restrepo', date: '2026-05-04T14:00:00.000Z' },
    ],
  }
  const o2: Org = {
    id: 'o2',
    name: 'Estudio Pixel Labs',
    sector: 'Producto digital',
    size: '1 a 5 personas',
    members: [
      { id: uid(), name: 'Andrés Valencia', email: 'andres@emd.co', role: 'orgadmin', phases: ALL_PHASES, status: 'activo' },
      { id: uid(), name: 'Camila Restrepo', email: 'lider@emd.co', role: 'colaborador', phases: ['PLA', 'COD'], status: 'activo' },
    ],
    assessments: [],
    plan: [],
    stack: {},
    drafts: {},
    ctx: { kind: '', lang: '', hosting: '', notes: '' },
    activity: [],
  }
  const docs: KDoc[] = [
    { id: uid(), name: 'Guía metodológica DevOps para EMP v2', type: 'Guía metodológica', collection: 'Guías', chunks: 214, status: 'indexado', date: '2026-03-01', owner: 'Sofía Mejía', version: '2.0' },
    { id: uid(), name: 'ISO/IEC TR 29110-5-6-3:2019 (resumen)', type: 'Estándar', collection: 'Estándares', chunks: 96, status: 'indexado', date: '2026-03-04', owner: 'Sofía Mejía', version: '2019' },
    { id: uid(), name: 'Prácticas de entrega continua en entidades pequeñas', type: 'Artículo científico', collection: 'Literatura', chunks: 58, status: 'indexado', date: '2026-03-20', owner: 'Sofía Mejía', version: '1.1' },
    { id: uid(), name: 'Manual de despliegue con Docker Compose', type: 'Manual técnico', collection: 'Operaciones', chunks: 41, status: 'procesando', date: '2026-05-06', owner: 'Sofía Mejía', version: '1.0' },
    { id: uid(), name: 'Plantilla de runbooks (borrador)', type: 'Manual técnico', collection: 'Operaciones', chunks: 0, status: 'error', date: '2026-05-07', owner: 'Sofía Mejía', version: '0.3' },
  ]
  const ago = (h: number) => new Date(Date.now() - h * 3600000).toISOString()
  const users: User[] = [
    nu('Sofía Mejía', 'admin@emd.co', 'Admin#2024x', { system: true, title: 'Administración de plataforma', lastSeen: ago(0) }),
    nu('Camila Restrepo', 'lider@emd.co', 'Lider#2024x', { orgIds: ['o1', 'o2'], activeOrg: 'o1', title: 'Líder de ingeniería', color: '#7c3aed', lastSeen: ago(1) }),
    nu('Laura Ortiz', 'laura@emd.co', 'Colab#2024x', { orgIds: ['o1'], activeOrg: 'o1', title: 'Desarrolladora', color: '#ea580c', lastSeen: ago(3) }),
    nu('Julián Mora', 'julian@emd.co', 'Colab#2024y', { orgIds: ['o1'], activeOrg: 'o1', title: 'DevOps', color: '#0891b2', lastSeen: ago(26) }),
    nu('Andrés Valencia', 'andres@emd.co', 'Lider#2024y', { orgIds: ['o2'], activeOrg: 'o2', title: 'Fundador', color: '#2563eb', lastSeen: ago(5) }),
    nu('Usuario Nuevo', 'nuevo@emd.co', 'Nuevo#2024x', { color: '#16a34a', lastSeen: ago(72) }),
    nu('Marta Quintero', 'marta@ejemplo.co', 'Marta#2024x', { status: 'suspendido', lastSeen: ago(500), color: '#e11d48' }),
  ]
  const chats: Chat[] = [
    {
      id: uid(),
      name: 'Integración continua del equipo',
      phase: 'CON',
      updated: '2026-05-02T09:00:00.000Z',
      messages: [
        {
          id: uid(),
          role: 'agent',
          agent: 'DEV',
          text: 'Hola, soy el Agente DEV. Vi que en Construcción su práctica más baja es la integración continua. ¿Quiere empezar por un pipeline mínimo?',
        },
      ],
    },
  ]
  return {
    users,
    session: null,
    orgs: { o1, o2 },
    userData: { 'lider@emd.co': { chats, read: [] } },
    docs,
    rag: { chunk: 512, overlap: 64, topK: 5, rerank: true, hybrid: 60 },
  }
}

export const makeUser = nu