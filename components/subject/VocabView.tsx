"use client";
import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, BookOpen } from "lucide-react";
import { useVocab } from "@/hooks/useVocab";
import { VocabEntry } from "@/lib/types";

interface VocabViewProps {
  topicId: string;
}

export function VocabView({ topicId }: VocabViewProps) {
  const { entries, isLoading, addEntry, deleteEntry } = useVocab(topicId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ word: "", meaning: "", example: "", usage: "" });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [flipMode, setFlipMode] = useState(false);

  const handleAdd = () => {
    if (!form.word.trim() || !form.meaning.trim()) return;
    addEntry(form);
    setForm({ word: "", meaning: "", example: "", usage: "" });
    setShowForm(false);
  };

  if (isLoading) return <div className="text-white/30 text-sm p-4">불러오는 중...</div>;

  return (
    <div className="p-4 space-y-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-red-400" />
          <span className="text-sm font-medium text-white/80">단어장</span>
          <span className="text-xs text-white/30">{entries.length}개</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFlipMode((v) => !v)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              flipMode ? "bg-red-500/20 text-red-300" : "bg-white/10 text-white/50 hover:text-white"
            }`}
          >
            {flipMode ? "뜻 숨김 ON" : "뜻 숨김 OFF"}
          </button>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors"
          >
            <Plus size={12} /> 단어 추가
          </button>
        </div>
      </div>

      {/* 추가 폼 */}
      {showForm && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
          <input
            placeholder="단어 (영어)"
            value={form.word}
            onChange={(e) => setForm((f) => ({ ...f, word: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/30"
          />
          <input
            placeholder="뜻 (한국어)"
            value={form.meaning}
            onChange={(e) => setForm((f) => ({ ...f, meaning: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/30"
          />
          <input
            placeholder="예문"
            value={form.example}
            onChange={(e) => setForm((f) => ({ ...f, example: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/30"
          />
          <input
            placeholder="쓰임새 / 뉘앙스"
            value={form.usage}
            onChange={(e) => setForm((f) => ({ ...f, usage: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/30"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="px-3 py-1.5 text-xs rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 transition-colors"
            >
              추가
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg bg-white/10 hover:bg-white/20 text-white/50 transition-colors"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {/* 단어 카드 목록 */}
      <div className="space-y-2">
        {entries.map((entry) => (
          <VocabCard
            key={entry.id}
            entry={entry}
            flipMode={flipMode}
            expanded={expandedId === entry.id}
            onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
            onDelete={() => deleteEntry(entry.id)}
          />
        ))}
        {entries.length === 0 && (
          <div className="text-center py-8 text-white/30 text-sm">
            아직 단어가 없어요. 단어를 추가해보세요!
          </div>
        )}
      </div>
    </div>
  );
}

function VocabCard({
  entry, flipMode, expanded, onToggle, onDelete,
}: {
  entry: VocabEntry;
  flipMode: boolean;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <span className="text-base font-semibold text-white">{entry.word}</span>
          {!flipMode && (
            <span className="text-sm text-white/50">— {entry.meaning}</span>
          )}
          {flipMode && !expanded && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400/50 border border-red-500/20">
              ?
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1 rounded hover:bg-red-500/20 text-white/20 hover:text-red-400 transition-colors"
          >
            <Trash2 size={12} />
          </button>
          {expanded ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3 pt-1 border-t border-white/10 space-y-2">
          {flipMode && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/30">뜻</span>
              <span className="text-sm text-white/80">{entry.meaning}</span>
            </div>
          )}
          {entry.example && (
            <div>
              <span className="text-xs text-white/30 block mb-0.5">예문</span>
              <p className="text-sm text-white/60 italic">{entry.example}</p>
            </div>
          )}
          {entry.usage && (
            <div>
              <span className="text-xs text-white/30 block mb-0.5">쓰임새</span>
              <p className="text-sm text-white/60">{entry.usage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
