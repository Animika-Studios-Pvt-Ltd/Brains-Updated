import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Clock } from "lucide-react";
import TimeWheel from "./TimeWheel";
import "./TimeSelectField.css";

const TIME_RE = /^\d{1,2}:\d{2}$/;
const POPOVER_MIN_WIDTH = 252;
const OPEN_EVENT = "brains-time-select-open";

export function formatTime12h(hhmm) {
  if (!hhmm || !TIME_RE.test(hhmm)) return "";
  const [hRaw, mRaw] = hhmm.split(":").map(Number);
  const period = hRaw >= 12 ? "PM" : "AM";
  const hour = hRaw % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${String(mRaw).padStart(2, "0")} ${period}`;
}

function normalizeTime(value, fallback = "09:00") {
  if (!value || !TIME_RE.test(value)) return fallback;
  const [h, m] = value.split(":").map(Number);
  const hour = Math.max(0, Math.min(23, h || 0));
  const minute = Math.max(0, Math.min(59, m || 0));
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export default function TimeSelectField({
  value,
  onChange,
  className = "",
  required = false,
  disabled = false,
  placeholder = "Select time",
  ariaLabel = "Time",
  id,
  name,
  min,
  defaultOpenValue = "09:00",
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: POPOVER_MIN_WIDTH });
  const hasValue = Boolean(value && TIME_RE.test(value));
  const wheelValue = hasValue ? normalizeTime(value) : normalizeTime(defaultOpenValue);

  const place = () => {
    const el = triggerRef.current;
    const pop = popoverRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, POPOVER_MIN_WIDTH), window.innerWidth - 16);
    const height = pop?.offsetHeight || 268;
    let left = rect.left;
    if (left + width > window.innerWidth - 8) left = rect.right - width;
    if (left < 8) left = 8;
    let top = rect.bottom + 6;
    if (top + height > window.innerHeight - 8) top = rect.top - height - 6;
    if (top < 8) top = 8;
    setCoords({ top, left, width });
    setPlaced(true);
  };

  useLayoutEffect(() => {
    if (!open) {
      setPlaced(false);
      return undefined;
    }
    place();
    const frame = requestAnimationFrame(place);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    const onOtherOpen = (event) => {
      if (event.detail !== fieldId) setOpen(false);
    };
    window.addEventListener(OPEN_EVENT, onOtherOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOtherOpen);
  }, [fieldId]);

  useEffect(() => {
    if (!open) return undefined;
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: fieldId }));
    const onDoc = (event) => {
      if (triggerRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  const commit = (time) => {
    let next = normalizeTime(time, wheelValue);
    if (min && TIME_RE.test(min) && next < min) next = min;
    onChange?.(next);
  };

  const closeAndCommit = () => {
    if (!hasValue) commit(wheelValue);
    setOpen(false);
  };

  return (
    <div className="time-select-wrap">
      <button
        type="button"
        id={fieldId}
        ref={triggerRef}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`time-select-field ${className}`.trim()}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => !prev);
        }}
      >
        <span className={hasValue ? "time-select-value" : "time-select-placeholder"}>
          {hasValue ? formatTime12h(value) : placeholder}
        </span>
        <Clock className="time-select-icon" aria-hidden="true" />
      </button>
      {required ? (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          name={name}
          value={value || ""}
          onChange={() => {}}
          className="time-select-hidden"
        />
      ) : null}
      {open
        ? createPortal(
            <div
              ref={popoverRef}
              className="time-select-popover"
              style={{
                top: coords.top,
                left: coords.left,
                width: coords.width,
                visibility: placed ? "visible" : "hidden",
              }}
              role="dialog"
              aria-label={ariaLabel}
            >
              <TimeWheel
                value={wheelValue}
                format="12h"
                minuteStep={1}
                onChange={commit}
                surfaceColor="#ffffff"
                selectionColor="#e8f0fa"
                inkColor="#134e97"
                disabled={disabled}
                ariaLabel={ariaLabel}
              />
              <button type="button" className="time-select-done" onClick={closeAndCommit}>
                Done
              </button>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
