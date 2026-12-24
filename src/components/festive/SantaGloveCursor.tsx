"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const CURSOR_PREF_KEY = "frost_and_fizz_santa_cursor_v1";

type CursorMode = "default" | "pointer" | "disabled";

interface SantaCursorContextValue {
  enabled: boolean;
  supported: boolean;
  toggleCursor: () => void;
}

const SantaCursorContext = createContext<SantaCursorContextValue>({
  enabled: false,
  supported: false,
  toggleCursor: () => {},
});

export function useSantaCursor() {
  return useContext(SantaCursorContext);
}

/**
 * Custom Santa-Glove Desktop Cursor:
 * - Original lightweight SVG vector (Snow White glove, Velvet Burgundy cuff, Champagne Gold accent)
 * - Activates ONLY on desktop fine-pointer devices (`pointer: fine` & `hover: hover`)
 * - Never blocks pointer events (`pointer-events-none`)
 * - Zero React re-renders on mousemove (uses direct transform via requestAnimationFrame)
 * - Respects user toggle preference (persisted in localStorage) and falls back cleanly to native cursor
 */
export function SantaGloveCursorProvider({ children }: { children: ReactNode }) {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [pressed, setPressed] = useState(false);

  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef(0);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(pointer: fine) and (hover: hover)",
    ).matches;
    setSupported(finePointer);

    try {
      const saved = window.localStorage.getItem(CURSOR_PREF_KEY);
      if (saved === "off") {
        setEnabled(false);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const active = supported && enabled;

  useEffect(() => {
    const root = document.documentElement;
    if (!active) {
      root.classList.remove("ff-santa-cursor-active");
      setVisible(false);
      return;
    }

    root.classList.add("ff-santa-cursor-active");

    const scheduleRender = () => {
      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0;
        if (cursorElRef.current) {
          cursorElRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
        }
      });
    };

    const handleMove = (event: MouseEvent) => {
      posRef.current.x = event.clientX;
      posRef.current.y = event.clientY;
      scheduleRender();
      setVisible(true);

      const target = event.target as HTMLElement | null;
      if (!target) {
        setMode("default");
        return;
      }

      const disabledEl = target.closest(
        "button:disabled, input:disabled, [aria-disabled='true']",
      );
      if (disabledEl) {
        setMode("disabled");
        return;
      }

      const interactiveEl = target.closest(
        "a, button, [role='button'], [role='tab'], input, select, textarea, label, summary",
      );
      setMode(interactiveEl ? "pointer" : "default");
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleDown, { passive: true });
    window.addEventListener("mouseup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      root.classList.remove("ff-santa-cursor-active");
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [active]);

  const toggleCursor = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CURSOR_PREF_KEY, next ? "on" : "off");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const contextValue = useMemo(
    () => ({ enabled: active, supported, toggleCursor }),
    [active, supported, toggleCursor],
  );

  return (
    <SantaCursorContext.Provider value={contextValue}>
      {children}
      {active && (
        <div
          ref={cursorElRef}
          aria-hidden="true"
          data-testid="santa-glove-cursor"
          data-cursor-mode={mode}
          className="pointer-events-none fixed top-0 left-0 z-[100] will-change-transform"
          style={{
            opacity: visible ? (mode === "disabled" ? 0.5 : 1) : 0,
            transition: "opacity 120ms ease",
          }}
        >
          <div
            style={{
              transform: `translate(-6px, -4px) scale(${pressed ? 0.88 : mode === "pointer" ? 1.08 : 1})`,
              transition: "transform 110ms ease-out",
            }}
          >
            {/* Original custom illustrated Santa white-gloved hand SVG */}
            <svg
              width="30"
              height="34"
              viewBox="0 0 30 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                filter:
                  mode === "pointer"
                    ? "drop-shadow(0 0 6px rgba(216, 184, 120, 0.75)) drop-shadow(0 2px 4px rgba(16,35,29,0.55))"
                    : "drop-shadow(0 2px 4px rgba(16,35,29,0.55))",
              }}
            >
              {/* Pointing index finger + soft white Santa glove silhouette */}
              <path
                d="M7.5 3.5C7.5 2.1 8.6 1 10 1C11.4 1 12.5 2.1 12.5 3.5V12.2C13.1 11.7 13.8 11.4 14.6 11.4C15.9 11.4 17 12.2 17.3 13.3C17.9 12.9 18.6 12.7 19.3 12.7C20.7 12.7 21.8 13.6 22.1 14.8C22.6 14.5 23.2 14.4 23.8 14.4C25.3 14.4 26.5 15.6 26.5 17.1V21.2C26.5 24.4 24.2 26.8 21.1 27.2H11.6C9.1 27.2 7 25.6 5.9 23.4L3.2 17.9C2.6 16.7 3.1 15.2 4.3 14.6C5.5 14 6.9 14.5 7.5 15.6V3.5Z"
                fill="#FFFDF8"
                stroke="#10231D"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              {/* Subtle glove stitching lines */}
              <path
                d="M12.5 12.2V17.5M17.3 13.3V17.8M22.1 14.8V18.2"
                stroke="#D8B878"
                strokeOpacity="0.6"
                strokeWidth="1"
                strokeLinecap="round"
              />
              {/* Fluffy white trim above cuff */}
              <rect
                x="8.5"
                y="24.8"
                width="15.5"
                height="3.4"
                rx="1.7"
                fill="#F8F2E8"
                stroke="#D8B878"
                strokeWidth="0.9"
              />
              {/* Velvet Burgundy Santa cuff */}
              <rect
                x="9.5"
                y="27.6"
                width="13.5"
                height="4.8"
                rx="1.8"
                fill="#5C1728"
                stroke="#D8B878"
                strokeWidth="1"
              />
              {/* Champagne gold festive star/button detail on cuff */}
              <circle cx="16.25" cy="30" r="1.3" fill="#D8B878" />
            </svg>
          </div>
        </div>
      )}
    </SantaCursorContext.Provider>
  );
}
