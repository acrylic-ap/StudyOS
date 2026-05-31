"use client";
import { useState } from "react";
import { useAtom } from "jotai";
import { X, RefreshCw, ChevronDown, ChevronUp, Lightbulb, Brain } from "lucide-react";
import { quizPanelOpenAtom } from "@/atoms/editorAtoms";
import { QuizItem } from "@/lib/gemini";

interface QuizPanelProps {
  quizItems: QuizItem[];
  isLoading: boolean;
  onGenerate: () => void;
  subjectName: string;
}

export function QuizPanel({ quizItems, isLoading, onGenerate, subjectName }: QuizPanelProps) {
  const [open, setOpen] = useAtom(quizPanelOpenAtom);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [revealedHints, setRevealedHints] = useState<Set<number>>(new Set());

  const toggleAnswer = (i: number) => {
    setRevealedAnswers((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const toggleHint = (i: number) => {
    setRevealedHints((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const revealAll = () => setRevealedAnswers(new Set(quizItems.map((_, i) => i)));
  const hideAll = () => setRevealedAnswers(new Set());

  if (!open) return null;

  return (
    <div className="flex flex-col h-full border-l border-white/10 bg-black/20">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-purple-400" />
          <span className="text-sm font-medium text-white/80">퀴즈</span>
          {quizItems.length > 0 && (
            <span className="text-xs text-white/30">{quizItems.length}개</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {quizItems.length > 0 && (
            <>
              <button onClick={revealAll} className="text-xs text-white/40 hover:text-white/70 transition-colors">전체 공개</button>
              <button onClick={hideAll} className="text-xs text-white/40 hover:text-white/70 transition-colors">전체 숨김</button>
            </>
          )}
          <button
            onClick={onGenerate}
            disabled={isLoading}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={11} className={isLoading ? "animate-spin" : ""} />
            {isLoading ? "생성 중..." : "재생성"}
          </button>
          <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white/70 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* 퀴즈 목록 */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {isLoading && (
          <div className="flex items-center justify-center py-12 text-white/30 text-sm">
            <RefreshCw size={16} className="animate-spin mr-2" />
            {subjectName} 퀴즈 생성 중...
          </div>
        )}
        {!isLoading && quizItems.length === 0 && (
          <div className="text-center py-12 text-white/30 text-sm">
            <Brain size={32} className="mx-auto mb-3 opacity-30" />
            <p>필기 내용을 바탕으로</p>
            <p>퀴즈를 생성합니다</p>
          </div>
        )}
        {quizItems.map((item, i) => (
          <QuizCard
            key={i}
            item={item}
            index={i}
            revealed={revealedAnswers.has(i)}
            hintRevealed={revealedHints.has(i)}
            onToggleAnswer={() => toggleAnswer(i)}
            onToggleHint={() => toggleHint(i)}
          />
        ))}
      </div>
    </div>
  );
}

function QuizCard({
  item, index, revealed, hintRevealed, onToggleAnswer, onToggleHint,
}: {
  item: QuizItem;
  index: number;
  revealed: boolean;
  hintRevealed: boolean;
  onToggleAnswer: () => void;
  onToggleHint: () => void;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 overflow-hidden">
      <div className="px-3 py-2.5">
        <div className="flex items-start gap-2">
          <span className="text-xs text-white/30 mt-0.5 flex-shrink-0">Q{index + 1}.</span>
          <p className="text-sm text-white/80 leading-relaxed">{item.question}</p>
        </div>
      </div>

      <div className="border-t border-white/10 px-3 py-2">
        {item.hint && (
          <button
            onClick={onToggleHint}
            className="flex items-center gap-1 text-xs text-yellow-500/60 hover:text-yellow-400 transition-colors mb-2"
          >
            <Lightbulb size={11} />
            {hintRevealed ? item.hint : "힌트 보기"}
          </button>
        )}

        <button
          onClick={onToggleAnswer}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all ${
            revealed
              ? "bg-green-500/10 border border-green-500/20 text-green-300"
              : "bg-white/5 border border-white/10 text-white/30 hover:text-white/50"
          }`}
        >
          <span className={revealed ? "" : "blur-[4px] select-none"}>
            {item.answer}
          </span>
          {revealed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
    </div>
  );
}
