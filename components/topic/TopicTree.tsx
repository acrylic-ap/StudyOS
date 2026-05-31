"use client";

import { useState, useRef, useEffect } from "react";
import { useAtom } from "jotai";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  FileText,
  X,
  Check,
} from "lucide-react";
import { TopicNode } from "@/hooks/useTopicTree";
import { selectedTopicAtom } from "@/atoms/editorAtoms";

interface TopicTreeProps {
  nodes: TopicNode[];
  subjectId: string;
  onCreate: (title: string, parentId: string | null) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  depth?: number;
}

export function TopicTree({
  nodes,
  subjectId,
  onCreate,
  onRename,
  onDelete,
  depth = 0,
}: TopicTreeProps) {
  return (
    <div
      className={
        depth > 0
          ? "ml-4 border-l border-white/5 pl-2 mt-0.5 space-y-0.5"
          : "space-y-0.5"
      }
    >
      {nodes.map((node) => (
        <TopicNodeItem
          key={node.id}
          node={node}
          subjectId={subjectId}
          onCreate={onCreate}
          onRename={onRename}
          onDelete={onDelete}
          depth={depth}
        />
      ))}
      {depth === 0 && <AddTopicInput parentId={null} onCreate={onCreate} />}
    </div>
  );
}

function TopicNodeItem({
  node,
  subjectId,
  onCreate,
  onRename,
  onDelete,
  depth,
}: {
  node: TopicNode;
  subjectId: string;
  onCreate: (title: string, parentId: string | null) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(node.title);
  const [showActions, setShowActions] = useState(false);

  // 브라우저 confirm()을 대체하는 인라인 삭제 확인 상태
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  // 하위 토픽 생성을 위한 인라인 폼 노출 상태
  const [showChildInput, setShowChildInput] = useState(false);

  const [selectedTopic, setSelectedTopic] = useAtom(selectedTopicAtom);

  const hasChildren = node.children.length > 0;
  const isSelected = selectedTopic === node.id;

  const handleRename = () => {
    if (editTitle.trim() && editTitle !== node.title) {
      onRename(node.id, editTitle.trim());
    }
    setEditing(false);
  };

  return (
    <div className="w-full">
      <div
        className={`group flex items-center gap-2 py-1.5 px-2 rounded-xl cursor-pointer transition-all ${
          isSelected
            ? "bg-white/[0.08] text-white shadow-sm"
            : "text-white/50 hover:text-white/90 hover:bg-white/[0.03]"
        }`}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => {
          setShowActions(false);
          setIsConfirmingDelete(false); // 영역 벗어나면 삭제 취소 데이터 안전장치
        }}
        onClick={() => {
          setSelectedTopic(node.id);
          if (hasChildren) setExpanded((v) => !v);
        }}
      >
        {/* 펼침 / 문서 아이콘 */}
        <span className="w-4 flex-shrink-0 text-white/30 flex items-center justify-center">
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={13} />
            ) : (
              <ChevronRight size={13} />
            )
          ) : (
            <FileText size={13} />
          )}
        </span>

        {/* 제목 렌더링 / 수정 인풋 */}
        {editing ? (
          <input
            autoFocus
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") setEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 bg-white/[0.04] px-2 py-0.5 rounded-lg text-sm outline-none border border-white/10 text-white"
          />
        ) : (
          <span className="flex-1 text-sm font-medium truncate tracking-tight">
            {node.title}
          </span>
        )}

        {/* 액션 컨테이너 */}
        {showActions && !editing && (
          <div
            className="flex items-center gap-1 ml-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {isConfirmingDelete ? (
              /* 브라우저 confirm 대용 인라인 피드백 UI */
              <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded-lg animate-in fade-in zoom-in-95 duration-150">
                <span className="text-[10px] text-red-400 font-medium mr-1 select-none">
                  삭제할까요?
                </span>
                <button
                  onClick={() => onDelete(node.id)}
                  className="p-0.5 rounded-md hover:bg-red-500/20 text-red-400 transition-colors"
                  title="확인"
                >
                  <Check size={11} />
                </button>
                <button
                  onClick={() => setIsConfirmingDelete(false)}
                  className="p-0.5 rounded-md hover:bg-white/5 text-white/40 hover:text-white/70 transition-colors"
                  title="취소"
                >
                  <X size={11} />
                </button>
              </div>
            ) : (
              /* 일반 액션 메뉴 */
              <>
                <button
                  onClick={() => {
                    setEditing(true);
                    setEditTitle(node.title);
                  }}
                  className="p-1 rounded-md hover:bg-white/5 text-white/30 hover:text-white/70 transition-colors"
                  title="이름 변경"
                >
                  <Pencil size={11} />
                </button>
                <button
                  onClick={() => setIsConfirmingDelete(true)}
                  className="p-1 rounded-md hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
                  title="토픽 삭제"
                >
                  <Trash2 size={11} />
                </button>
                <button
                  onClick={() => {
                    setShowChildInput(true);
                    setExpanded(true); // 하위 토픽 추가 시 상위 트리 자동 개방
                  }}
                  className="p-1 rounded-md hover:bg-white/5 text-white/30 hover:text-white/70 transition-colors"
                  title="하위 토픽 추가"
                >
                  <Plus size={11} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* 하위 토픽 인풋창 생성 영역 */}
      {showChildInput && (
        <div className="ml-4 border-l border-white/5 pl-2">
          <AddTopicInput
            parentId={node.id}
            onCreate={onCreate}
            onClose={() => setShowChildInput(false)}
          />
        </div>
      )}

      {/* 하위 자식 노드 재귀 트리 */}
      {hasChildren && expanded && (
        <TopicTree
          nodes={node.children}
          subjectId={subjectId}
          onCreate={onCreate}
          onRename={onRename}
          onDelete={onDelete}
          depth={depth + 1}
        />
      )}
    </div>
  );
}

/* prompt() 원천 차단을 위해 재설계한 독립형 인라인 입력 폼 컴포넌트 */
function AddTopicInput({
  parentId,
  onCreate,
  onClose,
}: {
  parentId: string | null;
  onCreate: (title: string, parentId: string | null) => void;
  onClose?: () => void;
}) {
  const [isEditing, setIsEditing] = useState(parentId !== null); // 하위 토픽 추가일 땐 즉시 인풋 노출
  const [title, setTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onCreate(title.trim(), parentId);
      setTitle("");
      setIsEditing(parentId !== null ? false : true); // 루트 추가는 유지, 서브 추가는 닫기
      if (onClose) onClose();
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTitle("");
    if (onClose) onClose();
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 py-1 px-2 animate-in fade-in slide-in-from-top-1 duration-150"
      >
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") handleCancel();
          }}
          onBlur={() => {
            // 빈 입력 상태로 포커스 아웃되면 자동으로 컴포넌트 상태 복원
            if (!title.trim()) handleCancel();
          }}
          placeholder="토픽 명칭 입력..."
          className="flex-1 max-w-[160px] px-2 py-0.5 text-xs bg-white/[0.02] border border-white/10 rounded-lg text-white/90 placeholder:text-white/20 focus:outline-none focus:border-indigo-500/40 transition-all"
        />
        <div className="flex items-center gap-0.5">
          <button
            type="submit"
            disabled={!title.trim()}
            className="p-1 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Check size={11} />
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="p-1 rounded-md hover:bg-white/5 text-white/40 transition-colors"
          >
            <X size={11} />
          </button>
        </div>
      </form>
    );
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className="flex items-center gap-1.5 w-full py-1.5 px-2 text-xs text-white/30 hover:text-white/60 transition-colors rounded-xl hover:bg-white/[0.02]"
    >
      <Plus size={12} />
      <span>토픽 추가</span>
    </button>
  );
}
