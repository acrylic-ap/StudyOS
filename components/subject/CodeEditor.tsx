"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { Play, ExternalLink, Code2, Eye, RefreshCw } from "lucide-react";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface WebCodeEditorProps {
  defaultHtml?: string;
  defaultCss?: string;
  defaultJs?: string;
}

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>/* CSS here */</style>
</head>
<body>
  <h1>Hello, Web!</h1>
  <script>// JS here</script>
</body>
</html>`;

export function WebCodeEditor({ defaultHtml = DEFAULT_HTML }: WebCodeEditorProps) {
  const [code, setCode] = useState(defaultHtml);
  const [preview, setPreview] = useState(defaultHtml);
  const [activeTab, setActiveTab] = useState<"html" | "css" | "js">("html");
  const [showPreview, setShowPreview] = useState(true);
  const [autoRun, setAutoRun] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (autoRun) setPreview(code);
  }, [code, autoRun]);

  const runCode = () => setPreview(code);

  return (
    <div className="flex flex-col h-full min-h-[500px]">
      {/* 탭 바 (VSCode 스타일) */}
      <div className="flex items-center gap-0 bg-[#1e1e1e] border-b border-[#3e3e3e]">
        {(["html", "css", "js"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-mono transition-colors border-r border-[#3e3e3e] ${
              activeTab === tab
                ? "bg-[#1e1e1e] text-white border-t-2 border-t-blue-500"
                : "bg-[#2d2d2d] text-[#888] hover:text-white"
            }`}
          >
            {tab === "html" ? "index.html" : tab === "css" ? "style.css" : "script.js"}
          </button>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2 px-3">
          <label className="flex items-center gap-1.5 text-xs text-[#888] cursor-pointer">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={(e) => setAutoRun(e.target.checked)}
              className="w-3 h-3"
            />
            자동 실행
          </label>
          <button
            onClick={runCode}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-green-500/20 hover:bg-green-500/30 text-green-400 transition-colors"
          >
            <Play size={11} /> 실행
          </button>
          <button
            onClick={() => setShowPreview((v) => !v)}
            className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${
              showPreview ? "bg-blue-500/20 text-blue-400" : "bg-white/10 text-[#888]"
            }`}
          >
            {showPreview ? <Eye size={11} /> : <Code2 size={11} />}
            미리보기
          </button>
        </div>
      </div>

      <div className={`flex flex-1 overflow-hidden ${showPreview ? "" : ""}`}>
        {/* 에디터 */}
        <div className={`flex-1 ${showPreview ? "w-1/2" : "w-full"}`}>
          <MonacoEditor
            height="100%"
            language={activeTab === "html" ? "html" : activeTab === "css" ? "css" : "javascript"}
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || "")}
            options={{
              fontSize: 13,
              fontFamily: "JetBrains Mono, Fira Code, monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              wordWrap: "on",
              lineNumbers: "on",
              tabSize: 2,
              automaticLayout: true,
            }}
          />
        </div>

        {/* 미리보기 */}
        {showPreview && (
          <div className="w-1/2 border-l border-[#3e3e3e] bg-white">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#2d2d2d] border-b border-[#3e3e3e]">
              <span className="text-xs text-[#888]">미리보기</span>
              <button onClick={runCode} className="ml-auto text-[#888] hover:text-white transition-colors">
                <RefreshCw size={12} />
              </button>
            </div>
            <iframe
              ref={iframeRef}
              srcDoc={preview}
              className="w-full h-[calc(100%-32px)]"
              sandbox="allow-scripts allow-same-origin"
              title="preview"
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface ArduinoEditorProps {
  tinkercadUrl?: string;
}

export function ArduinoEditor({ tinkercadUrl }: ArduinoEditorProps) {
  const [url, setUrl] = useState(tinkercadUrl || "");
  const [embedUrl, setEmbedUrl] = useState(tinkercadUrl || "");
  const [embedFailed, setEmbedFailed] = useState(false);

  const handleEmbed = () => {
    setEmbedUrl(url);
    setEmbedFailed(false);
  };

  return (
    <div className="flex flex-col h-full min-h-[400px] bg-[#1e1e1e]">
      {/* URL 입력 */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[#3e3e3e]">
        <Code2 size={14} className="text-teal-400" />
        <input
          placeholder="팅커캐드 URL 붙여넣기 (https://www.tinkercad.com/things/...)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none"
          onKeyDown={(e) => e.key === "Enter" && handleEmbed()}
        />
        <button
          onClick={handleEmbed}
          className="px-2 py-1 text-xs rounded bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 transition-colors"
        >
          열기
        </button>
      </div>

      {/* 임베드 or 리다이렉트 */}
      {embedUrl ? (
        <div className="flex-1 relative">
          {!embedFailed ? (
            <iframe
              src={embedUrl}
              className="w-full h-full"
              onError={() => setEmbedFailed(true)}
              title="TinkerCAD"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-white/40">
              <p className="text-sm">팅커캐드 임베드를 지원하지 않습니다</p>
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 transition-colors text-sm"
              >
                <ExternalLink size={14} /> 팅커캐드에서 열기
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-white/30">
          <Code2 size={32} className="opacity-30" />
          <p className="text-sm">팅커캐드 URL을 입력하세요</p>
          <a
            href="https://www.tinkercad.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-teal-400/60 hover:text-teal-400 transition-colors"
          >
            <ExternalLink size={12} /> 팅커캐드 열기
          </a>
        </div>
      )}
    </div>
  );
}
