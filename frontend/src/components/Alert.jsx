const stylesByType = {
  success: "alert-success",
  error: "alert-error",
  info: "alert-info",
};

const closeHoverByType = {
  success: "hover:bg-success/15 focus-visible:outline-success",
  error: "hover:bg-danger/15 focus-visible:outline-danger",
  info: "hover:bg-clay/15 focus-visible:outline-clay",
};

const AlertIcon = ({ type }) => {
  if (type === "error") {
    return (
      <svg
        className="h-5 w-5 shrink-0 mt-0.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
        />
      </svg>
    );
  }

  if (type === "info") {
    return (
      <svg
        className="h-5 w-5 shrink-0 mt-0.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
        />
      </svg>
    );
  }

  return (
    <svg
      className="h-5 w-5 shrink-0 mt-0.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
};

const Alert = ({ type = "success", message, onClose, className = "" }) => {
  if (!message) return null;

  const variantClass = stylesByType[type] || stylesByType.success;
  const closeHoverClass = closeHoverByType[type] || closeHoverByType.success;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`${variantClass} flex items-start justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertIcon type={type} />
        <p className="text-sm sm:text-base font-medium leading-snug">{message}</p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close message"
          className={`shrink-0 rounded-md p-1 transition-colors ${closeHoverClass}`}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.25}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Alert;
