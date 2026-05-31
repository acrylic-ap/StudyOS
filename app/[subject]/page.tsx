"use client";
import { use } from "react";
import Link from "next/link";
import { useAtom } from "jotai";
import { ArrowLeft, Brain, Sparkles } from "lucide-react";
import { useTopicTree } from "@/hooks/useTopicTree";
import { getSubjectConfig, COLOR_MAP } from "@/lib/subjects.config";
import { TopicTree } from "@/components/topic/TopicTree";
import { selectedTopicAtom, quizPanelOpenAtom, analysisPanelOpenAtom } from "@/atoms/editorAtoms";
import { useNote } from "@/hooks/useNote";
import { useGeminiAnalysis, useQuizGeneration } from "@/hooks/useGemini";
import { BlockEditor, editorToText } from "@/components/editor/BlockEditor";
import { QuizPanel } from "@/components/quiz/QuizPanel";
import { AnalysisPanel } from "@/components/gemini/AnalysisPanel";
import { VocabView } from "@/components/subject/VocabView";
import { WebCodeEditor, ArduinoEditor } from "@/components/subject/CodeEditor";

interface PageProps {
  params: Promise<{ subject: string }>;
}

export default function SubjectPage({ params }: PageProps) {
  const { subject: subjectId } = use(params);
  const config = getSubjectConfig(subjectId);

  const [selectedTopic] = useAtom(selectedTopicAtom);
  const [quizOpen, setQuizOpen] = useAtom(quizPanelOpenAtom);
  const [analysisOpen, setAnalysisOpen] = useAtom(analysisPanelOpenAtom);

  const { tree, createTopic, renameTopic, deleteTopic } = useTopicTree(subjectId);
  const { note, saveNote, isSaving } = useNote(subjectId, selectedTopic || "");
  const { result: analysisResult, isLoading: analysisLoading, error: analysisError, analyze, clear: clearAnalysis } = useGeminiAnalysis();
  const { quizItems, isLoading: quizLoading, generate: generateQuiz } = useQuizGeneration();

  if (!config) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <p className="text-white/40">과목을 찾을 수 없습니다.</p>
      </div>
    );
  }

  const colors = COLOR_MAP[config.color];
  const showLatex = config.variant === "circuit";

  const handleGenerateQuiz = () => {
    if (!note?.content) return;
    const text = editorToText(note.content);
    generateQuiz(text, config.name);
    setQuizOpen(true);
  };

  const handleAnalyze = (file: File) => {
    analyze(file, config.analysisPromptHint);
    setAnalysisOpen(true);
  };

  // 과목별 특수 뷰 (토익 단어장, 웹/아두이노 코드에디터)
  const isVocabTopic = config.variant === "toeic" && selectedTopic;
  const isWebEditor = config.variant === "web" && selectedTopic;
  const isArduino = config.variant === "arduino" && selectedTopic;

  const panelCount = (quizOpen ? 1 : 0) + (analysisOpen ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col h-screen overflow-hidden">
      {/* 헤더 */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-white/30 hover:text-white/60 transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <span className="text-lg">{config.icon}</span>
          <span className={`text-sm font-semibold ${colors.text}`}>{config.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnalysisOpen((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors ${
              analysisOpen ? "bg-cyan-500/20 text-cyan-300" : "bg-white/5 text-white/40 hover:text-white/70"
            }`}
          >
            <Sparkles size={13} />
            분석
          </button>
          <button
            onClick={handleGenerateQuiz}
            disabled={!selectedTopic || !note?.content}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors ${
              quizOpen ? "bg-purple-500/20 text-purple-300" : "bg-white/5 text-white/40 hover:text-white/70"
            } disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            <Brain size={13} />
            퀴즈
          </button>
        </div>
      </header>

      {/* 바디 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 사이드바 - 토픽 트리 */}
        <aside className="w-56 flex-shrink-0 border-r border-white/5 overflow-y-auto py-3 px-2">
          <TopicTree
            nodes={tree}
            subjectId={subjectId}
            onCreate={createTopic}
            onRename={renameTopic}
            onDelete={deleteTopic}
          />
        </aside>

        {/* 메인 에디터 영역 */}
        <main className={`flex-1 overflow-hidden flex flex-col ${panelCount > 0 ? "" : ""}`}>
          {!selectedTopic ? (
            <div className="flex-1 flex items-center justify-center text-white/20 text-sm">
              토픽을 선택하거나 생성하세요
            </div>
          ) : isVocabTopic ? (
            <div className="flex-1 overflow-y-auto">
              <VocabView topicId={selectedTopic} />
            </div>
          ) : isWebEditor ? (
            <div className="flex-1 overflow-hidden">
              <WebCodeEditor />
            </div>
          ) : isArduino ? (
            <div className="flex-1 overflow-hidden">
              <ArduinoEditor />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-8 py-6">
              <BlockEditor
                initialContent={note?.content}
                onChange={(content) => saveNote(content)}
                onSave={() => note?.content && saveNote(note.content)}
                isSaving={isSaving}
                showLatex={showLatex}
              />
            </div>
          )}
        </main>

        {/* 우측 패널들 */}
        {analysisOpen && (
          <div className="w-80 flex-shrink-0 overflow-hidden">
            <AnalysisPanel
              result={analysisResult}
              isLoading={analysisLoading}
              error={analysisError}
              onAnalyze={handleAnalyze}
              onClear={clearAnalysis}
            />
          </div>
        )}
        {quizOpen && (
          <div className="w-80 flex-shrink-0 overflow-hidden">
            <QuizPanel
              quizItems={quizItems}
              isLoading={quizLoading}
              onGenerate={handleGenerateQuiz}
              subjectName={config.name}
            />
          </div>
        )}
      </div>
    </div>
  );
}
