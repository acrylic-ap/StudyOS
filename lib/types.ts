export interface SubjectDoc {
  id: string;
  enabled: boolean;
  order: number;
}

export interface TopicDoc {
  id: string;
  subjectId: string;
  title: string;
  parentId: string | null;
  order: number;
  createdAt: number;
}

export interface NoteDoc {
  topicId: string;
  subjectId: string;
  content: object;   // tiptap JSON
  updatedAt: number;
}

export interface VocabEntry {
  id: string;
  word: string;
  meaning: string;
  example: string;
  usage: string;
  createdAt: number;
}
