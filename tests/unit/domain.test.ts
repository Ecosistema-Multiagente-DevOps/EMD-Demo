import { describe, expect, it } from 'vitest'
import {
  ALL_QUESTIONS,
  computeScores,
  norm,
  PHASES,
  phaseOf,
  practiceOf,
  practiceScore,
  questionById,
  type PhaseId,
} from '@/domain/data'

describe('instrumento de dominio', () => {
  it('expone las 8 fases DevOps', () => {
    expect(PHASES).toHaveLength(8)
    expect(PHASES.map((p) => p.id)).toEqual(['PLA', 'COD', 'CON', 'PRU', 'LIB', 'DES', 'OPE', 'MON'])
  })

  it('normaliza respuestas sí/no y escala igual que el instrumento', () => {
    const yn = ALL_QUESTIONS.find((q) => q.type === 'yn')!
    const scale = ALL_QUESTIONS.find((q) => q.type === 'scale')!
    expect(norm(yn, 1)).toBe(1)
    expect(norm(yn, 0)).toBe(0)
    expect(norm(scale, 4)).toBe(1)
    expect(norm(scale, 3)).toBe(0)
  })

  it('calcula puntajes por fase a partir de respuestas', () => {
    const phase: PhaseId = 'LIB'
    const ph = phaseOf(phase)
    const answers: Record<string, number> = {}
    ph.questions.forEach((q) => {
      answers[q.id] = q.type === 'yn' ? 1 : 5
    })
    const scores = computeScores(answers, [phase])
    expect(scores.LIB!.score).toBe(ph.max)
    expect(scores.LIB!.pct).toBe(100)
  })

  it('resuelve prácticas y preguntas por id', () => {
    const q = questionById('PLA-01')
    expect(q.phase).toBe('PLA')
    const pr = practiceOf('PLA-01')
    const result = practiceScore(pr, { 'PLA-01': 5, 'PLA-02': 1, 'PLA-03': 0 })
    expect(result.level).toBe('Intermedio')
  })
})