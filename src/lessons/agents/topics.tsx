import type { DrillTopic } from '../../components/drill/DrillDown'
export function topicFor(key: string): DrillTopic | undefined { return { title: key, content: key } }
