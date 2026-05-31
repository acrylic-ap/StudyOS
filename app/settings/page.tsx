"use client";
import Link from "next/link";
import { useSubjects } from "@/hooks/useSubjects";
import { COLOR_MAP } from "@/lib/subjects.config";
import { ArrowLeft, Zap } from "lucide-react";

export default function SettingsPage() {
  const { allSubjects, states, toggle, isLoading } = useSubjects();

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="flex items-center gap-4 px-8 py-6 border-b border-white/5">
        <Link
          href="/"
          className="text-white/40 hover:text-white/70 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-white/50" />
          <span className="text-base font-semibold text-white/80">
            과목 설정
          </span>
        </div>
      </header>

      <main className="px-8 py-10 max-w-2xl">
        <p className="text-sm text-white/40 mb-6">
          활성화할 과목을 선택하세요. 비활성화된 과목은 대시보드에 표시되지
          않습니다.
        </p>

        <div className="space-y-2">
          {allSubjects.map((subject) => {
            const colors = COLOR_MAP[subject.color];
            const enabled = states[subject.id] !== false;

            return (
              <div
                key={subject.id}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                  enabled
                    ? `${colors.border} ${colors.bg}`
                    : "border-white/5 bg-white/2"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-xl ${enabled ? "" : "opacity-30"}`}>
                    {subject.icon}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-medium ${enabled ? colors.text : "text-white/30"}`}
                    >
                      {subject.name}
                    </p>
                    <p className="text-xs text-white/20">{subject.id}</p>
                  </div>
                </div>

                <button
                  onClick={() => toggle(subject.id, !enabled)}
                  disabled={isLoading}
                  className={`relative w-10 h-5 rounded-full transition-all ${
                    enabled ? "bg-white/30" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                      enabled ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
