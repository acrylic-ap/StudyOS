"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { useAtomValue } from "jotai";
import { useEffect, useCallback, useRef } from "react";
import { blindModeAtom } from "@/atoms/editorAtoms";
import { BlindKeyword } from "./BlindKeyword";
import { Toolbar } from "./Toolbar";

const lowlight = createLowlight(common);

interface BlockEditorProps {
  initialContent?: object;
  onChange?: (content: object) => void;
  onSave?: () => void;
  isSaving?: boolean;
  showLatex?: boolean;
  placeholder?: string;
}

export function BlockEditor({
  initialContent,
  onChange,
  onSave,
  isSaving,
  showLatex = false,
  placeholder = "필기를 시작하세요... (/ 명령어 지원)",
}: BlockEditorProps) {
  const blindMode = useAtomValue(blindModeAtom);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Typography,
      Placeholder.configure({ placeholder }),
      CodeBlockLowlight.configure({ lowlight }),
      BlindKeyword,
    ],
    content: initialContent || "",
    editorProps: {
      attributes: {
        class: "prose prose-invert max-w-none focus:outline-none min-h-[400px] px-2",
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON());
    },
  });

  // 초기 컨텐츠 로드 (외부에서 변경 시)
  useEffect(() => {
    if (editor && initialContent && JSON.stringify(editor.getJSON()) !== JSON.stringify(initialContent)) {
      editor.commands.setContent(initialContent);
    }
  }, [editor, initialContent]);

  // Ctrl+S 저장
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        saveRef.current?.();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className={`flex flex-col h-full ${blindMode ? "blind-mode-active" : ""}`}>
      <Toolbar editor={editor} showLatex={showLatex} onSave={onSave} isSaving={isSaving} />
      <EditorContent editor={editor} className="flex-1 overflow-y-auto" />
    </div>
  );
}

export function editorToText(content: object): string {
  // tiptap JSON → plain text
  function extractText(node: Record<string, unknown>): string {
    if (node.type === "text") return (node.text as string) || "";
    if (node.content && Array.isArray(node.content)) {
      return (node.content as Record<string, unknown>[]).map(extractText).join(" ");
    }
    return "";
  }
  return extractText(content as Record<string, unknown>);
}
