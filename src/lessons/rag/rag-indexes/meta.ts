import type { LessonMeta } from '../../registry'

const meta: LessonMeta = {
  sections: [
    { id: 'exact', title: 'Exact search compares everything' },
    { id: 'hnsw', title: 'HNSW walks a layered graph' },
    { id: 'ivf', title: 'IVF looks only in the nearest groups' },
    { id: 'quantize', title: 'Quantization makes vectors smaller' },
    { id: 'filter', title: 'Filters can leave you with nothing' },
    { id: 'choose', title: 'Which index should you use?' },
  ],
}

export default meta
