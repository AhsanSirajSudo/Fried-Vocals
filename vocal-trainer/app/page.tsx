
import Link from "next/link";

const tools = [
  {
    title: "Pitch Detector",
    description:
      "Track your voice in real time, identify musical notes, and discover your vocal range.",
    href: "/pitch-detector",
    icon: "🎤",
    number: "01",
  },
  {
    title: "Vocal Isolator",
    description:
      "Upload your favorite songs and separate the original vocals from the instrumental.",
    href: "/vocal-isolator",
    icon: "🎧",
    number: "02",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#1e1f21] text-[#e8e5dc] px-6 py-12">

      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <header className="flex items-center justify-between mb-24">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-[#f6b233]">
            FriedVocals<span className="text-white">.</span>
          </Link>

          <span className="text-xs tracking-widest uppercase text-[#8a8c91]">
            Your vocal practice space
          </span>
        </header>

        {/* Introduction */}
        <section className="mb-14">
          <p className="text-sm uppercase tracking-[0.25em] text-[#e59a18] mb-4">
            Welcome to FriedVocals
          </p>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight mb-5">
            Find your voice.
            <br />
            <span className="text-[#e59a18]">Master your sound.</span>
          </h1>

          <p className="text-[#8a8c91] max-w-xl text-base leading-relaxed">
            A collection of tools designed to help you understand,
            practice, and improve your singing.
          </p>
        </section>

        {/* Tools */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#8a8c91]">
              Your Tools
            </h2>

            <span className="text-xs text-[#646669]">
              02 available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group border border-[#3e4045] bg-[#282a2d] rounded-lg p-7 hover:border-[#e59a18] transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-12">
                  <span className="text-4xl">{tool.icon}</span>

                  <span className="font-mono text-sm text-[#646669]">
                    {tool.number}
                  </span>
                </div>

                <h3 className="text-2xl font-bold mb-3 group-hover:text-[#f6b233] transition-colors">
                  {tool.title}
                </h3>

                <p className="text-sm text-[#8a8c91] leading-relaxed mb-8">
                  {tool.description}
                </p>

                <div className="flex items-center gap-2 text-sm font-semibold text-[#e59a18]">
                  Open tool
                  <span className="group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </div>
              </Link>
            ))}

          </div>
        </section>

        {/* Footer */}
        <footer className="mt-24 pt-6 border-t border-[#333539]">
          <p className="text-xs text-[#646669]">
            FriedVocals © 2026 · Keep practicing.
          </p>
        </footer>

      </div>
    </main>
  );
}
