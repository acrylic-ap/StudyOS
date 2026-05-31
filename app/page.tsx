"use client";
import Link from "next/link";
import { useSubjects } from "@/hooks/useSubjects";
import { COLOR_MAP } from "@/lib/subjects.config";
import { Settings, BookOpen, Zap } from "lucide-react";

export default function HomePage() {
  const { enabledSubjects, isLoading } = useSubjects();

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="flex items-center justify-between px-8 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Zap size={20} className="text-white/60" />
          <span className="text-lg font-semibold text-white/90 tracking-tight">
            StudyOS
          </span>
        </div>
        <Link
          href="/settings"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
        >
          <Settings size={15} />
          설정
        </Link>
      </header>

      <main className="px-8 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white/90">오늘도 공부하자</h1>
          <p className="text-sm text-white/30 mt-1">
            {enabledSubjects.length}개 과목 활성화
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array(6)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="h-36 rounded-2xl bg-white/5 animate-pulse"
                />
              ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {enabledSubjects.map((subject) => {
              const colors = COLOR_MAP[subject.color];
              return (
                <Link key={subject.id} href={`/${subject.id}`}>
                  <div
                    className={`group h-36 rounded-2xl border ${colors.border} ${colors.bg} p-5 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all duration-200`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-2xl">{subject.icon}</span>
                      <BookOpen
                        size={14}
                        className={`${colors.text} opacity-50 group-hover:opacity-100 transition-opacity`}
                      />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${colors.text}`}>
                        {subject.shortName}
                      </p>
                      <p className="text-xs text-white/30 mt-0.5 truncate">
                        {subject.name}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
