import { useSpeechToText } from "../hooks/useSpeech";

const VoiceInputButton = ({ onTranscript, label = "Dictate with voice", className = "" }) => {
  const { supported, listening, error, toggle } = useSpeechToText({
    onResult: onTranscript,
  });

  if (!supported) return null;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        aria-label={listening ? `Stop voice input (${label})` : label}
        title={listening ? "Listening… click to stop" : label}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          listening
            ? "border-clay bg-clay text-white"
            : "border-line bg-cream text-teal hover:border-clay hover:text-clay-dark"
        }`}
      >
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
          />
        </svg>
        <span>{listening ? "Listening..." : "Voice"}</span>
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {listening ? "Listening for speech" : ""}
      </span>

      {error && (
        <span role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </span>
  );
};

export default VoiceInputButton;
