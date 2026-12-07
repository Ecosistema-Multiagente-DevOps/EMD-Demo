import { describe, expect, it } from 'vitest'
import { RAW } from '@/mock/instrument'
import { PHASES } from '@/domain/data'

describe('mock instrument (EMA-CAR)', () => {
  it('conserva la estructura RAW de 8 fases', () => {
    expect(RAW).toHaveLength(8)
    expect(RAW.map((p) => p.id)).toEqual(['PLA', 'COD', 'CON', 'PRU', 'LIB', 'DES', 'OPE', 'MON'])
  })

  it('deriva el mismo número de preguntas que PHASES', () => {
    const rawCount = RAW.reduce((n, p) => n + p.groups.reduce((g, gr) => g + gr.qs.length, 0), 0)
    const derivedCount = PHASES.reduce((n, p) => n + p.questions.length, 0)
    expect(derivedCount).toBe(rawCount)
  })
})