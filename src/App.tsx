import { useEffect, useRef, useState } from "react";
import { applyCommand, spawnAircraft, stepAircraft, type Aircraft } from "./aircraft";

const SIZE = 640;
const RANGE = 40; // nautical miles from centre to edge
const scale = SIZE / 2 / RANGE;
const toScreen = (x: number, y: number) => [SIZE / 2 + x * scale, SIZE / 2 - y * scale] as const;

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [traffic, setTraffic] = useState<Aircraft[]>(() => Array.from({ length: 5 }, spawnAircraft));
  const [selected, setSelected] = useState<string | null>(null);
  const [command, setCommand] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [landed, setLanded] = useState(0);

  // Radar sweep: one update per second, like a real radar refresh.
  useEffect(() => {
    const id = setInterval(() => {
      setTraffic((list) => {
        const moved = list.map((a) => stepAircraft(a, 4)); // 4x time
        const arrived = moved.filter((a) => Math.hypot(a.x, a.y) < 1 && a.altitude <= 3000);
        if (arrived.length) setLanded((n) => n + arrived.length);
        return moved.filter((a) => !arrived.includes(a) && Math.hypot(a.x, a.y) < RANGE + 5);
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#14532d";
    for (let r = 10; r <= RANGE; r += 10) {
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, r * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Single runway 09/27, drawn at the centre.
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SIZE / 2 - 12, SIZE / 2);
    ctx.lineTo(SIZE / 2 + 12, SIZE / 2);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.font = "11px ui-monospace, monospace";
    for (const a of traffic) {
      const [sx, sy] = toScreen(a.x, a.y);
      ctx.fillStyle = "#4ade80";
      for (const t of a.trail) {
        const [tx, ty] = toScreen(t.x, t.y);
        ctx.fillRect(tx - 1, ty - 1, 2, 2);
      }
      ctx.fillStyle = a.callsign === selected ? "#facc15" : "#4ade80";
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillText(a.callsign, sx + 8, sy - 6);
      ctx.fillText(`${Math.round(a.altitude / 100)
        .toString()
        .padStart(3, "0")} ${Math.round(a.speed)}`, sx + 8, sy + 6);
    }
  }, [traffic, selected]);

  function onClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    const hit = traffic.find((a) => {
      const [sx, sy] = toScreen(a.x, a.y);
      return Math.hypot(sx - px, sy - py) < 12;
    });
    setSelected(hit?.callsign ?? null);
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const target = traffic.find((a) => a.callsign === selected);
    if (!target) return;
    const result = applyCommand(target, command);
    if (typeof result === "string") {
      setLog((l) => [`${selected}: ${result}`, ...l].slice(0, 8));
    } else {
      setTraffic((list) => list.map((a) => (a.callsign === selected ? result : a)));
      setLog((l) => [`${selected} ${command.toUpperCase()}, wilco`, ...l].slice(0, 8));
    }
    setCommand("");
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6 md:flex-row">
      <section>
        <h1 className="mb-2 font-mono text-2xl font-bold text-green-400">Squawk 7700</h1>
        <canvas
          ref={canvas}
          width={SIZE}
          height={SIZE}
          onClick={onClick}
          className="w-full max-w-[640px] cursor-crosshair rounded border border-slate-700"
        />
      </section>
      <aside className="flex w-full flex-col gap-3 font-mono text-sm md:w-72">
        <p>Traffic {traffic.length} · Landed {landed}</p>
        <p className="text-slate-400">Click an aircraft, then type H 270, A 3000 or S 180.</p>
        <form onSubmit={send} className="flex gap-2">
          <input
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder={selected ? `${selected} …` : "Select an aircraft"}
            disabled={!selected}
            className="flex-1 rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
          <button className="rounded bg-green-700 px-3 py-1 disabled:opacity-40" disabled={!selected}>
            Send
          </button>
        </form>
        <button
          onClick={() => setTraffic((t) => [...t, spawnAircraft()])}
          className="rounded border border-slate-700 px-3 py-1"
        >
          Add aircraft
        </button>
        <ul className="space-y-1 text-slate-300">
          {log.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
