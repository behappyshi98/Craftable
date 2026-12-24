import { useTextToSpeech } from "../hooks/useSpeech";

const SPEEDS = [
  { value: 0.85, label: "Slow" },
  { value: 1, label: "Normal" },
  { value: 1.25, label: "Fast" },
];

const ReadAloudButton = ({ text, label = "Listen", compact = false }) => {
  const { supported, speaking, paused, rate, setRate, speak, pause, resume, stop } =
    useTextToSpeech();

  if (!supported || !text) return null;

  const handlePrimary = () => {
    if (!speaking) {
      speak(text);
    } else if (paused) {
      resume();
    } else {
      pause();
    }
  };

  const handleSpeedChange = (nextRate) => {
    setRate(nextRate);
    if (speaking) {
      speak(text, nextRate);
    }
  };

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-xl border border-teal/25 bg-teal-soft/60 ${
        compact ? "px-3 py-1.5" : "px-3.5 py-2"
      }`}
      role="group"
      aria-label="Read aloud controls"
    >
      <button
        type="button"
        onClick={handlePrimary}
        className="inline-flex items-center gap-2 rounded-lg bg-teal px-3 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-teal/90"
      >
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          {speaking && !paused ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"
            />
          )}
        </svg>
        <span>{!speaking ? label : paused ? "Resume" : "Pause"}</span>
      </button>

      {speaking && (
        <button
          type="button"
          onClick={stop}
          aria-label="Stop reading aloud"
          className="rounded-lg border border-teal/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal hover:bg-cream"
        >
          Stop
        </button>
      )}

      {!compact && (
        <div className="flex items-center gap-1 text-xs" role="group" aria-label="Reading speed">
          <span className="text-muted font-medium px-1">Speed:</span>
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={rate === s.value}
              onClick={() => handleSpeedChange(s.value)}
              className={`rounded-md px-2 py-1 font-semibold transition-colors ${
                rate === s.value
                  ? "bg-clay text-white"
                  : "bg-white text-ink border border-line hover:border-clay"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReadAloudButton;
