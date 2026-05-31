import { atom } from "jotai";

// 키워드 블라인드 전역 토글
export const blindModeAtom = atom<boolean>(false);

// 현재 선택된 토픽
export const selectedTopicAtom = atom<string | null>(null);

// 퀴즈 패널 표시 여부
export const quizPanelOpenAtom = atom<boolean>(false);

// Gemini 분석 패널 표시 여부
export const analysisPanelOpenAtom = atom<boolean>(false);

// 에디터 저장 상태
export const editorDirtyAtom = atom<boolean>(false);
