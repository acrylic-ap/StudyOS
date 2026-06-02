const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const GEMINI_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export async function callGemini(
  prompt: string,
  fileData?: { base64: string; mimeType: string },
): Promise<string> {
  const parts: object[] = [{ text: prompt }];
  if (fileData) {
    parts.unshift({
      inline_data: {
        mime_type: fileData.mimeType,
        data: fileData.base64,
      },
    });
  }

  const res = await fetch(`${GEMINI_BASE}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }] }),
  });

  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

export async function analyzeFile(
  base64: string,
  mimeType: string,
  subjectHint: string,
): Promise<string> {
  const prompt = `다음 파일은 "${subjectHint}" 과목 자료야. 핵심 내용을 구조적으로 정리해줘. 제목, 핵심 개념, 중요 키워드, 요약 순으로 마크다운 형식으로 작성해줘.`;
  return callGemini(prompt, { base64, mimeType });
}

export async function generateQuiz(
  noteText: string,
  subjectHint: string,
): Promise<QuizItem[]> {
  const prompt = `다음은 "${subjectHint}" 과목 필기 내용이야.
이 내용을 바탕으로 학습 퀴즈 10개를 만들어줘.
반드시 다음 JSON 형식으로만 응답해 (마크다운 코드블록 없이):
[{"question":"질문","answer":"정답","hint":"힌트(선택)"}]

필기 내용:
${noteText}`;

  const raw = await callGemini(prompt);
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return [];
  }
}

export interface QuizItem {
  question: string;
  answer: string;
  hint?: string;
}
