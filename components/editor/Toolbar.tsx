"use client";
import { Editor } from "@tiptap/react";
import { useAtom } from "jotai";
import { blindModeAtom } from "@/atoms/editorAtoms";
import {
  Bold, Italic, Strikethrough, Code, List, ListOrdered,
  Quote, Minus, Eye, EyeOff, Highlighter, AlignLeft,
  AlignCenter, AlignRight, Undo, Redo
} from "lucide-react";

interface ToolbarProps {
  editor: Editor | null;
  showLatex?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
}

const LATEX_SNIPPETS = [
  { label: "∑", latex: "\\sum_{i=0}^{n}" },
  { label: "∫", latex: "\\int_{a}^{b}" },
  { label: "√", latex: "\\sqrt{x}" },
  { label: "Ω", latex: "\\Omega" },
  { label: "π", latex: "\\pi" },
  { label: "α", latex: "\\alpha" },
  { label: "β", latex: "\\beta" },
  { label: "θ", latex: "\\theta" },
  { label: "∞", latex: "\\infty" },
  { label: "≠", latex: "\\neq" },
  { label: "≤", latex: "\\leq" },
  { label: "≥", latex: "\\geq" },
  { label: "V=IR", latex: "V = IR" },
  { label: "P=IV", latex: "P = IV" },
  { label: "f(t)", latex: "f(t) = A\\sin(\\omega t + \\phi)" },
];

export function Toolbar({ editor, showLatex = false, onSave, isSaving }: ToolbarProps) {
  const [blindMode, setBlindMode] = useAtom(blindModeAtom);

  if (!editor) return null;

  const btn = (active: boolean, onClick: () => void, icon: React.ReactNode, title: string) => (
    <button
      key={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active
          ? "bg-white/20 text-white"
          : "text-white/50 hover:text-white hover:bg-white/10"
      }`}
    >
      {icon}
    </button>
  );

  const insertLatex = (latex: string) => {
    editor.chain().focus().insertContent(`$${latex}$`).run();
  };

  return (
    <div className="flex flex-col gap-1 border-b border-white/10 pb-2 mb-2">
      <div className="flex flex-wrap items-center gap-0.5">
        {/* 텍스트 포맷 */}
        {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), <Bold size={14} />, "굵게")}
        {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), <Italic size={14} />, "기울임")}
        {btn(editor.isActive("strike"), () => editor.chain().focus().toggleStrike().run(), <Strikethrough size={14} />, "취소선")}
        {btn(editor.isActive("code"), () => editor.chain().focus().toggleCode().run(), <Code size={14} />, "인라인 코드")}
        {btn(editor.isActive("highlight"), () => editor.chain().focus().toggleHighlight().run(), <Highlighter size={14} />, "형광펜")}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* 정렬 */}
        {btn(editor.isActive({ textAlign: "left" }), () => editor.chain().focus().setTextAlign("left").run(), <AlignLeft size={14} />, "왼쪽 정렬")}
        {btn(editor.isActive({ textAlign: "center" }), () => editor.chain().focus().setTextAlign("center").run(), <AlignCenter size={14} />, "가운데 정렬")}
        {btn(editor.isActive({ textAlign: "right" }), () => editor.chain().focus().setTextAlign("right").run(), <AlignRight size={14} />, "오른쪽 정렬")}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* 목록 */}
        {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), <List size={14} />, "목록")}
        {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), <ListOrdered size={14} />, "번호 목록")}
        {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), <Quote size={14} />, "인용")}
        {btn(false, () => editor.chain().focus().setHorizontalRule().run(), <Minus size={14} />, "구분선")}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* 코드블록 */}
        {btn(
          editor.isActive("codeBlock"),
          () => editor.chain().focus().toggleCodeBlock().run(),
          <span className="text-xs font-mono px-0.5">{"</>"}</span>,
          "코드블록"
        )}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* 블라인드 */}
        {btn(
          editor.isActive("blindKeyword"),
          () => editor.chain().focus().toggleBlindKeyword().run(),
          <span className="text-xs font-bold">B</span>,
          "키워드 블라인드"
        )}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* 블라인드 모드 전역 토글 */}
        <button
          onMouseDown={(e) => { e.preventDefault(); setBlindMode((v) => !v); }}
          title={blindMode ? "블라인드 해제" : "블라인드 모드"}
          className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs ${
            blindMode ? "bg-cyan-500/30 text-cyan-300" : "text-white/50 hover:text-white hover:bg-white/10"
          }`}
        >
          {blindMode ? <EyeOff size={14} /> : <Eye size={14} />}
          <span>{blindMode ? "ON" : "OFF"}</span>
        </button>

        <div className="flex-1" />

        {/* Undo/Redo */}
        {btn(false, () => editor.chain().focus().undo().run(), <Undo size={14} />, "되돌리기")}
        {btn(false, () => editor.chain().focus().redo().run(), <Redo size={14} />, "다시 실행")}

        {onSave && (
          <button
            onClick={onSave}
            disabled={isSaving}
            className="ml-2 px-3 py-1 text-xs rounded bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors disabled:opacity-50"
          >
            {isSaving ? "저장 중..." : "저장"}
          </button>
        )}
      </div>

      {/* LaTeX 팔레트 */}
      {showLatex && (
        <div className="flex flex-wrap gap-1 pt-1 border-t border-white/10">
          <span className="text-xs text-white/30 self-center mr-1">수식:</span>
          {LATEX_SNIPPETS.map((s) => (
            <button
              key={s.label}
              onMouseDown={(e) => { e.preventDefault(); insertLatex(s.latex); }}
              title={s.latex}
              className="px-2 py-0.5 text-xs rounded bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-colors font-mono"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
