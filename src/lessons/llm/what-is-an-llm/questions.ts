import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'output',
    prompt: 'What does one run of an LLM give you?',
    options: [
      { text: 'A complete sentence', why: 'A sentence takes many runs, one for each token.' },
      {
        text: 'A probability for every token it knows',
        why: 'One pass scores the whole vocabulary. Separate code picks one token and runs the model again.',
      },
      {
        text: 'The closest matching document from its training data',
        why: 'The model holds learned numbers, not documents it could look up.',
      },
    ],
    answer: 1,
    section: 'next-token',
  },
  {
    id: 'correction',
    prompt:
      'You correct a model during a chat, and it gets the fact right for the rest of the chat. What happens in a new chat?',
    options: [
      {
        text: 'It has learned the correction, because its weights were updated',
        why: 'Weights stay fixed while the model is used. The correction was only in the prompt.',
      },
      {
        text: 'It is likely to make the same mistake again',
        why: 'The correction lived in the text that was resent each turn. A new chat starts without it, unless the app stored it.',
      },
      {
        text: 'It refuses to answer, because the two facts conflict',
        why: 'It has no record of the earlier chat, so there is nothing to conflict with.',
      },
    ],
    answer: 1,
    section: 'file',
  },
  {
    id: 'size',
    prompt: 'You want to run a 70-billion-parameter model on one 80 GB GPU. Which setting can fit?',
    options: [
      {
        text: '8 bits per number',
        why: '70 billion × 1 byte is 70 GB. It fits, with about 10 GB left for conversations.',
      },
      { text: '16 bits per number', why: '70 billion × 2 bytes is 140 GB, so you would need two GPUs.' },
      { text: '32 bits per number', why: '70 billion × 4 bytes is 280 GB.' },
    ],
    answer: 0,
    section: 'file',
  },
  {
    id: 'base-model',
    prompt:
      'You download a base model and send it “List three uses for Redis”. It replies with “List three uses for Kafka. List three uses for…”. Why?',
    options: [
      {
        text: 'The download is damaged',
        why: 'This is normal behaviour for a base model.',
      },
      {
        text: 'It has never seen anything about Redis',
        why: 'It very likely has. The problem is the format of the reply, not the knowledge.',
      },
      {
        text: 'It continues the text, and a list of exercises is a plausible continuation',
        why: 'A base model predicts documents. Training on conversations is what turns that into answering.',
      },
    ],
    answer: 2,
    section: 'assistant',
  },
  {
    id: 'memory',
    prompt: 'A chat app greets you by name in a brand new conversation. What must have happened?',
    options: [
      {
        text: 'The app stored your name and added it to the prompt',
        why: 'The model sees only what is sent with each request, so the memory is in the software around it.',
      },
      {
        text: 'The model saved your name in its weights',
        why: 'All users share the same fixed weights.',
      },
      {
        text: 'The model recognised your writing style',
        why: 'Even if it could guess who writes like you, it has no record of past chats to connect that with.',
      },
    ],
    answer: 0,
    section: 'system',
  },
  {
    id: 'family',
    prompt: 'Which of these is machine learning but not deep learning?',
    options: [
      { text: 'A route planner that searches a road map', why: 'It follows a written algorithm and learns nothing from data.' },
      { text: 'A model that turns speech into text', why: 'Modern speech recognition uses neural networks, so it is deep learning.' },
      {
        text: 'A decision tree trained on past loan repayments',
        why: 'It learns from examples but has no neural network.',
      },
    ],
    answer: 2,
    section: 'family',
  },
]
