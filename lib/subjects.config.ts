export type SubjectId =
  | "electric-basics"
  | "circuit"
  | "arduino"
  | "ai"
  | "web-programming"
  | "ict"
  | "toeic"
  | "digital-engineering";

export type SubjectVariant = "default" | "circuit" | "arduino" | "web" | "toeic";

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  shortName: string;
  variant: SubjectVariant;
  color: string;        // tailwind color class
  icon: string;         // emoji fallback
  quizPromptHint: string;
  analysisPromptHint: string;
  defaultTopics: string[];
  enabled: boolean;
}

export const SUBJECT_CONFIGS: SubjectConfig[] = [
  {
    id: "electric-basics",
    name: "전기전자기초",
    shortName: "전기전자",
    variant: "circuit",
    color: "yellow",
    icon: "⚡",
    quizPromptHint: "전압, 전류, 저항, 옴의 법칙, 회로 계산 위주로",
    analysisPromptHint: "전기전자 기초 과목",
    defaultTopics: ["직류회로", "교류회로", "옴의 법칙", "키르히호프 법칙", "커패시터/인덕터"],
    enabled: true,
  },
  {
    id: "circuit",
    name: "기초전자회로",
    shortName: "전자회로",
    variant: "circuit",
    color: "orange",
    icon: "🔌",
    quizPromptHint: "다이오드, 트랜지스터, 증폭기, 연산증폭기 동작 원리 위주로",
    analysisPromptHint: "기초전자회로 과목",
    defaultTopics: ["다이오드", "BJT", "FET", "연산증폭기", "필터"],
    enabled: true,
  },
  {
    id: "arduino",
    name: "아두이노",
    shortName: "아두이노",
    variant: "arduino",
    color: "teal",
    icon: "🤖",
    quizPromptHint: "핀 번호, 함수 역할, 코드 동작 예측, 센서 연결 방법 위주로",
    analysisPromptHint: "아두이노 프로그래밍 과목",
    defaultTopics: ["디지털 I/O", "아날로그 I/O", "시리얼 통신", "센서", "라이브러리", "프로젝트"],
    enabled: true,
  },
  {
    id: "ai",
    name: "AI",
    shortName: "AI",
    variant: "default",
    color: "purple",
    icon: "🧠",
    quizPromptHint: "머신러닝 개념, 알고리즘 특징, 용어 정의 위주로",
    analysisPromptHint: "AI 및 머신러닝 과목",
    defaultTopics: ["머신러닝 기초", "딥러닝", "자연어처리", "컴퓨터비전", "강화학습"],
    enabled: true,
  },
  {
    id: "web-programming",
    name: "웹 프로그래밍",
    shortName: "웹 프로그래밍",
    variant: "web",
    color: "blue",
    icon: "🌐",
    quizPromptHint: "HTML/CSS/JS 문법, DOM 조작, 이벤트 처리 위주로",
    analysisPromptHint: "웹 프로그래밍 과목",
    defaultTopics: ["HTML", "CSS", "JavaScript", "DOM", "이벤트", "비동기"],
    enabled: true,
  },
  {
    id: "ict",
    name: "정보통신공학",
    shortName: "정통공",
    variant: "default",
    color: "green",
    icon: "📡",
    quizPromptHint: "프로토콜, OSI 7계층, 변조 방식, 네트워크 개념 위주로",
    analysisPromptHint: "정보통신공학 과목",
    defaultTopics: ["OSI 모델", "TCP/IP", "변조/복조", "무선통신", "오류제어"],
    enabled: true,
  },
  {
    id: "toeic",
    name: "토익",
    shortName: "토익",
    variant: "toeic",
    color: "red",
    icon: "📝",
    quizPromptHint: "빈칸 채우기, 문법 오류 찾기, 동의어 선택 형식으로",
    analysisPromptHint: "토익 영어 시험 준비",
    defaultTopics: ["Part 5 - 문법", "Part 6 - 문맥", "Part 7 - 독해", "어휘"],
    enabled: true,
  },
  {
    id: "digital-engineering",
    name: "디지털공학",
    shortName: "디지털공학",
    variant: "circuit",
    color: "indigo",
    icon: "💻",
    quizPromptHint: "논리게이트, 불 대수, 플립플롭, 카르노맵 위주로",
    analysisPromptHint: "디지털공학 과목",
    defaultTopics: ["수 체계", "논리게이트", "불 대수", "조합논리", "순서논리", "플립플롭"],
    enabled: true,
  },
];

export function getSubjectConfig(id: string): SubjectConfig | undefined {
  return SUBJECT_CONFIGS.find((s) => s.id === id);
}

export const COLOR_MAP: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  yellow:  { bg: "bg-yellow-500/10",  text: "text-yellow-400",  border: "border-yellow-500/30",  glow: "shadow-yellow-500/20"  },
  orange:  { bg: "bg-orange-500/10",  text: "text-orange-400",  border: "border-orange-500/30",  glow: "shadow-orange-500/20"  },
  teal:    { bg: "bg-teal-500/10",    text: "text-teal-400",    border: "border-teal-500/30",    glow: "shadow-teal-500/20"    },
  purple:  { bg: "bg-purple-500/10",  text: "text-purple-400",  border: "border-purple-500/30",  glow: "shadow-purple-500/20"  },
  blue:    { bg: "bg-blue-500/10",    text: "text-blue-400",    border: "border-blue-500/30",    glow: "shadow-blue-500/20"    },
  green:   { bg: "bg-green-500/10",   text: "text-green-400",   border: "border-green-500/30",   glow: "shadow-green-500/20"   },
  red:     { bg: "bg-red-500/10",     text: "text-red-400",     border: "border-red-500/30",     glow: "shadow-red-500/20"     },
  indigo:  { bg: "bg-indigo-500/10",  text: "text-indigo-400",  border: "border-indigo-500/30",  glow: "shadow-indigo-500/20"  },
};
