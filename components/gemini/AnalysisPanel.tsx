"use client";
import { useRef } from "react";
import { useAtom } from "jotai";
import { X, Upload, Copy, RotateCcw, FileText, Sparkles } from "lucide-react";
import { analysisPanelOpenAtom } from "@/atoms/editorAtoms";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AnalysisPanelProps {
  result: string;
  isLoading: boolean;
  error: string | null;
  onAnalyze: (file: File) => void;
  onClear: () => void;
  acceptedTypes?: string;
}

export function AnalysisPanel({
  result, isLoading, error, onAnalyze, onClear, acceptedTypes = ".pdf,.png,.jpg,.jpeg,.txt,.md",
}: AnalysisPanelProps) {
  const [open, setOpen] = useAtom(analysisPanelOpenAtom);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onAnalyze(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) onAnalyze(file);
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
  };

  if (!open) return null;

  return (
    <div className="flex flex-col h-full border-l border-white/10 bg-black/20">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-cyan-400" />
          <span className="text-sm font-medium text-white/80">Gemini 분석</span>
        </div>
        <div className="flex items-center gap-2">
          {result && (
            <>
              <button onClick={copyResult} className="flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors">
                <Copy size={12} /> 복사
              </button>
              <button onClick={onClear} className="flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors">
                <RotateCcw size={12} /> 초기화
              </button>
            </>
          )}
          <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white/70 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* 업로드 영역 */}
      {!result && !isLoading && (
        <div
          className="m-4 border-2 border-dashed border-white/20 rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-white/40 transition-colors"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={24} className="text-white/30" />
          <div className="text-center">
            <p className="text-sm text-white/50">파일을 드래그하거나 클릭해서 업로드</p>
            <p className="text-xs text-white/30 mt-1">PDF, 이미지, 텍스트 파일 지원</p>
          </div>
          <input ref={fileRef} type="file" accept={acceptedTypes} onChange={handleFile} className="hidden" />
        </div>
      )}

      {/* 로딩 */}
      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white/40">
            <Sparkles size={24} className="mx-auto mb-3 animate-pulse text-cyan-400" />
            <p className="text-sm">Gemini가 분석 중...</p>
          </div>
        </div>
      )}

      {/* 에러 */}
      {error && (
        <div className="mx-4 mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* 결과 */}
      {result && (
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
            <FileText size={14} className="text-cyan-400" />
            <span className="text-xs text-white/50">분석 결과 — 아래 내용을 참고해 직접 필기하세요</span>
          </div>
          <div className="prose prose-invert prose-sm max-w-none text-white/70 text-xs leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
            >
              <Upload size={12} /> 다른 파일 분석
            </button>
            <input ref={fileRef} type="file" accept={acceptedTypes} onChange={handleFile} className="hidden" />
          </div>
        </div>
      )}
    </div>
  );
}
