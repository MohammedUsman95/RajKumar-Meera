"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { ASSETS } from "@/lib/assets";
import { INVITATION_WIDTH_CSS } from "./OpeningCover";

export interface BackgroundMusicHandle {
  /** Call synchronously inside a user gesture (e.g. wax seal tap) to start playback. */
  startFromGesture: () => void;
}

export const BackgroundMusic = forwardRef<BackgroundMusicHandle>(
  function BackgroundMusic(_props, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const userMutedRef = useRef(false);
    const wasPlayingBeforeHideRef = useRef(false);

    const playAudio = useCallback(() => {
      const audio = audioRef.current;
      if (!audio || !ASSETS.backgroundAudio) return;

      audio.muted = false;
      audio.volume = 1;
      const promise = audio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        startFromGesture() {
          if (userMutedRef.current) return;
          const audio = audioRef.current;
          if (!audio || !audio.paused) return;
          playAudio();
        },
      }),
      [playAudio]
    );

    // Attempt autoplay on mount; if blocked by browser policy, start on the first user gesture anywhere
    useEffect(() => {
      if (!ASSETS.backgroundAudio) return;
      const audio = audioRef.current;
      if (!audio) return;

      const tryAutoStart = () => {
        if (userMutedRef.current) return;
        if (!audio.paused) return;
        playAudio();
      };

      // Try immediately in case browser allows autoplay
      tryAutoStart();

      const handleFirstInteraction = (e: Event) => {
        if (userMutedRef.current) return;
        // Don't race with the mute/unmute toggle button itself
        if (
          toggleBtnRef.current &&
          e.target instanceof Node &&
          toggleBtnRef.current.contains(e.target)
        ) {
          return;
        }
        if (!audio.paused) return;
        playAudio();
      };

      window.addEventListener("pointerdown", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
      window.addEventListener("touchstart", handleFirstInteraction, {
        capture: true,
        passive: true,
      });
      window.addEventListener("click", handleFirstInteraction, {
        capture: true,
      });
      window.addEventListener("keydown", handleFirstInteraction, {
        capture: true,
      });

      return () => {
        window.removeEventListener("pointerdown", handleFirstInteraction, {
          capture: true,
        });
        window.removeEventListener("touchstart", handleFirstInteraction, {
          capture: true,
        });
        window.removeEventListener("click", handleFirstInteraction, {
          capture: true,
        });
        window.removeEventListener("keydown", handleFirstInteraction, {
          capture: true,
        });
      };
    }, [playAudio]);

    const handleToggle = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;

      if (!audio.paused) {
        userMutedRef.current = true;
        audio.pause();
        setIsPlaying(false);
      } else {
        userMutedRef.current = false;
        playAudio();
      }
    }, [playAudio]);

    // Pause cleanly when switching tabs/apps and resume on return
    useEffect(() => {
      const handleVisibilityChange = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (document.hidden) {
          wasPlayingBeforeHideRef.current = !audio.paused;
          if (!audio.paused) {
            audio.pause();
          }
        } else if (wasPlayingBeforeHideRef.current && !userMutedRef.current) {
          wasPlayingBeforeHideRef.current = false;
          playAudio();
        }
      };

      document.addEventListener("visibilitychange", handleVisibilityChange);
      return () => {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange
        );
      };
    }, [playAudio]);

    if (!ASSETS.backgroundAudio) return null;

    return (
      <>
        <audio
          ref={audioRef}
          src={ASSETS.backgroundAudio}
          loop
          preload="auto"
          playsInline
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          aria-hidden="true"
        />

        {/* Floating music toggle aligned to the top-right inside the invitation column */}
        <div
          style={{ width: INVITATION_WIDTH_CSS }}
          className="pointer-events-none fixed top-0 left-1/2 z-[60] flex -translate-x-1/2 justify-end p-3.5"
        >
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={handleToggle}
            aria-label={
              isPlaying ? "Pause background music" : "Play background music"
            }
            aria-pressed={isPlaying}
            title={isPlaying ? "Mute music" : "Play music"}
            className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e7cfa0]/60 bg-[#4a1417]/80 text-[#e7cfa0] shadow-[0_4px_16px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:bg-[#5c161a]/95 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e7cfa0]"
          >
            {isPlaying ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            )}
          </button>
        </div>
      </>
    );
  }
);
