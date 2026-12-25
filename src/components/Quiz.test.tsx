import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QUESTIONS } from '../lessons/attention/questions'
import { Quiz, type QuizQuestion } from './Quiz'

afterEach(cleanup)

const question = (id: string, answer: number): QuizQuestion => ({
  id,
  prompt: `Prompt ${id}`,
  options: [
    { text: `${id} first`, why: `${id} first reason` },
    { text: `${id} second`, why: `${id} second reason` },
  ],
  answer,
  review: { href: '#/x', title: 'Section' },
})

describe('Quiz', () => {
  it('locks the first answer, explains it, and reports the score once', async () => {
    const user = userEvent.setup()
    const onFinish = vi.fn()
    render(<Quiz questions={[question('a', 0), question('b', 1)]} onFinish={onFinish} />)

    await user.click(screen.getByRole('button', { name: 'a second' }))
    await user.click(screen.getByRole('button', { name: /a first/ }))
    expect(screen.getByText('a second reason')).toBeTruthy()
    expect(screen.getByText(/a first reason/)).toBeTruthy()
    expect(screen.getByRole('link', { name: /Review/ })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Next question' }))
    await user.click(screen.getByRole('button', { name: 'b second' }))
    await user.click(screen.getByRole('button', { name: 'See your score' }))

    expect(onFinish).toHaveBeenCalledExactlyOnceWith({ score: 1, total: 2, missed: ['a'] })
    expect(screen.getByRole('heading', { name: 'You got 1 of 2' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Retake the quiz' }))
    expect(screen.getByRole('heading', { name: 'Prompt a' })).toBeTruthy()
  })
})

describe('attention questions', () => {
  it('have unique ids and a valid answer', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length)
    for (const q of QUESTIONS) expect(q.options[q.answer]).toBeDefined()
  })
})
