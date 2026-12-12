
"use client";

import { useRef, useState, type DragEvent } from "react";
import Link from "next/link";

import {
  uploadAudio,
  normalizeAudio,
  separateAudio,
  getDownloadUrl,
} from "@/lib/api";

type Status =
  | "idle"
  | "uploading"
  | "normalizing"
  | "separating"
  | "complete"
  | "error";

export default function VocalIsolator() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [audioId, setAudioId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  const busy = ["uploading", "normalizing", "separating"].includes(status);

  const stages = [
    { id: "uploading", label: "Uploading audio" },
    { id: "normalizing", label: "Preparing audio" },
    { id: "separating", label: "Separating vocals" },
  ];

  function selectFile(selected: File | undefined) {
    if (!selected) return;

    const allowed = [
      ".mp3",
      ".wav",
      ".m4a",
      ".flac",
      ".aac",
      ".ogg",
      ".wma",
    ];

    const extension = selected.name
      .slice(selected.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowed.includes(extension)) {
      setError("Unsupported audio format. Please select a supported audio file.");
      setStatus("error");
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setError("File must be smaller than 50 MB.");
      setStatus("error");
      return;
    }

    setFile(selected);
    setStatus("idle");
    setAudioId(null);
    setError("");
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();

    if (!busy) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);

    if (busy) return;

    const droppedFile = e.dataTransfer.files?.[0];
    selectFile(droppedFile);
  }

  async function processAudio() {
    if (!file || busy) return;

    setError("");
    setAudioId(null);

    try {
      setStatus("uploading");

      const uploaded = await uploadAudio(file);
      const id = uploaded.audio_id as string;

      setAudioId(id);

      setStatus("normalizing");
      await normalizeAudio(id);

      setStatus("separating");
      await separateAudio(id);

      setStatus("complete");
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Audio processing failed."
      );
    }
  }

  function reset() {
    setFile(null);
    setAudioId(null);
    setStatus("idle");
    setError("");
    setIsDragging(false);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  const activeStage = stages.findIndex(
    (stage) => stage.id === status
  );

  return (
    <main className="min-h-screen bg-[#1e1f21] text-[#e8e5dc] px-5 py-10">
      <div className="max-w-4xl mx-auto">

        {/* Navigation */}
        <header className="flex items-center justify-between mb-16">
          <Link
            href="/"
            className="text-2xl font-extrabold text-[#f6b233]"
          >
            FriedVocals.
          </Link>

          <Link
            href="/"
            className="text-sm text-[#8a8c91] hover:text-white"
          >
            ← Back to tools
          </Link>
        </header>

        {/* Introduction */}
        <section className="mb-10">
          <p className="text-sm uppercase tracking-[0.25em] text-[#e59a18] mb-3">
            Audio Processing Tool
          </p>

          <h1 className="text-4xl md:text-6xl font-extrabold mb-4">
            Vocal Isolator
            <span className="text-[#e59a18]">.</span>
          </h1>

          <p className="text-[#8a8c91] max-w-xl leading-relaxed">
            Separate the original singer from the instrumental.
            Upload a song and let FriedVocals do the rest.
          </p>
        </section>

        {/* Upload area */}
        <section className="border border-[#3e4045] bg-[#282a2d] rounded-lg p-6 md:p-9">

          <h2 className="text-lg font-bold mb-2">
            Upload your song
          </h2>

          <p className="text-sm text-[#8a8c91] mb-6">
            Supported formats: MP3, WAV, M4A, FLAC, AAC, OGG and WMA.
            Maximum size: 50 MB.
          </p>

          <input
            ref={fileInput}
            type="file"
            accept=".mp3,.wav,.m4a,.flac,.aac,.ogg,.wma,audio/*"
            className="hidden"
            onChange={(e) => {
              selectFile(e.target.files?.[0]);
              e.target.value = "";
            }}
            disabled={busy}
          />

          {/* Drag and drop zone */}
          <div
            role="button"
            tabIndex={busy ? -1 : 0}
            onClick={() => !busy && fileInput.current?.click()}
            onKeyDown={(e) => {
              if (!busy && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                fileInput.current?.click();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full min-h-52 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-3 transition-all ${
              isDragging
                ? "border-[#f6b233] bg-[#e59a18]/10 scale-[1.01]"
                : "border-[#646669] hover:border-[#e59a18]"
            } ${
              busy
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer"
            }`}
          >
            {/* Solid yellow musical note */}
            <span className="text-6xl font-bold text-[#f6b233]">
              ♪
            </span>

            <span className="font-semibold">
              {isDragging
                ? "Drop your song here!"
                : file
                  ? "Choose another song"
                  : "Drag and drop your audio file"}
            </span>

            <span className="text-xs text-[#8a8c91]">
              or click to browse your files
            </span>
          </div>

          {/* Selected file */}
          {file && (
            <div className="mt-5 flex items-center justify-between gap-3 bg-[#333539] p-4 rounded-md">
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">
                  {file.name}
                </p>

                <p className="text-xs text-[#8a8c91] mt-1">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              {!busy && (
                <button
                  onClick={reset}
                  className="text-sm text-[#f6b233] hover:text-white"
                >
                  Remove
                </button>
              )}
            </div>
          )}

          {/* Start processing */}
          {!busy && status !== "complete" && (
            <button
              onClick={processAudio}
              disabled={!file}
              className="w-full mt-6 py-3 rounded-md bg-[#e59a18] hover:bg-[#f0a726] text-[#1e1f21] font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Isolate Vocals →
            </button>
          )}

          {/* Processing stages */}
          {busy && (
            <div className="mt-8 space-y-5">
              <h3 className="font-semibold">
                Processing your song
              </h3>

              <div className="space-y-4">
                {stages.map((stage, index) => {
                  const completed = index < activeStage;
                  const current = index === activeStage;

                  return (
                    <div
                      key={stage.id}
                      className="flex items-center gap-3"
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          completed
                            ? "bg-[#e59a18] text-[#1e1f21]"
                            : current
                              ? "border border-[#e59a18] text-[#f6b233]"
                              : "bg-[#333539] text-[#8a8c91]"
                        }`}
                      >
                        {completed ? "✓" : index + 1}
                      </div>

                      <span
                        className={
                          current
                            ? "text-[#f6b233]"
                            : completed
                              ? "text-[#e8e5dc]"
                              : "text-[#8a8c91]"
                        }
                      >
                        {stage.label}
                        {current ? "..." : ""}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-[#8a8c91]">
                Vocal separation can take several minutes depending
                on your song and computer. Please keep this page open.
              </p>
            </div>
          )}

          {/* Errors */}
          {status === "error" && (
            <div className="mt-6 p-4 border border-red-900 bg-red-950/30 rounded-md">
              <p className="text-sm text-red-300 font-semibold mb-1">
                Processing failed
              </p>

              <p className="text-sm text-red-200 break-words">
                {error}
              </p>

              {file && (
                <button
                  onClick={processAudio}
                  className="mt-3 text-sm text-[#f6b233] underline"
                >
                  Try again
                </button>
              )}
            </div>
          )}

          {/* Results */}
          {status === "complete" && audioId && (
            <div className="mt-8 border-t border-[#46484c] pt-7 space-y-6">

              <div>
                <p className="text-[#e59a18] text-sm font-semibold mb-2">
                  Separation complete!
                </p>

                <h3 className="text-2xl font-bold">
                  Your tracks are ready.
                </h3>
              </div>

              {/* Vocals */}
              <div className="bg-[#333539] rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold">
                    🎤 Isolated Vocals
                  </h4>

                  <a
                    href={getDownloadUrl(audioId, "vocals")}
                    download
                    className="text-sm text-[#f6b233] hover:text-white"
                  >
                    Download ↓
                  </a>
                </div>

                <audio
                  controls
                  preload="none"
                  className="w-full"
                  src={getDownloadUrl(audioId, "vocals")}
                />
              </div>

              {/* Instrumental */}
              <div className="bg-[#333539] rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold">
                    🎹 Instrumental
                  </h4>

                  <a
                    href={getDownloadUrl(audioId, "instrumental")}
                    download
                    className="text-sm text-[#f6b233] hover:text-white"
                  >
                    Download ↓
                  </a>
                </div>

                <audio
                  controls
                  preload="none"
                  className="w-full"
                  src={getDownloadUrl(audioId, "instrumental")}
                />
              </div>

              <button
                onClick={reset}
                className="w-full py-3 border border-[#646669] hover:border-[#e59a18] rounded-md text-sm font-semibold transition-colors"
              >
                Isolate another song
              </button>

            </div>
          )}

        </section>

        <footer className="mt-12 text-xs text-[#646669] text-center">
          FriedVocals © 2026 · Keep practicing.
        </footer>

      </div>
    </main>
  );
}
