"use client";
import { useState } from "react";
import { analyzeFile, generateQuiz, QuizItem } from "@/lib/gemini";

export function useGeminiAnalysis() {
  const [result, setResult] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async (file: File, subjectHint: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const text = await analyzeFile(base64, file.type, subjectHint);
      setResult(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "분석 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return { result, isLoading, error, analyze, clear: () => setResult("") };
}

export function useQuizGeneration() {
  const [quizItems, setQuizItems] = useState<QuizItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async (noteText: string, subjectHint: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await generateQuiz(noteText, subjectHint);
      setQuizItems(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : "퀴즈 생성 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return { quizItems, isLoading, error, generate, clear: () => setQuizItems([]) };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
