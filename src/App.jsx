// Bizim Yıllık Rotamız - iPhone 13 optimizasyonlu
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function App() {
  React.useEffect(() => {
    const hideDemoSkipButton = () => {
      document.querySelectorAll('button').forEach((button) => {
        const text = (button.textContent || '').trim().toLocaleLowerCase('tr-TR');
        if (text === 'geç' || text === 'skip') {
          button.style.display = 'none';
          button.setAttribute('aria-hidden', 'true');
          button.setAttribute('tabindex', '-1');
        }
      });
    };

    hideDemoSkipButton();
    const observer = new MutationObserver(hideDemoSkipButton);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  const [showQuestion, setShowQuestion] = useState(false);
  const [noClicks, setNoClicks] = useState(0);
  const [isOpening, setIsOpening] = useState(false);
  const [envelopeVisible, setEnvelopeVisible] = useState(true);
  const [letterExpanded, setLetterExpanded] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [showMainGameQuestion, setShowMainGameQuestion] = useState(false);
  const [showRelationshipGame, setShowRelationshipGame] = useState(false);
  const [showRelationshipIntro, setShowRelationshipIntro] = useState(false);
  const [skipSignal, setSkipSignal] = useState(0);

  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return;

    const ensureMeta = (name, content, attr = "name") => {
      let element = document.head.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    const ensureLink = (rel, href) => {
      let element = document.head.querySelector(`link[rel="${rel}"]`);
      if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", rel);
        document.head.appendChild(element);
      }
      element.setAttribute("href", href);
    };

    ensureMeta("viewport", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
    ensureMeta("theme-color", "#f7efe7");
    ensureMeta("apple-mobile-web-app-capable", "yes");
    ensureMeta("apple-mobile-web-app-status-bar-style", "black-translucent");
    ensureMeta("apple-mobile-web-app-title", "Bizim Yıllık Rotamız");
    ensureMeta("mobile-web-app-capable", "yes");

    const iconSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" rx="42" fill="#f7efe7"/><circle cx="90" cy="90" r="58" fill="#c97e68"/><text x="90" y="112" font-size="72" text-anchor="middle" fill="#fff7ef">♥</text></svg>`);
    ensureLink("apple-touch-icon", `data:image/svg+xml,${iconSvg}`);

    const setAppHeight = () => {
      const height = window.visualViewport?.height || window.innerHeight;
      document.documentElement.style.setProperty("--app-height", `${height}px`);
      document.documentElement.style.setProperty("--app-width", `${window.innerWidth}px`);
    };

    setAppHeight();
    window.addEventListener("resize", setAppHeight);
    window.addEventListener("orientationchange", setAppHeight);
    window.visualViewport?.addEventListener("resize", setAppHeight);
    window.visualViewport?.addEventListener("scroll", setAppHeight);

    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";
    document.body.style.overflow = "hidden";

    const preventMultiTouchZoom = (event) => {
      if (event.touches && event.touches.length > 1) event.preventDefault();
    };

    let lastTouchEnd = 0;
    const preventDoubleTapZoom = (event) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) event.preventDefault();
      lastTouchEnd = now;
    };

    document.addEventListener("touchmove", preventMultiTouchZoom, { passive: false });
    document.addEventListener("touchend", preventDoubleTapZoom, { passive: false });

    return () => {
      document.removeEventListener("touchmove", preventMultiTouchZoom);
      document.removeEventListener("touchend", preventDoubleTapZoom);
      window.removeEventListener("resize", setAppHeight);
      window.removeEventListener("orientationchange", setAppHeight);
      window.visualViewport?.removeEventListener("resize", setAppHeight);
      window.visualViewport?.removeEventListener("scroll", setAppHeight);
    };
  }, []);

  const testMode = useMemo(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    let isCanvasPreview = false;
    try {
      isCanvasPreview = window.self !== window.top || window.location.hostname.includes("chatgpt.com");
    } catch (error) {
      isCanvasPreview = true;
    }
    return params.get("test") === "1" || isCanvasPreview;
  }, []);

  const yesScale = useMemo(() => Math.min(1 + noClicks * 0.12, 1.9), [noClicks]);
  const noScale = useMemo(() => Math.max(1 - noClicks * 0.08, 0.55), [noClicks]);

  const handleHeartClick = () => {
    if (isOpening) return;
    playUiSound("tap");
    vibrateSoft("tap");
    setShowQuestion(true);
  };

  const handleYes = () => {
    playUiSound("success");
    vibrateSoft("success");
    setShowQuestion(false);
    setIsOpening(true);
  };

  const handleNo = () => {
    triggerWrongFx();
    setNoClicks((prev) => prev + 1);
  };

  useEffect(() => {
    if (!isOpening) return;

    const hideEnvelope = setTimeout(() => setEnvelopeVisible(false), 760);
    const expandLetter = setTimeout(() => setLetterExpanded(true), 900);

    return () => {
      clearTimeout(hideEnvelope);
      clearTimeout(expandLetter);
    };
  }, [isOpening]);

  const handleQuickSkip = () => {
    if (!isOpening) {
      setShowQuestion(false);
      setIsOpening(true);
      setEnvelopeVisible(false);
      setLetterExpanded(true);
      return;
    }

    if (showRelationshipIntro && !showRelationshipGame) {
      setShowRelationshipIntro(false);
      setShowRelationshipGame(true);
      return;
    }

    if (!showGame && !showRelationshipGame) {
      setShowGame(true);
      return;
    }

    if (showGame && !showMainGameQuestion && !showRelationshipGame) {
      setShowMainGameQuestion(true);
      return;
    }

    if (showMainGameQuestion && !showRelationshipGame) {
      setShowMainGameQuestion(false);
      setShowGame(false);
      setShowRelationshipGame(true);
      return;
    }

    if (showRelationshipGame) {
      setSkipSignal((prev) => prev + 1);
    }
  };

  return (
    <main className="ios-app-height fixed inset-0 w-screen max-w-[100vw] overflow-hidden bg-[#f7efe7] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Kalam:wght@300;400;700&display=swap');

        html, body, #root {
          width: 100%;
          height: 100%;
          min-height: 100%;
          overflow: hidden;
          overscroll-behavior: none;
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
          touch-action: manipulation;
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #f7efe7;
          user-select: none;
          -webkit-user-select: none;
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .ios-scroll {
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
          touch-action: pan-y;
        }

        :root {
          --app-height: 100svh;
          --app-width: 100vw;
        }

        .ios-app-height {
          height: var(--app-height, 100svh) !important;
          min-height: var(--app-height, 100svh) !important;
          max-height: var(--app-height, 100svh) !important;
        }

        @supports (height: 100dvh) {
          .ios-app-height {
            height: var(--app-height, 100dvh) !important;
            min-height: var(--app-height, 100dvh) !important;
            max-height: var(--app-height, 100dvh) !important;
          }
        }

        .mobile-gpu {
          transform: translateZ(0);
          backface-visibility: hidden;
          will-change: transform, opacity;
        }

        /*
          Kesin iPhone/Vercel hizalama düzeltmesi:
          Framer Motion inline transform yazınca Tailwind'in -translate-x/-translate-y
          merkezleme transform'u eziliyordu. transform'u zorla değiştirmek yerine
          modern CSS translate özelliğiyle sadece eksik merkezleme payını ekliyoruz.
          Böylece zarf, Shrek kartları, popup'lar ve oyun ekranları iPhone'da ortada kalır.
        */
        [style*="transform"][class~="left-1/2"][class~="-translate-x-1/2"] {
          translate: -50% 0 !important;
        }

        [style*="transform"][class~="left-1/2"][class~="top-1/2"][class~="-translate-x-1/2"][class~="-translate-y-1/2"] {
          translate: -50% -50% !important;
        }

        [style*="transform"][class~="left-1/2"][class~="-translate-x-1/2"] [style*="transform"][class~="left-1/2"][class~="-translate-x-1/2"] {
          translate: -50% 0 !important;
        }

        .absolute.inset-0,
        .fixed.inset-0 {
          transform-origin: center center !important;
        }

        @media (max-width: 430px) {
          .soft-heavy-shadow {
            box-shadow: 0 10px 24px rgba(96,60,45,0.12) !important;
          }

          .mobile-reduce-blur,
          .backdrop-blur-xl,
          .backdrop-blur-md {
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }

          .blur-3xl,
          .blur-2xl {
            filter: blur(16px) !important;
          }

          .mobile-gpu {
            will-change: auto !important;
          }
        }

        @media (max-width: 390px), (max-height: 760px) {
          .iphone13-scale {
            transform: scale(0.94);
            transform-origin: center;
          }

          .iphone13-compact-card {
            padding: 14px !important;
            border-radius: 24px !important;
          }

          .iphone13-small-text {
            font-size: 12px !important;
            line-height: 1.35 !important;
          }
        }

        input, textarea, select {
          user-select: text;
          -webkit-user-select: text;
          font-size: 16px;
        }

        button {
          touch-action: manipulation;
        }

        @keyframes softWrongShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-5px) rotate(-0.35deg); }
          40% { transform: translateX(5px) rotate(0.35deg); }
          60% { transform: translateX(-3px) rotate(-0.2deg); }
          80% { transform: translateX(3px) rotate(0.2deg); }
        }

        body.screen-shake {
          animation: softWrongShake 0.34s ease-in-out;
        }

        @keyframes softGlowPulse {
          0% { opacity: 0; transform: scale(0.7); }
          38% { opacity: 0.9; transform: scale(1.08); }
          100% { opacity: 0; transform: scale(1.45); }
        }
      `}</style>

      <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[390px] items-center justify-center overflow-hidden px-3 py-4 sm:px-4 sm:py-5">
        <BackgroundGlow />
        <FloatingParticles />

        <div className="iphone13-scale relative z-10 h-[min(548px,calc(var(--app-height,100svh)-42px))] w-[min(350px,calc(100vw-28px))]">
          <AnimatePresence>
            {showQuestion && !isOpening && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mobile-reduce-blur soft-heavy-shadow absolute left-1/2 top-[28px] z-50 w-[min(320px,calc(100vw-42px))] -translate-x-1/2 rounded-[26px] border border-white/60 bg-white/78 p-4 shadow-[0_18px_44px_rgba(93,62,48,0.18)] backdrop-blur-xl"
              >
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, duration: 0.35 }}
                  className="mb-4 text-center text-[24px] font-semibold text-[#5c3d31]"
                >
                  aşkım emin misin?
                </motion.div>

                <div className="flex flex-col items-center gap-3">
                  <motion.button
                    onClick={handleYes}
                    animate={{ scale: yesScale }}
                    whileTap={{ scale: yesScale * 0.96 }}
                    transition={{ type: "spring", stiffness: 230, damping: 14 }}
                    className="rounded-full bg-[#c97e68] px-5 py-3 text-center text-sm font-semibold text-white shadow-[0_10px_25px_rgba(132,85,67,0.25)]"
                  >
                    evet aşkım eminim
                  </motion.button>

                  <motion.button
                    onClick={handleNo}
                    animate={{ scale: noScale }}
                    whileTap={{ scale: noScale * 0.95 }}
                    transition={{ type: "spring", stiffness: 230, damping: 14 }}
                    className="rounded-full bg-[#f3e1d7] px-5 py-3 text-center text-sm font-medium text-[#7a5648] shadow-[0_10px_22px_rgba(132,85,67,0.1)]"
                  >
                    hayır aşkım emin değilim
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <LetterPaper
            isOpening={isOpening}
            letterExpanded={letterExpanded}
            onOpenGame={() => setShowGame(true)}
          />

          <AnimatePresence>
            {envelopeVisible && <Envelope isOpening={isOpening} onHeartClick={handleHeartClick} />}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showGame && !showRelationshipGame && (
            <RunnerGame onWinComplete={() => setShowMainGameQuestion(true)} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showMainGameQuestion && !showRelationshipGame && (
            <MainGameQuestion
              onYes={() => {
                setShowMainGameQuestion(false);
                setShowGame(false);
                setShowRelationshipIntro(true);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showRelationshipIntro && (
            <MainGameIntro
              onComplete={() => {
                setShowRelationshipIntro(false);
                setShowRelationshipGame(true);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>{showRelationshipGame && <RelationshipEscapeRoomGame skipSignal={skipSignal} />}</AnimatePresence>
      </div>
    </main>
  );
}

function BackgroundGlow() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[18%] h-64 w-64 -translate-x-1/2 rounded-full bg-[#ffd6c2]/55 blur-2xl" />
      <div className="absolute -right-24 bottom-[18%] h-48 w-48 rounded-full bg-[#e8b7a0]/38 blur-2xl" />
      <div className="absolute -left-20 top-[55%] h-40 w-40 rounded-full bg-[#fff1da]/42 blur-2xl" />
    </div>
  );
}

function FloatingParticles() {
  const isSmallMobile = typeof window !== "undefined" && window.innerWidth <= 430;
  if (isSmallMobile) return null;

  const particles = [
    { left: "14%", top: "18%", size: 8, delay: 0.1, duration: 5.8 },
    { left: "78%", top: "21%", size: 5, delay: 0.4, duration: 6.4 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-[1]">
      {particles.map((item, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 10, scale: 0.5 }}
          animate={{ opacity: [0, 0.55, 0], y: [-6, -28, -48], scale: [0.7, 1, 0.8] }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-white/75"
          style={{ left: item.left, top: item.top, width: item.size, height: item.size }}
        />
      ))}
    </div>
  );
}

function Envelope({ isOpening, onHeartClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 70, rotate: -4, scale: 0.82 }}
      animate={{
        opacity: 1,
        y: isOpening ? 18 : [0, -9, 0],
        rotate: isOpening ? 0 : [0, 1.5, 0],
        scale: isOpening ? 0.94 : 1,
      }}
      exit={{ opacity: 0, scale: 0.82, y: 46, filter: "blur(7px)" }}
      transition={{
        opacity: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        y: isOpening
          ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          : { duration: 3.4, delay: 0.9, repeat: Infinity, ease: "easeInOut" },
        rotate: isOpening
          ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          : { duration: 3.4, delay: 0.9, repeat: Infinity, ease: "easeInOut" },
      }}
      className="absolute left-1/2 top-[230px] z-20 h-[190px] w-[285px] -translate-x-1/2"
    >
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.38, 0.22] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-8 left-1/2 h-12 w-64 -translate-x-1/2 rounded-full bg-[#7b4b39] blur-2xl"
      />

      <div className="absolute bottom-0 left-0 h-[154px] w-full overflow-hidden rounded-[28px] bg-[#e0a184] shadow-[0_30px_70px_rgba(93,62,48,0.25)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#f4c3aa] via-[#e7a68b] to-[#c97e68]" />
        <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.75) 0 1px, transparent 1px), radial-gradient(circle at 70% 60%, rgba(100,50,35,0.22) 0 1px, transparent 1px)", backgroundSize: "18px 18px, 24px 24px" }} />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.16),transparent_36%,rgba(90,45,30,0.08)_68%,transparent)]" />

        <motion.div
          initial={{ rotateX: 0 }}
          animate={isOpening ? { rotateX: -30 } : { rotateX: [0, -8, 0] }}
          transition={
            isOpening
              ? { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
              : { duration: 3.2, delay: 0.9, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute left-0 top-0 h-0 w-0 origin-top border-l-[142.5px] border-r-[142.5px] border-t-[92px] border-l-transparent border-r-transparent border-t-[#ffd1bd]"
          style={{ transformStyle: "preserve-3d" }}
        />

        <div className="absolute bottom-0 left-0 h-0 w-0 border-b-[112px] border-r-[150px] border-b-[#d28b72] border-r-transparent" />
        <div className="absolute bottom-0 right-0 h-0 w-0 border-b-[112px] border-l-[150px] border-b-[#d9977d] border-l-transparent" />
        <div className="absolute bottom-0 left-1/2 h-0 w-0 -translate-x-1/2 border-b-[84px] border-l-[142.5px] border-r-[142.5px] border-b-[#f2b79e] border-l-transparent border-r-transparent" />

        {!isOpening && (
          <motion.button
            onClick={onHeartClick}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [1, 1.08, 1], opacity: 1 }}
            whileTap={{ scale: 0.92 }}
            transition={{
              opacity: { duration: 0.7, delay: 1.1 },
              scale: { duration: 1.8, delay: 1.1, repeat: Infinity, ease: "easeInOut" },
            }}
            className="absolute left-1/2 top-[68px] z-30 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full border border-[#f6c5c9]/70 bg-[#b94f63] shadow-[0_14px_30px_rgba(102,64,48,0.28)] before:absolute before:inset-2 before:rounded-full before:border before:border-white/25"
            aria-label="Zarfı aç"
          >
            <span className="relative z-10 text-2xl text-[#fff7ef]">♥</span>
            <span className="absolute -bottom-2 left-3 h-4 w-3 rounded-b-full bg-[#b94f63]" />
            <span className="absolute -bottom-3 right-4 h-5 w-3 rounded-b-full bg-[#b94f63]" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

function LetterPaper({ isOpening, letterExpanded, onOpenGame }) {
  const [startWriting, setStartWriting] = useState(false);
  const [writingFinished, setWritingFinished] = useState(false);

  useEffect(() => {
    if (!letterExpanded) {
      setStartWriting(false);
      setWritingFinished(false);
      return;
    }

    const startTimer = setTimeout(() => setStartWriting(true), 560);
    const finishTimer = setTimeout(() => setWritingFinished(true), 15100);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(finishTimer);
    };
  }, [letterExpanded]);

  return (
    <AnimatePresence>
      {isOpening && (
        <motion.div
          initial={{ opacity: 0, y: 330, x: "-50%", scale: 0.72, rotate: -1.5 }}
          animate={
            letterExpanded
              ? { opacity: 1, y: 82, x: "-50%", scale: 1.04, rotate: 0 }
              : { opacity: 1, y: 205, x: "-50%", scale: 0.86, rotate: -1 }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: letterExpanded ? 0.95 : 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-1/2 top-0 z-30 h-[388px] w-[268px] rounded-[26px] bg-[#fffdf8] shadow-[0_30px_80px_rgba(91,59,45,0.22)]"
        >
          <div className="absolute inset-0 rounded-[26px] border border-[#f1e2d8]" />
          <div className="absolute inset-[10px] rounded-[20px] border border-[#f7ebe3]" />
          <div className="absolute inset-0 rounded-[26px] opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 18% 16%, rgba(115,75,55,0.18) 0 1px, transparent 1px), radial-gradient(circle at 78% 44%, rgba(255,255,255,0.9) 0 1px, transparent 1px)", backgroundSize: "20px 20px, 26px 26px" }} />
          <div className="absolute inset-x-6 top-[52px] h-[1px] bg-[#eadfd8]/45" />
          <div className="absolute inset-x-6 top-[80px] h-[1px] bg-[#eadfd8]/32" />
          <div className="absolute left-1/2 top-5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-[#efe0d5]" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: letterExpanded ? 1 : 0.6 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 rounded-[26px] bg-gradient-to-b from-white/50 via-transparent to-[#fdf6ef]/45"
          />

          <CanvasHandwritingNote startWriting={startWriting} />

          <AnimatePresence>
            {writingFinished && (
              <motion.button
                onClick={() => {
                  playUiSound("tap");
                  vibrateSoft("tap");
                  onOpenGame?.();
                }}
                initial={{ opacity: 0, scale: 0.2, rotate: -20 }}
                animate={{ opacity: 1, scale: [1, 1.12, 1], rotate: 0 }}
                exit={{ opacity: 0, scale: 0.7 }}
                whileTap={{ scale: 0.86 }}
                transition={{
                  opacity: { duration: 0.45 },
                  rotate: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
                }}
                className="absolute bottom-[18px] right-[25px] z-30 grid h-12 w-12 place-items-center rounded-full border border-white/80 bg-[#fff1f3] text-[25px] text-[#c0576b] shadow-[0_12px_32px_rgba(137,75,88,0.22)]"
                aria-label="Oyunu aç"
              >
                ♥
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

let sharedAudioContext = null;
let ambienceNode = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedAudioContext) sharedAudioContext = new AudioContextClass();
  if (sharedAudioContext.state === "suspended" && sharedAudioContext.resume) {
    sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

function playTone({ frequency = 520, duration = 0.12, type = "sine", volume = 0.04, delay = 0 }) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playUiSound(type) {
  if (type === "tap") {
    playTone({ frequency: 560, duration: 0.055, type: "sine", volume: 0.025 });
    return;
  }
  if (type === "success") {
    playTone({ frequency: 620, duration: 0.11, type: "sine", volume: 0.035 });
    playTone({ frequency: 880, duration: 0.16, type: "sine", volume: 0.03, delay: 0.09 });
    return;
  }
  if (type === "wrong") {
    playTone({ frequency: 190, duration: 0.09, type: "triangle", volume: 0.035 });
    playTone({ frequency: 145, duration: 0.08, type: "triangle", volume: 0.025, delay: 0.07 });
    return;
  }
  if (type === "jump") {
    playTone({ frequency: 420, duration: 0.08, type: "square", volume: 0.018 });
    playTone({ frequency: 690, duration: 0.08, type: "sine", volume: 0.026, delay: 0.035 });
    return;
  }
  if (type === "paper") {
    playTone({ frequency: 260, duration: 0.18, type: "triangle", volume: 0.022 });
    playTone({ frequency: 330, duration: 0.16, type: "triangle", volume: 0.018, delay: 0.12 });
    return;
  }
  if (type === "seal") {
    playTone({ frequency: 150, duration: 0.12, type: "sine", volume: 0.04 });
    playTone({ frequency: 360, duration: 0.18, type: "triangle", volume: 0.025, delay: 0.08 });
  }
}

function vibrateSoft(type = "tap") {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  const patterns = {
    tap: 12,
    success: [18, 35, 22],
    wrong: [22, 28, 22],
    jump: 10,
    seal: [35, 30, 45],
  };
  navigator.vibrate(patterns[type] || 10);
}

function triggerWrongFx() {
  playUiSound("wrong");
  vibrateSoft("wrong");
  if (typeof document !== "undefined") {
    document.body.classList.remove("screen-shake");
    void document.body.offsetWidth;
    document.body.classList.add("screen-shake");
    window.setTimeout(() => document.body.classList.remove("screen-shake"), 380);
  }
}

function startRomanticAmbience() {
  // iOS/Safari'de sürekli oscillator sesi rahatsız edici bir uğultuya dönüşebildiği için ambience kapalı.
  stopRomanticAmbience();
}

function stopRomanticAmbience() {
  const ctx = getAudioContext();
  if (!ctx || !ambienceNode) return;
  try {
    ambienceNode.gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    ambienceNode.oscillators.forEach((osc) => {
      try {
        osc.stop(ctx.currentTime + 0.14);
      } catch (error) {
        // ignore stopped oscillator
      }
    });
  } finally {
    ambienceNode = null;
  }
}

function CanvasHandwritingNote({ startWriting }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let cancelled = false;

    const WIDTH = 220;
    const HEIGHT = 310;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);

    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    canvas.style.width = `${WIDTH}px`;
    canvas.style.height = `${HEIGHT}px`;
    canvas.style.transform = "translateZ(0)";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const roundRect = (context, x, y, w, h, r) => {
      context.beginPath();
      context.moveTo(x + r, y);
      context.lineTo(x + w - r, y);
      context.quadraticCurveTo(x + w, y, x + w, y + r);
      context.lineTo(x + w, y + h - r);
      context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      context.lineTo(x + r, y + h);
      context.quadraticCurveTo(x, y + h, x, y + h - r);
      context.lineTo(x, y + r);
      context.quadraticCurveTo(x, y, x + r, y);
      context.closePath();
    };

    const drawPen = (context, x, y, angle) => {
      context.save();
      context.translate(x, y);
      context.rotate(angle);

      context.fillStyle = "rgba(70,40,40,0.10)";
      context.beginPath();
      context.ellipse(0, 10, 9, 4, 0, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = "#e3a8af";
      roundRect(context, -3.5, -18, 7, 18, 3.5);
      context.fill();

      context.fillStyle = "#f2cbd0";
      roundRect(context, -3.5, -4, 7, 6, 2.5);
      context.fill();

      context.fillStyle = "#d6b27b";
      context.beginPath();
      context.moveTo(-3.5, 2);
      context.lineTo(3.5, 2);
      context.lineTo(0, 9);
      context.closePath();
      context.fill();

      context.fillStyle = "#4d3c34";
      roundRect(context, -0.8, 8.2, 1.6, 2.8, 0.8);
      context.fill();

      context.fillStyle = "rgba(255,255,255,0.42)";
      roundRect(context, -2.4, -14.5, 2.4, 6, 1.2);
      context.fill();

      context.restore();
    };

    const rawLines = [
      { text: "Canım sevgilim,", x: 10, y: 28, fontSize: 21, duration: 1.15 },
      { text: "Seninle geçen her gün", x: 10, y: 55, fontSize: 19, duration: 1.35 },
      { text: "kalbimde daha da", x: 10, y: 82, fontSize: 19, duration: 1.1 },
      { text: "güzelleşiyor.", x: 10, y: 109, fontSize: 19, duration: 0.95 },
      { text: "Gülüşün içimi ısıtıyor,", x: 10, y: 141, fontSize: 19, duration: 1.35 },
      { text: "yanımda oluşun bana", x: 10, y: 168, fontSize: 19, duration: 1.25 },
      { text: "huzur veriyor.", x: 10, y: 195, fontSize: 19, duration: 0.95 },
      { text: "İyi ki sen, iyi ki biz...", x: 10, y: 227, fontSize: 19, duration: 1.25 },
      { text: "Yıl dönümümüz kutlu olsun", x: 10, y: 254, fontSize: 18, duration: 1.5 },
      { text: "aşkım.", x: 10, y: 281, fontSize: 19, duration: 0.75 },
    ];

    const prepareLines = async () => {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {}
      }

      return rawLines.map((line) => {
        ctx.font = `600 ${line.fontSize}px Kalam, "Segoe Print", "Bradley Hand", cursive`;
        const width = ctx.measureText(line.text).width;
        return { ...line, width };
      });
    };

    const start = async () => {
      const lines = await prepareLines();
      if (cancelled) return;

      let cursor = 0;
      const timeline = lines.map((line) => {
        const startAt = cursor;
        const endAt = startAt + line.duration;
        cursor = endAt + 0.16;
        return { ...line, start: startAt, end: endAt };
      });

      const totalDuration = cursor + 0.2;

      if (!startWriting) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        return;
      }

      const startTime = performance.now();

      const render = (elapsed) => {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        let activePen = null;

        timeline.forEach((line, index) => {
          const progress = clamp((elapsed - line.start) / line.duration, 0, 1);

          ctx.font = `600 ${line.fontSize}px Kalam, "Segoe Print", "Bradley Hand", cursive`;
          ctx.fillStyle = "#6b4a42";

          if (progress >= 1) {
            ctx.globalAlpha = 1;
            ctx.shadowColor = "transparent";
            ctx.shadowBlur = 0;
            ctx.fillText(line.text, line.x, line.y);
            return;
          }

          if (progress <= 0) return;

          const easedProgress = 1 - Math.pow(1 - progress, 1.18);
          const revealX = line.x + line.width * easedProgress;

          ctx.save();
          ctx.beginPath();
          ctx.rect(line.x - 3, line.y - line.fontSize - 4, Math.max(0, revealX - line.x + 8), line.fontSize + 12);
          ctx.clip();
          ctx.shadowColor = "rgba(107,74,66,0.10)";
          ctx.shadowBlur = 0.35;
          ctx.fillText(line.text, line.x, line.y);
          ctx.restore();

          const penX = revealX;
          const penY =
            line.y -
            10 +
            Math.sin(easedProgress * 7.5 + index * 0.8) * 0.8 +
            Math.sin(easedProgress * 18) * 0.25;

          const angle = -0.62 + Math.sin(easedProgress * 8) * 0.05;
          activePen = { x: penX, y: penY, angle };
        });

        if (activePen) drawPen(ctx, activePen.x, activePen.y, activePen.angle);

        if (!cancelled && elapsed < totalDuration) {
          rafId = window.setTimeout(() => {
            requestAnimationFrame((now) => render((now - startTime) / 1000));
          }, 16);
        }
      };

      rafId = requestAnimationFrame((now) => render((now - startTime) / 1000));
    };

    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
    };
  }, [startWriting]);

  return <canvas ref={canvasRef} className="absolute left-[24px] top-[52px] z-10 h-[310px] w-[220px]" />;
}

function RunnerGame({ onWinComplete }) {
  const [status, setStatus] = useState("ready");
  const [world, setWorld] = useState({ jumpY: 0, obstacles: [], collectibles: [], progress: 0, memories: [] });
  const statusRef = useRef("ready");
  const jumpYRef = useRef(0);
  const velocityRef = useRef(0);
  const obstaclesRef = useRef([]);
  const collectiblesRef = useRef([]);
  const memoriesRef = useRef([]);
  const collectSpawnTimerRef = useRef(1.05);
  const progressRef = useRef(0);
  const lastTimeRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const rafRef = useRef(0);
  const winTriggeredRef = useRef(false);

  const syncStatus = (next) => {
    statusRef.current = next;
    setStatus(next);
  };

  const resetGame = () => {
    jumpYRef.current = 0;
    velocityRef.current = 0;
    obstaclesRef.current = [];
    collectiblesRef.current = [];
    memoriesRef.current = [];
    progressRef.current = 0;
    spawnTimerRef.current = 0;
    collectSpawnTimerRef.current = 1.05;
    setWorld({ jumpY: 0, obstacles: [], collectibles: [], progress: 0, memories: [] });
    syncStatus("ready");
  };

  const jump = () => {
    if (statusRef.current === "won" || statusRef.current === "fight") return;
    if (statusRef.current === "lost") {
      playUiSound("tap");
      vibrateSoft("tap");
      resetGame();
      return;
    }
    if (statusRef.current === "ready") {
      playUiSound("success");
      vibrateSoft("success");
      syncStatus("playing");
    }
    if (jumpYRef.current <= 2) {
      playUiSound("jump");
      vibrateSoft("jump");
      velocityRef.current = 440;
    }
  };

  useEffect(() => {
    if (status === "won" && !winTriggeredRef.current) {
      winTriggeredRef.current = true;
      const timer = setTimeout(() => {
        onWinComplete?.();
      }, 2800);

      return () => clearTimeout(timer);
    }

    if (status !== "won") {
      winTriggeredRef.current = false;
    }
  }, [status, onWinComplete]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const tick = (time) => {
      const previous = lastTimeRef.current || time;
      const dt = Math.min((time - previous) / 1000, 0.034);
      lastTimeRef.current = time;

      if (statusRef.current === "playing") {
        velocityRef.current -= 1250 * dt;
        jumpYRef.current += velocityRef.current * dt;

        if (jumpYRef.current <= 0) {
          jumpYRef.current = 0;
          velocityRef.current = 0;
        }

        progressRef.current = Math.min(100, progressRef.current + dt * 3.05);
        spawnTimerRef.current -= dt;
        collectSpawnTimerRef.current -= dt;

        const difficulty = Math.min(progressRef.current / 100, 1);
        const speed = 158 + difficulty * 118;

        if (spawnTimerRef.current <= 0 && progressRef.current < 90) {
          const bigObstacleChance = 0.42 + difficulty * 0.12;
          const size = Math.random() < bigObstacleChance ? 34 : 26;

          obstaclesRef.current = [
            ...obstaclesRef.current,
            {
              id: `${time}-${Math.random()}`,
              x: 340,
              width: size > 30 ? 23 : 19,
              height: size,
            },
          ];

          const minSpawnGap = 0.84;
          const maxSpawnGap = 1.42;
          const nextGap = maxSpawnGap - difficulty * 0.42;
          spawnTimerRef.current = Math.max(minSpawnGap, nextGap) + Math.random() * 0.18;
        }

        obstaclesRef.current = obstaclesRef.current
          .map((obstacle) => ({ ...obstacle, x: obstacle.x - speed * dt }))
          .filter((obstacle) => obstacle.x > -50);

        if (collectSpawnTimerRef.current <= 0 && progressRef.current < 88) {
          const memoryTypes = [
            { id: "heart", icon: "♥", label: "kalp" },
            { id: "coffee", icon: "☕", label: "kahve" },
            { id: "book", icon: "📚", label: "kitap" },
            { id: "note", icon: "▤", label: "peçete" },
            { id: "phone", icon: "☎", label: "telefon" },
          ];
          const type = memoryTypes[memoriesRef.current.length % memoryTypes.length];
          collectiblesRef.current = [
            ...collectiblesRef.current,
            {
              id: `${time}-memory-${Math.random()}`,
              x: 342,
              y: Math.random() > 0.55 ? 198 : 214,
              ...type,
            },
          ];
          collectSpawnTimerRef.current = 2.2 + Math.random() * 0.8;
        }

        collectiblesRef.current = collectiblesRef.current
          .map((item) => ({ ...item, x: item.x - speed * dt }))
          .filter((item) => item.x > -50);

        const player = {
          left: 52,
          right: 92,
          top: 250 - 70 - jumpYRef.current,
          bottom: 250 - jumpYRef.current,
        };

        const hit = obstaclesRef.current.some((obstacle) => {
          const object = {
            left: obstacle.x,
            right: obstacle.x + obstacle.width,
            top: 250 - obstacle.height,
            bottom: 250,
          };
          return (
            player.left < object.right - 5 &&
            player.right > object.left + 5 &&
            player.top < object.bottom - 5 &&
            player.bottom > object.top + 8
          );
        });

        const collectedIds = [];
        collectiblesRef.current.forEach((item) => {
          const object = {
            left: item.x + 1,
            right: item.x + 31,
            top: item.y + 1,
            bottom: item.y + 31,
          };
          const isActuallyJumping = jumpYRef.current > 8;
          const caught =
            isActuallyJumping &&
            player.left < object.right &&
            player.right > object.left &&
            player.top < object.bottom &&
            player.bottom > object.top;

          if (caught) {
            collectedIds.push(item.id);
            memoriesRef.current = [...memoriesRef.current, item].slice(0, 5);
            playUiSound("tap");
            vibrateSoft("tap");
          }
        });

        if (collectedIds.length) {
          collectiblesRef.current = collectiblesRef.current.filter((item) => !collectedIds.includes(item.id));
        }

        if (hit) {
          triggerWrongFx();
          syncStatus("lost");
        }
        if (progressRef.current >= 100) {
          obstaclesRef.current = [];
          collectiblesRef.current = [];
          playUiSound("success");
          vibrateSoft("success");
          syncStatus("fight");
          window.setTimeout(() => {
            playUiSound("success");
            vibrateSoft("success");
            syncStatus("won");
          }, 2400);
        }

        setWorld({
          jumpY: jumpYRef.current,
          obstacles: obstaclesRef.current,
          collectibles: collectiblesRef.current,
          progress: progressRef.current,
          memories: memoriesRef.current,
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const difficultyVisual = Math.min(world.progress / 100, 1);
  const runCycleDuration = Math.max(0.18, 0.34 - difficultyVisual * 0.14);
  const floorDuration = Math.max(0.58, 1.2 - difficultyVisual * 0.52);

  return (
    <motion.div
      initial={{ opacity: 0, y: 80, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.96 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="mobile-reduce-blur absolute inset-0 z-[100] flex items-center justify-center bg-[#f7efe7]/78 px-3 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onPointerDown={jump}
        style={{ height: "min(500px, calc(var(--app-height, 100svh) - 24px))" }}
        className="mobile-gpu soft-heavy-shadow relative w-full max-w-[364px] overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-b from-[#fff6ed] via-[#fee8dc] to-[#f9c8af] shadow-[0_22px_58px_rgba(96,60,45,0.20)]"
      >
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-5">
          <div className="rounded-full bg-white/55 px-3 py-2 text-xs font-semibold text-[#7a5145] shadow-sm backdrop-blur-md">
            Yakışıklı Shrek Run
          </div>
          <div className="h-3 w-[130px] overflow-hidden rounded-full bg-white/55 shadow-inner">
            <motion.div
              className="h-full rounded-full bg-[#c97e68]"
              animate={{ width: `${world.progress}%` }}
              transition={{ duration: 0.18 }}
            />
          </div>
        </div>

        <div className="absolute left-5 top-[58px] z-20 flex max-w-[280px] gap-1.5">
          {world.memories.map((memory) => (
            <motion.div
              key={memory.id}
              initial={{ opacity: 0, y: 8, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="grid h-8 w-8 place-items-center rounded-full border border-white/70 bg-white/72 text-[14px] font-bold text-[#8a5b4d] shadow-[0_8px_18px_rgba(96,60,45,0.12)]"
            >
              {memory.icon}
            </motion.div>
          ))}
        </div>

        <Clouds />
        <RunnerFloor duration={floorDuration} />

        <AnimatePresence>
          {status === "ready" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              className="absolute left-1/2 top-[102px] z-30 w-[285px] -translate-x-1/2 rounded-[26px] border border-white/70 bg-white/65 p-5 text-center shadow-[0_18px_55px_rgba(96,60,45,0.18)] backdrop-blur-xl"
            >
              <div className="text-[21px] font-bold leading-tight text-[#5c3d31]">
                Yakışıklı Shrek, Fiona’yı Lord Farquaad’dan kurtar!
              </div>
              <div className="mt-2 text-sm leading-5 text-[#7a5145]">
                Ekrana dokun veya boşluk tuşuna bas. Yakışıklı Shrek ile engelleri aş,
                finale ulaşıp Fiona’yı Lord Farquaad’dan kurtar.
              </div>
              <button className="mt-4 rounded-full bg-[#c97e68] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(132,85,67,0.24)]">
                başla aşkım
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {status === "lost" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="absolute left-1/2 top-[116px] z-40 w-[270px] -translate-x-1/2 rounded-[26px] border border-white/70 bg-white/70 p-5 text-center shadow-[0_18px_55px_rgba(96,60,45,0.18)] backdrop-blur-xl"
            >
              <div className="text-2xl font-bold text-[#5c3d31]">Bir daha deneyelim</div>
              <div className="mt-2 text-sm text-[#7a5145]">Kalbe ulaşmak için bir zıplama daha.</div>
              <button
                onPointerDown={(event) => {
                  event.stopPropagation();
                  resetGame();
                }}
                className="mt-4 rounded-full bg-[#c97e68] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(132,85,67,0.24)]"
              >
                tekrar dene
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {status === "playing" && (
          <>
            <motion.div
              className="absolute left-[52px] z-20"
              animate={{ bottom: 72 + world.jumpY }}
              transition={{ type: "spring", stiffness: 900, damping: 42, mass: 0.5 }}
            >
              <StickPerson running={status === "playing"} runCycleDuration={runCycleDuration} />
              <div className="mt-1 -ml-6 w-[92px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
                Yakışıklı Shrek
              </div>
            </motion.div>

            {world.obstacles.map((obstacle) => (
              <Obstacle key={obstacle.id} obstacle={obstacle} />
            ))}

            {world.collectibles.map((item) => (
              <RunnerCollectible key={item.id} item={item} />
            ))}

            <motion.div
              className="absolute bottom-[86px] right-[34px] z-30 opacity-100"
              animate={{ x: [0, -4, 0], y: [0, -2, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="absolute -left-[52px] top-0 z-40 scale-[0.92]">
                <LordFarquaadMini />
              </div>
              <StickWoman trapped />
              <div className="mt-1 -ml-5 w-[82px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
                Fiona
              </div>
            </motion.div>
          </>
        )}

        <AnimatePresence>
          {status === "fight" && <FightScene />}
          {status === "won" && <RescueFinal />}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function RunnerCollectible({ item }) {
  return (
    <motion.div
      className="absolute z-20 grid h-8 w-8 place-items-center rounded-full border border-white/75 bg-white/78 text-[16px] font-bold text-[#9a5a56] shadow-[0_10px_22px_rgba(96,60,45,0.16)]"
      style={{ left: item.x, top: item.y }}
      animate={{ y: [0, -6, 0], rotate: [0, 6, -4, 0], scale: [1, 1.08, 1] }}
      transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
    >
      {item.icon}
    </motion.div>
  );
}

function MainGameQuestion({ onYes }) {
  const [noClicks, setNoClicks] = useState(0);

  const yesScale = Math.min(1 + noClicks * 0.12, 1.95);
  const noScale = Math.max(1 - noClicks * 0.08, 0.48);

  return (
    <motion.div
      initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
      animate={{ opacity: 1, backdropFilter: "blur(10px)" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="absolute inset-0 z-[120] flex items-center justify-center bg-[#f7efe7]/65 px-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[340px] rounded-[30px] border border-white/70 bg-white/75 p-6 text-center shadow-[0_24px_70px_rgba(96,60,45,0.22)] backdrop-blur-xl"
      >
        <motion.div
          className="absolute -top-6 left-1/2 -translate-x-1/2 text-[30px] text-[#c0576b]"
          animate={{ y: [0, -6, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          ♥
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
          className="mt-2 text-[28px] font-bold leading-tight text-[#5c3d31]"
        >
          asıl oyuna geçmek ister misin?
        </motion.h2>

        <div className="mt-6 flex flex-col items-center gap-4">
          <motion.button
            onClick={() => {
              playUiSound("success");
              vibrateSoft("success");
              startRomanticAmbience();
              onYes?.();
            }}
            animate={{ scale: yesScale }}
            whileTap={{ scale: yesScale * 0.96 }}
            transition={{ type: "spring", stiffness: 240, damping: 14 }}
            className="rounded-full bg-[#c97e68] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(132,85,67,0.24)]"
          >
            evet aşkım isterim
          </motion.button>

          <motion.button
            onClick={() => {
              triggerWrongFx();
              setNoClicks((prev) => prev + 1);
            }}
            animate={{ scale: noScale }}
            whileTap={{ scale: noScale * 0.96 }}
            transition={{ type: "spring", stiffness: 240, damping: 14 }}
            className="rounded-full bg-[#f4e3d9] px-6 py-3 text-sm font-medium text-[#7a5648] shadow-[0_10px_22px_rgba(132,85,67,0.10)]"
          >
            hayır aşkım istemem
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function MainGameIntro({ onComplete }) {
  useEffect(() => {
    playUiSound("paper");
    const timer = window.setTimeout(() => onComplete?.(), 2850);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="absolute inset-0 z-[128] grid place-items-center overflow-hidden bg-[#3a2722]/68 px-4 backdrop-blur-xl"
    >
      <motion.div
        className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe6d5]/50 blur-3xl"
        animate={{ scale: [0.55, 1.25, 1], opacity: [0, 0.85, 0.45] }}
        transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="relative h-[300px] w-[260px]">
        {[0, 1, 2, 3].map((item) => (
          <motion.div
            key={item}
            initial={{ opacity: 0, x: 0, y: 40, rotate: 0, scale: 0.72 }}
            animate={{
              opacity: [0, 1, 1, 1, 0],
              x: [0, item * 28 - 42, item * -22 + 35, 0, 0],
              y: [40, 8, -8, -2, -18],
              rotate: [0, item * 11 - 16, item * -9 + 13, item === 1 ? -2 : item === 2 ? 2 : 0, 0],
              scale: [0.72, 0.94, 1, item === 2 ? 1.08 : 0.96, item === 2 ? 1.16 : 0.9],
            }}
            transition={{ duration: 2.75, delay: item * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-1/2 h-[220px] w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border border-white/75 bg-[#fff8f2] shadow-[0_24px_65px_rgba(0,0,0,0.24)]"
          >
            <div className="absolute inset-[12px] rounded-[21px] border border-[#f2d1c5]" />
            <div className="absolute left-1/2 top-8 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-[#f4c3aa]/70 text-2xl text-[#b85b6a]">♥</div>
            <div className="absolute inset-x-6 bottom-8 space-y-2">
              <div className="h-2.5 rounded-full bg-[#e7c4b4]" />
              <div className="h-2.5 w-[70%] rounded-full bg-[#e7c4b4]" />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: [0, 1, 1, 0], y: [18, 0, 0, -12] }}
        transition={{ duration: 2.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-[120px] rounded-full border border-white/60 bg-white/70 px-5 py-3 text-sm font-bold text-[#6b4a42] shadow-[0_18px_45px_rgba(0,0,0,0.12)]"
      >
        Kartlar karışıyor aşkım...
      </motion.div>
    </motion.div>
  );
}

function RelationshipEscapeRoomGame({ skipSignal = 0 }) {
  const testMode = useMemo(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    let isCanvasPreview = false;
    try {
      isCanvasPreview = window.self !== window.top || window.location.hostname.includes("chatgpt.com");
    } catch (error) {
      isCanvasPreview = true;
    }
    return params.get("test") === "1" || isCanvasPreview;
  }, []);

  const hintDelaySeconds = 150;
  const stages = [
    "ticket",
    "penguen",
    "coffee",
    "music",
    "aksi",
    "joke",
    "photos",
    "final",
  ];

  const [stage, setStage] = useState("ticket");
  const [collected, setCollected] = useState({});
  const [toast, setToast] = useState("");
  const [successBurst, setSuccessBurst] = useState(false);
  const [flyingPiece, setFlyingPiece] = useState(null);
  const [deckTransition, setDeckTransition] = useState(false);
  const [finalClosing, setFinalClosing] = useState(false);
  const stageIndex = stages.indexOf(stage);

  const completeStage = (key, value, nextStage, message) => {
    playUiSound("success");
    vibrateSoft("success");
    setSuccessBurst(true);
    setFlyingPiece({ key, value, id: `${key}-${Date.now()}` });
    setDeckTransition(true);
    window.setTimeout(() => setSuccessBurst(false), 850);
    window.setTimeout(() => setFlyingPiece(null), 1050);
    setCollected((prev) => ({ ...prev, [key]: value }));
    setToast(message || "Tamamdır aşkım, bunu da çözdün.");
    window.setTimeout(() => setToast(""), 1900);
    if (nextStage) {
      window.setTimeout(() => setStage(nextStage), 720);
      window.setTimeout(() => setDeckTransition(false), 1180);
    } else {
      window.setTimeout(() => setDeckTransition(false), 850);
    }
  };

  useEffect(() => {
    if (!skipSignal) return;

    const skipMap = {
      ticket: { key: "tarih", value: "1505", next: "penguen" },
      penguen: { key: "penguen", value: "PENGUEN", next: "coffee" },
      coffee: { key: "kahve", value: "11", next: "music" },
      music: { key: "mesaj", value: "MESAJ", next: "aksi" },
      aksi: { key: "aksi", value: "20", next: "joke" },
      joke: { key: "saka", value: "SEV", next: "photos" },
      photos: { key: "foto", value: "OK", next: "final" },
    };

    if (stage === "final") {
      setCollected({ tarih: "1505", penguen: "PENGUEN", kahve: "11", mesaj: "MESAJ", aksi: "20", saka: "SEV", foto: "OK" });
      return;
    }

    const current = skipMap[stage];
    if (!current) return;
    setCollected((prev) => ({ ...prev, [current.key]: current.value }));
    setStage(current.next);
  }, [skipSignal]);

  if (finalClosing) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-[130] flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#fff7ef] via-[#fde8dd] to-[#f9cdb8] px-4"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute left-1/2 top-[18%] h-72 w-72 -translate-x-1/2 rounded-full bg-[#ffd6c2]/70 blur-3xl"
            animate={{ scale: [1, 1.12, 1], opacity: [0.46, 0.75, 0.46] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute right-[-60px] bottom-[18%] h-56 w-56 rounded-full bg-[#e8b7a0]/45 blur-3xl"
            animate={{ x: [0, 12, 0], y: [0, -8, 0], opacity: [0.34, 0.6, 0.34] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <ClosingEnvelopeAnimation />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.96 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-[130] overflow-hidden bg-gradient-to-b from-[#fff7ef] via-[#fde8dd] to-[#f9cdb8]"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute left-[8%] top-[8%] h-32 w-32 rounded-full bg-white/35 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.45, 0.72, 0.45] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[7%] top-[22%] h-28 w-28 rounded-full bg-[#ffcbb8]/42 blur-3xl"
          animate={{ scale: [1, 1.18, 1], opacity: [0.38, 0.65, 0.38] }}
          transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute left-[18%] bottom-[14%] text-[28px] text-[#c0576b]"
          animate={{ y: [0, -10, 0], opacity: [0.35, 0.8, 0.35] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          ♥
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[390px] flex-col px-3 pb-[calc(0.8rem+env(safe-area-inset-bottom))] pt-[calc(0.8rem+env(safe-area-inset-top))]">
        <GameTopBar
          stageIndex={stageIndex}
          total={stages.length}
          collected={collected}
          testMode={testMode}
        />

        <AnimatePresence mode="wait">
          {stage === "ticket" && (
            <TicketStage
              key="ticket"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("tarih", "1505", "penguen", "15 Mayıs kilidini açtın.")}
            />
          )}

          {stage === "penguen" && (
            <PenguenStage
              key="penguen"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("penguen", "PENGUEN", "coffee", "Penguen kartı açıldı.")}
            />
          )}

          {stage === "coffee" && (
            <CoffeeStage
              key="coffee"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("kahve", "11", "music", "Kahve sandığından 11 parçası çıktı.")}
            />
          )}

          {stage === "music" && (
            <MusicStage
              key="music"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("mesaj", "MESAJ", "aksi", "Telefon galerisindeki mesaj açıldı.")}
            />
          )}

          {stage === "aksi" && (
            <AksiStage
              key="aksi"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("aksi", "20", "joke", "Aksi anısı açıldı.")}
            />
          )}

          {stage === "joke" && (
            <JokeStage
              key="joke"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("saka", "SEV", "photos", "Bizim şaka kilidi açıldı.")}
            />
          )}

          {stage === "photos" && (
            <PhotoStage
              key="photos"
              hintDelaySeconds={hintDelaySeconds}
              onSolved={() => completeStage("foto", "OK", "final", "Fotoğraf kartları yerine oturdu.")}
            />
          )}

          {stage === "final" && (
            <FinalStage
              key="final"
              hintDelaySeconds={hintDelaySeconds}
              collected={collected}
              skipSignal={skipSignal}
              onClosingStart={() => setFinalClosing(true)}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {successBurst && <SuccessBurst />}
      </AnimatePresence>

      <AnimatePresence>
        {flyingPiece && <FlyingMemoryPiece piece={flyingPiece} />}
      </AnimatePresence>

      <AnimatePresence>
        {deckTransition && <DeckShuffleOverlay />}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="absolute bottom-5 left-1/2 z-[200] w-[310px] -translate-x-1/2 rounded-full border border-white/70 bg-white/75 px-5 py-3 text-center text-sm font-semibold text-[#6b4a42] shadow-[0_18px_45px_rgba(96,60,45,0.18)] backdrop-blur-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FlyingMemoryPiece({ piece }) {
  const meta = getMemoryPieceMeta(piece.key);
  return (
    <motion.div
      initial={{ opacity: 0, x: 0, y: 150, scale: 0.7, rotate: -8 }}
      animate={{ opacity: [0, 1, 1, 0], x: [-6, -40, -128, -152], y: [150, 70, -56, -92], scale: [0.7, 1, 0.78, 0.46], rotate: [-8, 4, -6, 0] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-none absolute left-1/2 top-1/2 z-[230] rounded-[18px] border border-white/80 ${meta.color} px-3 py-2 shadow-[0_20px_45px_rgba(96,60,45,0.20)]`}
    >
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-white/75 text-[12px] font-black text-[#9a5b4d]">{meta.icon}</div>
        <div>
          <div className="text-[11px] font-black leading-tight text-[#5c3d31]">{meta.title}</div>
          <div className="text-[10px] font-bold text-[#9a6455]">çantaya</div>
        </div>
      </div>
    </motion.div>
  );
}

function SuccessBurst() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="pointer-events-none absolute inset-0 z-[210] grid place-items-center"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.25 }}
        animate={{ opacity: [0, 0.95, 0], scale: [0.25, 1.15, 1.65] }}
        transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
        className="h-[260px] w-[260px] rounded-full bg-[#fff3dc]/80 blur-2xl"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: -14 }}
        animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 1.22], rotate: 0 }}
        transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        className="absolute text-[46px] text-[#c0576b]"
      >
        ♥
      </motion.div>
    </motion.div>
  );
}

function DeckShuffleOverlay() {
  const cards = [0, 1, 2];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none absolute inset-0 z-[205] grid place-items-center bg-[#fff7ef]/18 backdrop-blur-[1px]"
    >
      <div className="relative h-[190px] w-[150px]">
        {cards.map((item) => (
          <motion.div
            key={item}
            initial={{ opacity: 0, x: item * 14 - 14, y: 20, rotate: item * 7 - 7, scale: 0.84 }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: [item * 14 - 14, item * -16 + 16, item * 10 - 10],
              y: [24, 0, -22],
              rotate: [item * 7 - 7, item * -10 + 9, item * 8 - 8],
              scale: [0.84, 1, 0.92],
            }}
            transition={{ duration: 0.9, delay: item * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-1/2 h-[172px] w-[122px] -translate-x-1/2 -translate-y-1/2 rounded-[24px] border border-white/80 bg-white/76 shadow-[0_18px_45px_rgba(96,60,45,0.18)]"
          >
            <div className="absolute inset-[10px] rounded-[18px] border border-[#f2d7cb]" />
            <div className="absolute left-1/2 top-5 h-9 w-9 -translate-x-1/2 rounded-full bg-[#f4c3aa]/70" />
            <div className="absolute inset-x-5 bottom-7 space-y-2">
              <div className="h-2 rounded-full bg-[#e9c8bb]" />
              <div className="h-2 w-[72%] rounded-full bg-[#e9c8bb]" />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function GameTopBar({ stageIndex, total, collected, testMode }) {
  const progress = ((stageIndex + 1) / total) * 100;
  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mb-3 rounded-[24px] border border-white/70 bg-white/58 p-4 shadow-[0_14px_38px_rgba(96,60,45,0.12)] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b27463]">
            Yıllık Rota
          </div>
          <div className="mt-1 text-[21px] font-bold leading-tight text-[#5c3d31]">
            Bizim Yıllık Rotamız
          </div>
        </div>
        <div className="rounded-full bg-[#fff7ef]/80 px-3 py-2 text-[11px] font-bold text-[#7a5145] shadow-inner">
          {stageIndex + 1}/{total}
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/70 shadow-inner">
        <motion.div
          className="h-full rounded-full bg-[#c97e68]"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="mt-3">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27463]">anı çantası</div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {Object.entries(collected).length === 0 ? (
            <div className="rounded-[18px] bg-[#fff7ef]/70 px-3 py-2 text-[11px] font-bold text-[#9a7a6f]">
              Parçalar çözülünce burada birikecek.
            </div>
          ) : (
            Object.entries(collected).map(([key, value]) => <MemoryChip key={key} type={key} value={value} />)
          )}
        </div>
      </div>
    </motion.div>
  );
}

function getMemoryPieceMeta(type) {
  const map = {
    tarih: { title: "Takvim", icon: "15", color: "bg-[#ffe9dc]" },
    penguen: { title: "Kitap Ayracı", icon: "▰", color: "bg-[#fff2d8]" },
    kahve: { title: "İki Bardak", icon: "☕", color: "bg-[#f6ddd0]" },
    mesaj: { title: "Galeri Notu", icon: "✉", color: "bg-[#ffecef]" },
    aksi: { title: "Aksi Peçetesi", icon: "20", color: "bg-[#f1d2c4]" },
    saka: { title: "Bizim Cümle", icon: "♥", color: "bg-[#ffe4ea]" },
    foto: { title: "Fotoğraflar", icon: "▣", color: "bg-[#fff4e9]" },
  };
  return map[type] || { title: type, icon: "•", color: "bg-[#fff7ef]" };
}

function MemoryChip({ type, value }) {
  const meta = getMemoryPieceMeta(type);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.8, rotate: -3 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      className={`shrink-0 rounded-[18px] border border-white/70 ${meta.color} px-3 py-2 shadow-[0_10px_24px_rgba(96,60,45,0.10)]`}
    >
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-white/70 text-[12px] font-black text-[#9a5b4d]">
          {meta.icon}
        </div>
        <div>
          <div className="text-[11px] font-black leading-tight text-[#5c3d31]">{meta.title}</div>
          <div className="text-[10px] font-bold text-[#9a6455]">{value}</div>
        </div>
      </div>
    </motion.div>
  );
}

function StageShell({ title, subtitle, clue, children, hints, hintDelaySeconds, stageKey }) {
  return (
    <motion.section
      initial={{ opacity: 0, x: 45, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -35, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="ios-scroll mobile-reduce-blur min-h-0 flex-1 overflow-y-auto rounded-[26px] border border-white/70 bg-white/55 p-3 pb-[calc(0.9rem+env(safe-area-inset-bottom))] shadow-[0_14px_36px_rgba(96,60,45,0.12)] backdrop-blur-xl"
    >
      <div className="rounded-[24px] bg-[#fff8f2]/74 p-4 shadow-inner">
        <h2 className="text-[26px] font-bold leading-tight text-[#5c3d31]">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#7a5145]">{subtitle}</p>
      </div>

      {clue && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.12, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 rounded-[24px] border border-[#e8c5b6]/80 bg-[#fff7ef]/76 p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]"
        >
          <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27463]">
            {stageKey === "coffee" ? "Pita Mantı’da bulduğun not" : "Odanın üstünde yazan not"}
          </div>
          <div className="text-sm font-semibold leading-6 text-[#6b4a42]">{clue}</div>
        </motion.div>
      )}

      <div className="mt-4">{children}</div>
      <HintBox stageKey={stageKey} hints={hints} hintDelaySeconds={hintDelaySeconds} />
    </motion.section>
  );
}

function HintBox({ stageKey, hints, hintDelaySeconds }) {
  const [firstReady, setFirstReady] = useState(false);
  const [firstOpen, setFirstOpen] = useState(false);
  const [secondReady, setSecondReady] = useState(false);
  const [secondOpen, setSecondOpen] = useState(false);
  const [remaining, setRemaining] = useState(hintDelaySeconds);
  const [secondRemaining, setSecondRemaining] = useState(hintDelaySeconds);

  useEffect(() => {
    setFirstReady(false);
    setFirstOpen(false);
    setSecondReady(false);
    setSecondOpen(false);
    setRemaining(hintDelaySeconds);
    setSecondRemaining(hintDelaySeconds);

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const left = Math.max(0, hintDelaySeconds - Math.floor((Date.now() - startedAt) / 1000));
      setRemaining(left);
      if (left <= 0) {
        setFirstReady(true);
        window.clearInterval(interval);
      }
    }, 350);

    return () => window.clearInterval(interval);
  }, [stageKey, hintDelaySeconds]);

  useEffect(() => {
    if (!firstOpen) return;
    setSecondReady(false);
    setSecondRemaining(hintDelaySeconds);

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const left = Math.max(0, hintDelaySeconds - Math.floor((Date.now() - startedAt) / 1000));
      setSecondRemaining(left);
      if (left <= 0) {
        setSecondReady(true);
        window.clearInterval(interval);
      }
    }, 350);

    return () => window.clearInterval(interval);
  }, [firstOpen, hintDelaySeconds]);

  return (
    <div className="mt-5 rounded-[24px] border border-white/70 bg-[#fffaf5]/65 p-4 shadow-inner">
      <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b27463]">İpucu Zarfları</div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <HintEnvelope
          index={1}
          ready={firstReady}
          open={firstOpen}
          remaining={remaining}
          text={hints[0]}
          onOpen={() => {
            playUiSound("paper");
            vibrateSoft("tap");
            setFirstOpen(true);
          }}
        />

        <HintEnvelope
          index={2}
          ready={firstOpen && secondReady}
          locked={!firstOpen}
          open={secondOpen}
          remaining={firstOpen ? secondRemaining : hintDelaySeconds}
          text={hints[1]}
          onOpen={() => {
            playUiSound("paper");
            vibrateSoft("tap");
            setSecondOpen(true);
          }}
        />
      </div>
    </div>
  );
}

function HintEnvelope({ index, ready, locked = false, open, remaining, text, onOpen }) {
  return (
    <div className="min-w-0">
      <motion.button
        disabled={!ready || open}
        onClick={onOpen}
        animate={ready && !open ? { y: [0, -3, 0], rotate: [0, -1.5, 1.5, 0] } : { y: 0, rotate: 0 }}
        transition={{ duration: 1.1, repeat: ready && !open ? Infinity : 0, ease: "easeInOut" }}
        className={`relative h-[92px] w-full overflow-hidden rounded-[22px] border text-left shadow-[0_12px_26px_rgba(96,60,45,0.10)] transition ${
          ready && !open ? "border-[#d79a8b] bg-[#ffe8dc]" : open ? "border-[#e8c5b6] bg-white/74" : "border-white/70 bg-white/58"
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/45 via-transparent to-[#f4c3aa]/24" />
        <div className="absolute left-0 top-0 h-0 w-0 border-l-[76px] border-r-[76px] border-t-[42px] border-l-transparent border-r-transparent border-t-[#f6cbb9]/75" />
        <div className="absolute bottom-0 left-0 h-0 w-0 border-b-[54px] border-r-[82px] border-b-[#e9b59d]/45 border-r-transparent" />
        <div className="absolute bottom-0 right-0 h-0 w-0 border-b-[54px] border-l-[82px] border-b-[#eec2ad]/45 border-l-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-end p-3">
          <div className="text-[11px] font-black uppercase tracking-[0.14em] text-[#9a6455]">{index}. ipucu</div>
          <div className="mt-1 text-[11px] font-bold leading-tight text-[#6b4a42]">
            {open ? "zarf açıldı" : ready ? "mühür gevşedi" : locked ? "önce 1. zarf" : `${remaining} sn`}
          </div>
        </div>
        {ready && !open && <div className="absolute right-3 top-3 h-4 w-4 rounded-full bg-[#c0576b] shadow-[0_0_18px_rgba(192,87,107,0.65)]" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-2 rounded-2xl bg-white/72 p-3 text-xs font-semibold leading-5 text-[#6b4a42] shadow-inner"
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const cleanAnswer = (value) =>
  value
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

function naturalWrong(detail) {
  const lines = [
    "Yok aşkım, bu kilit bunu yemedi.",
    "Yaklaştın ama burada küçük bir oyun var.",
    "Bence bir daha bak, bu cevap fazla düz kaldı.",
    "Bu mantıklı ama bizim hikâyede başka yere çıkıyor.",
    "Bir daha bak, burada ipucu biraz naz yapıyor.",
  ];
  const line = lines[Math.floor(Math.random() * lines.length)];
  return `${line} ${detail}`;
}

function Feedback({ text }) {
  useEffect(() => {
    if (text) triggerWrongFx();
  }, [text]);

  if (!text) return null;
  return (
    <motion.div
      key={text}
      initial={{ opacity: 0, x: 0, scale: 0.96 }}
      animate={{ opacity: 1, x: [0, -7, 7, -4, 4, 0], scale: 1 }}
      transition={{ duration: 0.38, ease: "easeInOut" }}
      className="mt-3 rounded-2xl bg-[#fff1f1] px-4 py-3 text-sm font-semibold text-[#9a514d] shadow-[0_10px_24px_rgba(154,81,77,0.10)]"
    >
      {text}
    </motion.div>
  );
}

function TicketStage({ onSolved, hintDelaySeconds }) {
  const [digits, setDigits] = useState([]);
  const [feedback, setFeedback] = useState("");
  const code = digits.join("");

  const pressDigit = (digit) => {
    if (digits.length >= 4) return;
    setDigits((prev) => [...prev, digit]);
    setFeedback("");
  };

  const check = () => {
    if (code === "1505") onSolved();
    else setFeedback(naturalWrong("Burada cevap çok düz kalmış; notu bir kez daha oku."));
  };

  return (
    <StageShell
      stageKey="ticket"
      hintDelaySeconds={hintDelaySeconds}
      title="Yıl Dönümü Kilidi"
      subtitle="İlk kapı bir tarih istiyor ama seçeneklerden seçtirmiyor. Dört haneyi doğru sırayla tuşlaman gerekiyor."
      clue="Kapının üstünde şu yazıyor: ‘Önce gün, sonra ay. Tek haneli olan ay utanmasın diye başına sıfır alır.’"
      hints={["Gün iki hane, ay iki hane olacak.", "Yıl dönümümüz 15 Mayıs. Mayıs 05 diye yazılır: 1505."]}
    >
      <div className="grid gap-4">
        <div className="rounded-[26px] border border-dashed border-[#d7aa99] bg-[#fff7ef]/85 p-4">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#b27463]">Dört haneli kilit</div>
          <div className="mt-3 grid h-14 place-items-center rounded-2xl bg-white/75 text-[28px] font-bold tracking-[0.3em] text-[#5c3d31] shadow-inner">
            {code.padEnd(4, "•")}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "sil", "0", "sıfırla"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === "sil") setDigits((prev) => prev.slice(0, -1));
                  else if (item === "sıfırla") setDigits([]);
                  else pressDigit(item);
                }}
                className={`rounded-2xl px-3 py-4 text-sm font-bold ${
                  item === "sil" || item === "sıfırla" ? "bg-white/70 text-[#7a5145]" : "bg-[#f4c3aa]/70 text-[#5c3d31]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          kilidi dene
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function PenguenStage({ onSolved, hintDelaySeconds }) {
  const correctCards = [
    "İkimiz de Penguen Kitabevi’nde çalışıyorduk.",
    "Telefonun kitap danışmasında kaldı.",
    "Ben telefonunda kendi fotoğraflarımı bıraktım.",
    "Sana yazmak için bahane yarattım.",
  ];
  const displayCards = [correctCards[2], correctCards[0], "Kasadaki eski fişin arkasına not düştüm.", correctCards[3], correctCards[1]];
  const [selected, setSelected] = useState([]);
  const [missing, setMissing] = useState("");
  const [feedback, setFeedback] = useState("");

  const toggle = (card) => {
    if (selected.includes(card)) setSelected(selected.filter((x) => x !== card));
    else if (selected.length < 4) setSelected([...selected, card]);
  };

  const check = () => {
    const orderOk = selected.every((item, index) => item === correctCards[index]) && selected.length === correctCards.length;
    const normalizedMissing = cleanAnswer(missing).split(" ").join("");
    const missingOk = normalizedMissing === "celalefe";
    if (orderOk && missingOk) onSolved();
    else setFeedback(naturalWrong("Bu raf iki şey istiyor: kartların doğru akışı ve bize ilk vesile olan kişi."));
  };

  return (
    <StageShell
      stageKey="penguen"
      hintDelaySeconds={hintDelaySeconds}
      title="Raf Kilidi"
      subtitle="Bu bölümde sadece sıralama yok; rafın arasında bize ilk vesile olan ismi de bulman gerekiyor. Yanlış kart da özellikle araya karışmış."
      clue="Rafın arasında sıkışmış not: ‘Önce aynı yerdeydik. Sonra bir şey unutuldu. Sonra ben biraz utanılacak bir mesaj bıraktım. En son o iz konuşmaya dönüştü. Araya sonradan uydurulmuş kartı alma.’"
      hints={["Bir kart hikâyeye ait değil; onu seçme.", "Doğru sıra: Penguen’de çalışıyorduk → telefon danışmada kaldı → ben fotoğrafları bıraktım → sana yazmak için bahane oldu. Bize ilk vesile olan kişi: Celal Efe."]}
    >
      <div className="grid gap-3">
        <div className="rounded-[24px] bg-white/68 p-4">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b27463]">karışık raf kartları</div>
          <div className="mt-3 grid gap-3">
            {displayCards.map((card) => (
              <motion.button
                key={card}
                layout
                onClick={() => toggle(card)}
                whileTap={{ scale: 0.98 }}
                className={`rounded-[22px] border p-4 text-left text-sm font-semibold leading-5 transition ${
                  selected.includes(card) ? "border-[#c97e68] bg-[#f4c3aa]/70 text-[#5c3d31]" : "border-white/70 bg-white/70 text-[#6b4a42]"
                }`}
              >
                <span className="mr-2 rounded-full bg-white/70 px-2 py-1 text-xs">{selected.includes(card) ? selected.indexOf(card) + 1 : "?"}</span>
                {card}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] bg-[#fff7ef]/78 p-4">
          <div className="text-sm font-bold text-[#5c3d31]">İlk vesile kutusu</div>
          <div className="mt-2 text-xs font-semibold leading-5 text-[#7a5145]">Bize ilk vesile olan kişi kim?</div>
          <input
            value={missing}
            onChange={(e) => setMissing(e.target.value)}
            placeholder="Cevabını yaz"
            className="mt-3 w-full rounded-2xl border border-[#eed5c8] bg-white/85 px-4 py-3 text-[#5c3d31] outline-none"
          />
        </div>

        <button onClick={() => setSelected([])} className="rounded-2xl bg-white/65 px-4 py-3 text-sm font-bold text-[#7a5145]">
          rafı sıfırla
        </button>
        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          raf kilidini aç
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function CoffeeStage({ onSolved, hintDelaySeconds }) {
  const [cafe, setCafe] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [flipped, setFlipped] = useState([]);
  const [feedback, setFeedback] = useState("");
  const coasters = [
    { id: "c", front: "bardak altlığı", back: "COLD BREW", value: 8, note: "buz gibi olan" },
    { id: "t", front: "küçük tabak", back: "ÇAY", value: 3, note: "daha sakin olan" },
    { id: "x", front: "yanıltıcı fiş", back: "LATTE", value: 5, note: "bu değil" },
  ];
  const total = flipped
    .map((id) => coasters.find((item) => item.id === id)?.value || 0)
    .reduce((sum, item) => sum + item, 0);

  const checkCafe = () => {
    if (cleanAnswer(cafe) === "pablo") {
      setUnlocked(true);
      setFeedback("");
    } else setFeedback(naturalWrong("Kadıköy’e adım atınca aklımıza gelen yeri düşün."));
  };

  const toggleCoaster = (id) => {
    setFlipped((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setFeedback("");
  };

  const checkCoasters = () => {
    const ok = flipped.includes("c") && flipped.includes("t") && !flipped.includes("x") && total === 11;
    if (ok) onSolved();
    else setFeedback(naturalWrong("Bardak altlıklarından biri yanıltıcı. İki doğru içeceği çevirip toplamı kasaya okut."));
  };

  return (
    <StageShell
      stageKey="coffee"
      hintDelaySeconds={hintDelaySeconds}
      title="Kadıköy kahve sandığı"
      subtitle="Bu sandık artık sadece yazı istemiyor. Önce doğru mekanı aç, sonra bardak altlıklarını çevirip doğru toplamı bul."
      clue="Peçetede şu yazıyor: ‘Kadıköy’e adım atar atmaz uğradığımız isim kapıyı aralar. Sonra birimizin bardağı buz gibi, diğerimizin bardağı daha sakin; iki içeceğin harfleri aynı kilitte buluşur.’"
      hints={["İlk şifre Kadıköy’de en çok gittiğimiz kafe.", "PABLO açar. Sonra COLD BREW 8 harf, senin içeceğin 3 harf. Toplam 11."]}
    >
      <div className="grid gap-4">
        <div className="rounded-[24px] bg-white/68 p-4">
          <div className="text-sm font-bold text-[#5c3d31]">1. kilit: Kadıköy izi</div>
          <input
            value={cafe}
            onChange={(e) => setCafe(e.target.value)}
            placeholder="kafe adı"
            className="mt-3 w-full rounded-2xl border border-[#eed5c8] bg-white/80 px-4 py-3 text-[#5c3d31] outline-none"
          />
          <button onClick={checkCafe} className="mt-3 rounded-2xl bg-[#c97e68] px-4 py-3 text-sm font-bold text-white">
            kapıyı arala
          </button>
        </div>

        <AnimatePresence>
          {unlocked && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="rounded-[24px] border border-[#e8c5b6] bg-[#fff7ef]/82 p-4 shadow-inner"
            >
              <div className="text-sm font-bold text-[#5c3d31]">2. kilit: bardak altlıkları</div>
              <div className="mt-2 text-xs leading-5 text-[#7a5145]">
                İki doğru altlığı çevir; çıkan harf sayılarını topla. Yanıltıcı fişi seçersen sandık naz yapar.
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {coasters.map((item) => {
                  const isOpen = flipped.includes(item.id);
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => toggleCoaster(item.id)}
                      whileTap={{ scale: 0.95 }}
                      animate={{ rotateY: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.45 }}
                      className="relative h-[110px] rounded-[22px] border border-white/70 bg-white/70 shadow-[0_12px_25px_rgba(96,60,45,0.12)]"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <div className="absolute inset-0 grid place-items-center rounded-[22px] p-3 text-center text-[12px] font-black text-[#7a5145] [backface-visibility:hidden]">
                        {item.front}
                      </div>
                      <div className="absolute inset-0 grid place-items-center rounded-[22px] bg-[#f4c3aa]/80 p-3 text-center text-[11px] font-black text-[#5c3d31] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <span>{item.back}</span>
                        <span className="mt-1 block rounded-full bg-white/65 px-2 py-1 text-[10px]">{item.value} harf</span>
                        <span className="mt-1 block text-[9px] opacity-75">{item.note}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-sm font-bold text-[#6b4a42]">Toplam: {total || "?"}</div>
              <button onClick={checkCoasters} className="mt-3 rounded-2xl bg-[#c97e68] px-4 py-3 text-sm font-bold text-white">
                sandığı aç
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function MusicStage({ onSolved, hintDelaySeconds }) {
  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState("");
  const cards = [
    { id: "beni-bul", text: "beni bul", digit: "2" },
    { id: "sessiz-kal", text: "sessiz kal", digit: "8" },
    { id: "bana-yaz", text: "bana yaz", digit: "5" },
    { id: "unut-gitsin", text: "unut gitsin", digit: "1" },
  ];

  const selectedCards = selected.map((id) => cards.find((card) => card.id === id)).filter(Boolean);
  const autoPin = selectedCards.map((card) => card.digit).join("");

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setFeedback("");
  };

  const check = () => {
    const correctOrder = selected.join("|") === "beni-bul|bana-yaz";
    const pinOk = autoPin === "25";
    if (correctOrder && pinOk) onSolved();
    else setFeedback(naturalWrong("Kilit ekranı seçtiğin kartların numaralarını birleştiriyor. Doğru amaç kartlarını doğru sırayla seç."));
  };

  return (
    <StageShell
      stageKey="gallery"
      hintDelaySeconds={hintDelaySeconds}
      title="Telefon galerisi kilidi"
      subtitle="Kitap danışmasında kalan telefonun içindeki küçük fotoğraf hamlesini bu sefer mini kilit ekranı gibi çözüyorsun."
      clue="Ekrandaki not: ‘Fotoğrafı çekmem olayın kendisi değildi. Doğru amaç kartlarını seç; kartların üstündeki numaralar kilit ekranındaki PIN’e dönüşsün.’"
      hints={["Yanıltıcı kartlar sessiz kalmak ve unutmakla ilgili. Ama o hamle iletişim kurmak içindi.", "Doğru sıra: beni bul (#2) → bana yaz (#5). Telefon PIN’i otomatik 25 olur."]}
    >
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          {cards.map((card) => (
            <motion.button
              key={card.id}
              layout
              onClick={() => toggle(card.id)}
              whileTap={{ scale: 0.96 }}
              className={`relative rounded-[24px] p-4 text-center text-sm font-bold transition ${
                selected.includes(card.id) ? "bg-[#c97e68] text-white" : "bg-white/72 text-[#6b4a42]"
              }`}
            >
              <span className={`absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-[11px] font-black ${selected.includes(card.id) ? "bg-white/22 text-white" : "bg-[#f4d6ca] text-[#7a5145]"}`}>
                {card.digit}
              </span>
              <span className="block pt-4">{card.text}</span>
            </motion.button>
          ))}
        </div>

        <div className="mx-auto w-[210px] rounded-[30px] border border-[#dec1b4] bg-[#2f2522] p-4 text-white shadow-[0_18px_45px_rgba(47,37,34,0.26)]">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/25" />
          <div className="rounded-[24px] bg-white/10 p-4 text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#e8b7a0]">otomatik galeri pin</div>
            <div className="mt-2 text-[30px] font-black tracking-[0.22em]">{autoPin.padEnd(2, "•")}</div>
            <div className="mt-2 text-[11px] font-semibold text-white/60">seçilen kart numaraları birleşir</div>
          </div>
          <button onClick={() => setSelected([])} className="mt-3 w-full rounded-2xl bg-white/12 px-3 py-3 text-xs font-bold text-white">
            seçimleri temizle
          </button>
        </div>

        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          galeriyi aç
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function AksiStage({ onSolved, hintDelaySeconds }) {
  const [number, setNumber] = useState("");
  const [slots, setSlots] = useState([null, null, null]);
  const [feedback, setFeedback] = useState("");
  const words = ["belki", "benimle", "kalır", "çıkar", "mısın", "sonra"];
  const correct = ["benimle", "çıkar", "mısın"];

  const placeWord = (word, index = null) => {
    if (slots.includes(word)) return;
    setSlots((prev) => {
      const next = [...prev];
      const target = index ?? next.findIndex((item) => item === null);
      if (target >= 0) next[target] = word;
      return next;
    });
    setFeedback("");
  };

  const removeSlot = (index) => {
    setSlots((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
  };

  const check = () => {
    const phraseOk = slots.every((word, index) => word === correct[index]);
    if (cleanAnswer(number) === "20" && phraseOk) onSolved();
    else setFeedback(naturalWrong("Peçete hem doğru sayıyı hem de bizi netleştiren üç kelimeyi istiyor."));
  };

  return (
    <StageShell
      stageKey="aksi"
      hintDelaySeconds={hintDelaySeconds}
      title="Aksi anı peçetesi"
      subtitle="Bu bölüm tek taraflı bir kahramanlık gibi değil; ikimiz için bir şeyin netleştiği o küçük an gibi dursun istiyorum. Peçetedeki kelimeler o anın cümlesini saklıyor."
      clue="Peçetede şu yazıyor: ‘Belirsizlikleri masadan kaldır. Önce kime söylendiği, sonra ne istediği, en son da soru olduğu belli olsun. Sayı için: gün + mekan + o geceki küçük ritüel.’"
      hints={["Belirsizlik kokan kelimeleri ele. Cümle üç parçalı ve direkt olmalı.", "Sayı: 15 + AKSİ’nin 4 harfi + 1 shot = 20. Cümle: Benimle çıkar mısın?"]}
    >
      <div className="grid gap-4">
        <div className="rounded-[24px] bg-white/70 p-4">
          <div className="text-sm font-bold text-[#5c3d31]">Peçetenin sayı kilidi</div>
          <div className="mt-2 rounded-2xl bg-[#fff7ef] p-3 text-xs font-semibold leading-5 text-[#7a5145]">
            Gün + mekan + küçük ritüel = iki haneli sayı
          </div>
          <input
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            inputMode="numeric"
            placeholder="iki haneli sayı"
            className="mt-3 w-full rounded-2xl border border-[#eed5c8] bg-white/85 px-4 py-3 text-[#5c3d31] outline-none"
          />
        </div>

        <div className="rounded-[24px] bg-white/70 p-4">
          <div className="text-sm font-bold text-[#5c3d31]">Peçete yuvaları</div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {slots.map((word, index) => (
              <div
                key={index}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  const dropped = event.dataTransfer.getData("text/plain");
                  if (dropped) placeWord(dropped, index);
                }}
                onClick={() => word && removeSlot(index)}
                className={`grid min-h-[62px] place-items-center rounded-2xl border p-2 text-center text-sm font-bold ${
                  word ? "border-[#c97e68] bg-[#f4c3aa]/70 text-[#5c3d31]" : "border-dashed border-[#d8b6a8] bg-[#fff7ef] text-[#9a7a6f]"
                }`}
              >
                {word || `${index + 1}. kelime`}
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {words.map((word) => (
              <motion.button
                key={word}
                draggable
                onDragStart={(event) => event.dataTransfer.setData("text/plain", word)}
                onClick={() => placeWord(word)}
                whileTap={{ scale: 0.95 }}
                className={`rounded-2xl px-3 py-3 text-sm font-bold ${
                  slots.includes(word) ? "bg-white/45 text-[#b49a90]" : "bg-[#f4c3aa]/70 text-[#5c3d31]"
                }`}
              >
                {word}
              </motion.button>
            ))}
          </div>
          <button onClick={() => setSlots([null, null, null])} className="mt-3 rounded-2xl bg-white/70 px-4 py-3 text-sm font-bold text-[#7a5145]">
            peçeteyi sıfırla
          </button>
        </div>

        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          Aksi anısını çöz
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function JokeStage({ onSolved, hintDelaySeconds }) {
  const [answer, setAnswer] = useState("");
  const [choice, setChoice] = useState("");
  const [feedback, setFeedback] = useState("");
  const acrostic = ["Süre", "Eski usul", "Vapur", "Gülüş", "İz", "Lenco", "İlk gün", "Mektup"];

  const check = () => {
    if (cleanAnswer(answer) === "sevgilim" && choice === "sevgilimsin") onSolved();
    else setFeedback(naturalWrong("Burada cevap çok düz kalmış; notu bir kez daha oku."));
  };

  return (
    <StageShell
      stageKey="joke"
      hintDelaySeconds={hintDelaySeconds}
      title="Bizim şaka kilidi"
      subtitle="Kartlar çok masum duruyor ama baş harfleri bizim şakayı tamamlayan kelimeyi saklıyor."
      clue="Küçük not: ‘Bazen bir cümlede en önemli kelime yazmaz; etrafındaki kelimelerin ilk harfleri onu ele verir.’"
      hints={["Kartların baş harflerini yukarıdan aşağı oku.", "SEVGİLİM çıkar. Cümle: Sen erkek değilsin, benim sevgilimsin."]}
    >
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-2">
          {acrostic.map((item) => (
            <div key={item} className="rounded-2xl bg-white/72 px-3 py-3 text-sm font-bold text-[#6b4a42]">
              {item}
            </div>
          ))}
        </div>
        <input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Cevabını buraya yaz"
          className="w-full rounded-2xl border border-[#eed5c8] bg-white/85 px-4 py-3 text-[#5c3d31] outline-none"
        />
        <div className="grid gap-2">
          {["arkadaşımsın", "sevgilimsin", "kahramanımsın"].map((item) => (
            <button
              key={item}
              onClick={() => setChoice(item)}
              className={`rounded-2xl px-4 py-3 text-sm font-bold ${choice === item ? "bg-[#c97e68] text-white" : "bg-white/72 text-[#6b4a42]"}`}
            >
              Sen erkek değilsin, benim {item}.
            </button>
          ))}
        </div>
        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          şaka kilidini aç
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

const photoMemoryImages = {"PHOTO_1":"data:image/jpeg;base64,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","PHOTO_2":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABcQERQRDhcUEhQaGBcbIjklIh8fIkYyNSk5UkhXVVFIUE5bZoNvW2F8Yk5QcptzfIeLkpSSWG2grJ+OqoOPko3/2wBDARgaGiIeIkMlJUONXlBejY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY3/wgARCABkAEsDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAEDAgQF/8QAGAEBAQEBAQAAAAAAAAAAAAAAAQIAAwT/2gAMAwEAAhADEAAAAeACakrCRLG0SydEq8Gk5oG9kxuS0Jg0tk1qUydBXPTcnaBMmTOxrCCnd5vpT2xxdfMjFl56yk4zqeH6Xl9M3fNuEq8bNYT7ORiYFcyk9j38/TmPRzLqwsoVTwiBUHQBXVgI7yoDXGwry//EACUQAAICAQMDBAMAAAAAAAAAAAECABEDECAhEjEyEyIwQQQzQP/aAAgBAQABBQLSvlqVKlfzDUtAfgPZMQp8QAHI3Ly9UXJpd1xDTT9iHGyz62ieUs4x6pu7n2ylTG76YGPq/kNKim4z1OGHTsx8ZMidTD2qBejd9igkk+7pDTpAg83NvswmmOl8nz0//8QAHREAAgICAwEAAAAAAAAAAAAAAQIAERAgEiExMP/aAAgBAwEBPwH5gXCK0SNorVLhXqMtZKicY3ZwvsPuDP/EABkRAAIDAQAAAAAAAAAAAAAAAAABESAwEP/aAAgBAgEBPwHOasXYGsnT/8QAIBAAAQMEAgMAAAAAAAAAAAAAAQAQIQIRIDAxcSJBUP/aAAgBAQAGPwL6syrjQGJ9aAxF1xpsQ0hQpaHCFLS3kucKe0UTUHnGFOBx7z//xAAjEAADAAICAgICAwAAAAAAAAAAAREhMRBBIFFhgTBxkaGx/9oACAEBAAE/IeHkRkZPFcwn4QhCDIQgvFEIPkxCFrJX9+D8Gg9xf4OO1DZOXwuEk+Tdp8TBopxR8IZ+1l7yNNBEYwzS9rhSlFowbEwS7F7b7HmJDX5fZG4El/Lh0p0XMC3gmvtZg8fsQjOilvJl93/Q4c5dDUBT1jFV4ekMRzQm79lpNPgy/DH9aybSdZMB++jaWxUr7ZdIVmvB7Uuhm0LCb7rKcNmBb7EsH//aAAwDAQACAAMAAAAQWQqM9ueOLngiuzvPJMvY3O3Duxie39Acccd//8QAGhEAAwADAQAAAAAAAAAAAAAAAAERECExIP/aAAgBAwEBPxAhPUJh/A9o8olo3dXMUTEaM1SSFOmzoXMK3RqubKig1Jjnn6P/xAAcEQEAAgMBAQEAAAAAAAAAAAABABEQITEgQVH/2gAIAQIBAT8QzTAyeEEG5ee5zlpLtwB2w1yD+4eQdbg/ZdGOPH//xAAhEAEAAgICAgMBAQAAAAAAAAABABEhMUFRYXEQgbGhkf/aAAgBAQABPxA18MKtXPER6JbqU9SvDPplPTFiES1hFZSJCIjIAVUCBKzCLXC0GZ4S1Zl+4IQMypWZgMRXmawU5l1xBaXNmoohRsQajj9RfEvEGmPMUuYHESpeBt1GpopkuAITLV7JWduJeI/Bq45dQEtP8EECtfDx6hSLl5lCtRf2WuJWrl+ZSYqP9lg2mUdk02IahjyA4wvX5NGjykLsvJgl0jhPabW6lUVbrqaXpuDC+u5ZabFsPpiEATAXLXk8kz1BoFzRfHubRWWDUuMcIATi42NSw1SlfTDCcur+RA7UFluEQM5G8xGWLLOIOTmQHH0lyLA7iq5jPxqeNB+x6oaB+odR2pzXmXxsOlyfUxIjVMc+oaAoq16ipbWfHylVAA/+BGRUv7KjzxF2aCot06Yj6vAHUPPQxfogqy+XKyoqqH9gzlw4jT9ivxG+iWTITi3+RlXtzLA2z//Z","PHOTO_3":"data:image/jpeg;base64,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","PHOTO_4":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABcQERQRDhcUEhQaGBcbIjklIh8fIkYyNSk5UkhXVVFIUE5bZoNvW2F8Yk5QcptzfIeLkpSSWG2grJ+OqoOPko3/2wBDARgaGiIeIkMlJUONXlBejY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY3/wgARCABkAEsDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAAEF/8QAFwEBAQEBAAAAAAAAAAAAAAAAAwIBAP/aAAwDAQACEAMQAAAB5swHUREphxrtmbVTdw7owhGHToqZ6mGeqW3cVHfB2iJDCY8w6UANY96HnlZ+hDQiLXw+QnTWRVJ3gudGVzevGSjJ7u41BDhnUJbkhXByHVYHTtTwTlPwdOgnahJT3MuLA6JKdE1FSrm012HbZJu28Y7TRu2s/wD/xAAgEAABAwMFAQAAAAAAAAAAAAABAAIREBIyAyAhMUEi/9oACAEBAAEFAqwopGwKOI4iliI+dvjQnZJ2O0JvTsk7HZCLrRJcuQmOuDsUaCj81KBtPmzx2Q7RPGmZZs81JADpARMBmpargdl3LuUWkK5StNkq1qwNHNlH5oex23qUeR9KaakW+ntvfimNmrij2wcmo6qc3JtRT//EABsRAAMBAQEBAQAAAAAAAAAAAAABEAIRIUEx/9oACAEDAQE/ARvhpmLv9GZjGuuZ9v0ZitRIUZz2djPt/8QAHBEAAgIDAQEAAAAAAAAAAAAAAAECEBEhMSBB/9oACAECAQE/ARbESpEOCHSYnhUzIhcqVITpu1wzrxE+Cr//xAAdEAABBAMBAQAAAAAAAAAAAAABABEgMBAhQDFh/9oACAEBAAY/Aug4NBwajJsvN+Pa3ByvF8hup6xUJ//EACIQAAICAgICAgMAAAAAAAAAAAABESEQMUFRIHGRoWGBsf/aAAgBAQABPyEh+B6Qn2yNjwmBbCbGooXZi0wx4Q9CFU4kCk9jzJp4W+sMeNioRHbNpsTBM3PKPoHJoQIcDSvRCfBuUjXJMthogWEm/FE0HEiJn6AeUP5dEAqg9gMuZkqOxz9pi53zlDZRFH9FgnPoTok3LPwQblDEuLb/AESnjbWyTQJNhZELAZSohKp4SiAISobcE6YrkUNTiRr0Nww4pz4Gp4N8giNxiEsWj//aAAwDAQACAAMAAAAQugWNFtma1y5cdKsr88DpJaer6ah26B/f9Bf/AP/EABkRAQEBAQEBAAAAAAAAAAAAAAEAETEQIf/aAAgBAwEBPxBi6sAyWkTzyOhDCIfLSWTOeWTIE4Wwb47AzvIAllsvt9YkDl8M+DmfP//EABoRAQEBAAMBAAAAAAAAAAAAAAEAESExQRD/2gAIAQIBAT8QEGPiI7sOZLt8PVym5LIy3Z5MWM1h3FlkbzMdRnciybZGcNQ7ZpN6nv8ABf/EACEQAQACAgEEAwEAAAAAAAAAAAEAESExQRBRYXGBkaHB/9oACAEBAAE/EBWKN4qF8EE7gQuplx9k8UJgwdQ1EZQcqXKBBX6lPwlf8IvhmtsGWHB0IVNsOHqFozqD7IYE+ggymkdwaZkVNPqUHbz/ACfqgYIIN2aR3LViUNi0NGPEG2GuNEYtv5zKuwMdiVos2iZepgnoEnOdrAP7BClY4jocfrGNG+hE0DZuJn4gJTMMdAglahLFMF95QKUXCLhcYxxPbhGbfEZXQ24F7FquMKBOUcxyFKQRklwanmcMSuUSlqj2wlSoomZAaKdQUZPhBKg77QqsPmNkWy+eid5Rwn0xDS617gBYlMIRsA/sGhP5DsqGvfB5BgDWAKCANX+wXWbgHCjFpbLcgwfZUvFlIUOiXG5O8WLzxL1TgNEsvEsxLDKd4hg2XmXCAMhUrBqK9FUyfEJvSXHaG24qg5hS055nGR6ERuzFK6yQF3sdO0BtHRn/2Q=="};

function PhotoStage({ onSolved, hintDelaySeconds }) {
  const images = typeof photoMemoryImages !== "undefined" ? photoMemoryImages : {};
  const photoCards = [
    {
      key: "foto1",
      label: "1. kare",
      answer: "Bir öpücüğe sığan cevap",
      note: "Bazen en doğru cevap uzun uzun konuşmak değil, tek bir öpücük kadar net oluyor.",
      src: images.PHOTO_1 || "",
      special: false,
    },
    {
      key: "foto2",
      label: "2. kare",
      answer: "Çiçeklerin anlattığı şey",
      note: "Bazen ipucu bir kelimede değil, sana uzatılan bir bukette saklı kalıyor. O gün o pembe lilyumlar bile senden yana duruyordu.",
      src: images.PHOTO_2 || "",
      special: false,
    },
    {
      key: "foto3",
      label: "3. kare",
      answer: "İlk vesile olan iz",
      note: "Bu kare, Penguen’de telefonunu danışmada unuttuğun gün telefonuna bıraktığım küçük izlerden biriydi. Aslında sana yazmak için kendime bahane yarattığım ilk anlardan biri buydu.",
      src: images.PHOTO_3 || "",
      special: false,
    },
    {
      key: "foto4",
      label: "4. kare",
      answer: "En sevdiğin fotoğraf",
      note: "Bu kare sadece güzel değil; ilk kez beraber kaldığımız Büyükada gününden, tavşan legodan ve bizden bir parça. Finale en çok bu yakışıyor.",
      src: images.PHOTO_4 || "",
      special: true,
    },
  ];

  const captions = [
    "İlk vesile olan iz",
    "Bir öpücüğe sığan cevap",
    "En sevdiğin fotoğraf",
    "Çiçeklerin anlattığı şey",
  ];

  const [matches, setMatches] = useState({ foto1: "", foto2: "", foto3: "", foto4: "" });
  const [revealed, setRevealed] = useState({});
  const [feedback, setFeedback] = useState("");

  const checkOne = (card) => {
    if (matches[card.key] === card.answer) {
      playUiSound("success");
      vibrateSoft("success");
      setRevealed((prev) => ({ ...prev, [card.key]: true }));
      setFeedback("");
      return;
    }
    setFeedback(naturalWrong("Bu fotoğraf doğru cümleye oturmadı. Mekanı değil, fotoğraftaki hissi oku."));
  };

  const check = () => {
    const ok = photoCards.every((card) => matches[card.key] === card.answer);
    if (ok) onSolved();
    else setFeedback(naturalWrong("Albüm tamamlanmadı aşkım. Her kareyi anlattığı duyguya göre eşleştir."));
  };

  return (
    <StageShell
      stageKey="photos"
      hintDelaySeconds={hintDelaySeconds}
      title="Fotoğraf kartları"
      subtitle="Aşkım, burada cevabı mekanlarda değil, bizde sakladım. Her fotoğraf başka bir şeyi anlatıyor. Doğru cümleyi doğru kareyle bulunca kart kendini açacak."
      clue="Albüm kapağında şu yazıyor: ‘Bir kare sevgiye, biri çiçeğe, biri ilk bahaneye, biri de en sevdiğin güne çıkar. Mekanı değil, hisleri sıraya koy.’"
      hints={[
        "Bu bölüm mekan eşleştirmesi değil. Fotoğrafların ne hissettirdiğine bak: sevgi, çiçek, ilk vesile olan iz ve en sevilen an.",
        "Doğru eşleşmeler: öpücük → Bir öpücüğe sığan cevap, çiçek → Çiçeklerin anlattığı şey, baş parmaklı fotoğraf → İlk vesile olan iz, tavşan lego → En sevdiğin fotoğraf.",
      ]}
    >
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          {photoCards.map((card, index) => {
            const isRevealed = Boolean(revealed[card.key]);
            return (
              <motion.div
                key={card.key}
                layout
                initial={{ opacity: 0, y: 16, rotate: index % 2 ? 2 : -2 }}
                animate={{ opacity: 1, y: 0, rotate: isRevealed ? 0 : index % 2 ? 1.2 : -1.2 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-[24px] border border-white/75 bg-white/72 p-3 shadow-[0_12px_28px_rgba(96,60,45,0.10)] ${isRevealed && card.special ? "ring-2 ring-[#c0576b]/35" : ""}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-gradient-to-br from-[#f3c7bd] via-[#fff3eb] to-[#f7d6ca]">
                  {card.src ? (
                    <img
                      src={card.src}
                      alt={card.label}
                      className={`h-full w-full object-cover transition duration-500 ${isRevealed ? "blur-0 scale-100 opacity-100" : "blur-[1.5px] scale-[1.03] opacity-90"}`}
                      draggable={false}
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center p-3 text-center text-[11px] font-black leading-tight text-[#7a5145]">
                      fotoğraf yüklenemedi
                    </div>
                  )}
                  {!isRevealed && <div className="absolute inset-0 bg-white/16" />}
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(80,45,35,0.18))]" />
                  <div className="absolute bottom-2 left-2 rounded-full bg-white/82 px-2 py-1 text-[10px] font-black text-[#7a5145] shadow-sm">
                    {card.label}
                  </div>
                  {isRevealed && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: card.special ? [1, 1.15, 1] : 1 }}
                      transition={{ duration: card.special ? 1.4 : 0.35, repeat: card.special ? Infinity : 0, ease: "easeInOut" }}
                      className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#c0576b] text-white shadow-[0_8px_18px_rgba(192,87,107,0.25)]"
                    >
                      ♥
                    </motion.div>
                  )}
                </div>

                <select
                  value={matches[card.key]}
                  onChange={(e) => setMatches((prev) => ({ ...prev, [card.key]: e.target.value }))}
                  className="mt-3 w-full rounded-2xl border border-[#eed5c8] bg-white/85 px-3 py-3 text-xs font-bold text-[#5c3d31] outline-none"
                >
                  <option value="">anı seç</option>
                  {captions.map((caption) => (
                    <option key={caption} value={caption}>{caption}</option>
                  ))}
                </select>

                <button onClick={() => checkOne(card)} className="mt-2 w-full rounded-2xl bg-[#f4c3aa]/80 px-3 py-2 text-xs font-black text-[#5c3d31]">
                  kartı netleştir
                </button>

                <AnimatePresence>
                  {isRevealed && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mt-2 rounded-2xl bg-[#fff7ef]/85 p-3 text-[11px] font-semibold leading-5 text-[#7a5145]"
                    >
                      {card.note}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
          albümü tamamla
        </button>
        <Feedback text={feedback} />
      </div>
    </StageShell>
  );
}

function FinalStage({ collected, hintDelaySeconds, skipSignal = 0, onClosingStart }) {
  const [slots, setSlots] = useState([null, null, null, null, null, null]);
  const [opened, setOpened] = useState(false);
  const [finalCardOpen, setFinalCardOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const correctOrder = ["tarih", "penguen", "kahve", "mesaj", "aksi", "saka"];
  const pieces = [
    { id: "aksi", label: "Aksi Peçetesi", value: collected.aksi || "20", hint: "bizim an" },
    { id: "kahve", label: "İki Bardak", value: collected.kahve || "11", hint: "Kadıköy" },
    { id: "saka", label: "Bizim Cümle", value: collected.saka || "SEV", hint: "sevgilim" },
    { id: "tarih", label: "Takvim Yaprağı", value: collected.tarih || "1505", hint: "ilk kilit" },
    { id: "mesaj", label: "Galeri Notu", value: collected.mesaj || "MESAJ", hint: "fotoğraf hamlesi" },
    { id: "penguen", label: "Kitap Ayracı", value: collected.penguen || "PENGUEN", hint: "ilk iz" },
  ];

  const remainingPieces = pieces.filter((piece) => !slots.includes(piece.id));
  const getPiece = (id) => pieces.find((piece) => piece.id === id);

  const placePiece = (id, index = null) => {
    if (opened) return;
    if (slots.includes(id)) return;
    setSlots((prev) => {
      const next = [...prev];
      const target = index ?? next.findIndex((item) => item === null);
      if (target >= 0) next[target] = id;
      return next;
    });
    setFeedback("");
  };

  const removeSlot = (index) => {
    if (opened) return;
    setSlots((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
  };

  const check = () => {
    const ok = slots.every((id, index) => id === correctOrder[index]);
    if (ok) {
      playUiSound("success");
      vibrateSoft("success");
      setOpened(true);
      setFeedback("");
      return;
    }
    setFeedback(naturalWrong("Parçalar sende ama hikâye akışı bozulmuş; önce bizi başlatan şeyleri, en sona da bizim cümlemizi koy."));
  };

  const startClosing = () => {
    playUiSound("paper");
    vibrateSoft("success");
    onClosingStart?.();
  };

  useEffect(() => {
    if (!skipSignal) return;
    if (!opened) {
      setSlots(correctOrder);
      setOpened(true);
      return;
    }
    if (!finalCardOpen) {
      setFinalCardOpen(true);
      return;
    }
    startClosing();
  }, [skipSignal]);

  return (
    <StageShell
      stageKey="final"
      hintDelaySeconds={hintDelaySeconds}
      title="Son kasa"
      subtitle="Topladığın anı parçalarını doğru sıraya koy ve son kasayı aç."
      clue="Kasanın kapağında şu yazıyor: ‘Önce günümüz, sonra ilk iz. Sonra kahve kokusu, sonra telefondan kalan küçük amaç. Ardından Aksi’de netleşen o an, en sonda da bizim cümlemiz.’"
      hints={[
        "Parçaların üstündeki yazılar cevap değil; her biri bir anının simgesi. Hikâyeyi baştan sona kur.",
        "Doğru sıra: Takvim Yaprağı → Kitap Ayracı → İki Bardak → Galeri Notu → Aksi Peçetesi → Bizim Cümle.",
      ]}
    >
      <div className="grid gap-4">
        <div className="rounded-[26px] bg-[#2f2522] p-5 text-white shadow-[0_20px_50px_rgba(47,37,34,0.24)]">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8b7a0]">dokun-yerleştir kasa yuvaları</div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {slots.map((id, index) => {
              const piece = getPiece(id);
              return (
                <motion.div
                  key={index}
                  layout
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    const dropped = event.dataTransfer.getData("text/plain");
                    if (dropped) placePiece(dropped, index);
                  }}
                  onClick={() => id && removeSlot(index)}
                  className={`min-h-[88px] rounded-2xl border p-2 text-center ${
                    piece ? "border-[#e8b7a0]/60 bg-white/12" : "border-dashed border-white/22 bg-white/6"
                  }`}
                >
                  {piece ? (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#e8b7a0]">{index + 1}. yuva</div>
                      <div className="mt-1 text-[12px] font-bold leading-tight text-white">{piece.label}</div>
                      <div className="mt-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold text-[#ffe2d4]">{piece.value}</div>
                    </>
                  ) : (
                    <div className="grid h-full place-items-center text-[11px] font-bold text-white/35">{index + 1}</div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {!opened ? (
          <>
            <div className="sticky bottom-0 z-30 rounded-[26px] border border-white/75 bg-white/85 p-4 shadow-[0_-10px_30px_rgba(96,60,45,0.10)] backdrop-blur-xl">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b27463]">karışık parçalar</div>
              
              <div className="mt-3 grid grid-cols-2 gap-3">
                {remainingPieces.map((piece) => (
                  <motion.button
                    key={piece.id}
                    layout
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData("text/plain", piece.id)}
                    onClick={() => placePiece(piece.id)}
                    whileTap={{ scale: 0.96 }}
                    className="rounded-[22px] border border-white/75 bg-[#fff8f2]/86 p-3 text-left shadow-[0_10px_24px_rgba(96,60,45,0.10)]"
                  >
                    <div className="text-[13px] font-bold leading-tight text-[#5c3d31]">{piece.label}</div>
                    <div className="mt-1 text-[11px] font-semibold text-[#9a6455]">{piece.hint}</div>
                    <div className="mt-2 inline-flex rounded-full bg-[#f4d6ca] px-2 py-1 text-[10px] font-bold text-[#7a5145]">{piece.value}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setSlots([null, null, null, null, null, null])} className="rounded-[22px] bg-white/70 px-5 py-4 font-bold text-[#7a5145] shadow-[0_10px_24px_rgba(96,60,45,0.10)]">
                sıfırla
              </button>
              <button onClick={check} className="rounded-[22px] bg-[#c97e68] px-5 py-4 font-bold text-white shadow-[0_14px_30px_rgba(132,85,67,0.22)]">
                kasayı dene
              </button>
            </div>
            <Feedback text={feedback} />
          </>
        ) : !finalCardOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[30px] border border-white/75 bg-white/70 p-5 text-center shadow-[0_18px_45px_rgba(96,60,45,0.14)]"
          >
            <div className="mx-auto grid h-[180px] w-[140px] place-items-center rounded-[26px] border border-[#f2d1c5] bg-[#fff8f2] shadow-[0_18px_45px_rgba(96,60,45,0.14)]">
              <motion.button
                onClick={() => {
                  playUiSound("paper");
                  setFinalCardOpen(true);
                }}
                whileTap={{ scale: 0.92 }}
                animate={{ scale: [1, 1.06, 1], y: [0, -4, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="grid h-20 w-20 place-items-center rounded-full bg-[#b94f63] text-[30px] text-white shadow-[0_18px_36px_rgba(185,79,99,0.30)]"
              >
                ♥
              </motion.button>
            </div>
            <div className="mt-4 text-[24px] font-bold text-[#5c3d31]">son mektup</div>
            <div className="mt-2 text-sm leading-6 text-[#7a5145]">Kasanın içinden sadece mühürlü küçük bir kart çıktı. Açmak için kalbe bas.</div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[28px] border border-white/75 bg-white/72 p-5 text-center shadow-[0_18px_45px_rgba(96,60,45,0.14)]"
          >
            <div className="text-[28px] font-bold text-[#5c3d31]">Yıldönümümüz kutlu olsun aşkım</div>
            <p className="mt-3 text-sm leading-6 text-[#7a5145]">
              Aşkım, bu oyunu yaparken her küçük detaya bizden bir şey saklamaya çalıştım. Penguen’de başlayan o saçma ama güzel iz, Kadıköy kahvelerimiz, telefonda bıraktığım o mesaj ve Aksi’de ikimiz için netleşen o an… Hepsi benim için hâlâ aynı yere çıkıyor: sana.
            </p>
            <p className="mt-3 text-sm leading-6 text-[#7a5145]">
              Yıldönümümüz kutlu olsun. Gerçek ödülünü almak için bana gel. Bu oyunun sonu ekranda değil, benim yanımda bitiyor.
            </p>
            <motion.button
              onClick={startClosing}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [1, 1.12, 1], opacity: 1 }}
              whileTap={{ scale: 0.86 }}
              transition={{ scale: { duration: 1.4, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.4 } }}
              className="mx-auto mt-5 grid h-14 w-14 place-items-center rounded-full border border-white/80 bg-[#fff1f3] text-[28px] text-[#c0576b] shadow-[0_12px_32px_rgba(137,75,88,0.22)]"
              aria-label="Oyunu zarfa geri koy"
            >
              ♥
            </motion.button>
          </motion.div>
        )}
      </div>
    </StageShell>
  );
}

function ClosingEnvelopeAnimation() {
  useEffect(() => {
    playUiSound("paper");
    vibrateSoft("tap");
    const sealTimer = window.setTimeout(() => {
      playUiSound("seal");
      vibrateSoft("seal");
    }, 3850);
    return () => window.clearTimeout(sealTimer);
  }, []);

  return (
    <div className="relative grid h-[560px] w-full max-w-[360px] place-items-center overflow-hidden rounded-[34px] bg-white/28 p-4 shadow-[0_30px_90px_rgba(96,60,45,0.10)] backdrop-blur-[2px]">
      <motion.div
        className="absolute left-1/2 top-[9%] h-40 w-40 -translate-x-1/2 rounded-full bg-[#ffd6c2]/60 blur-3xl"
        animate={{ scale: [1, 1.1, 1], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 1, y: -92, scale: 1, rotateX: 0, rotateZ: 0 }}
        animate={{
          opacity: [1, 1, 1, 1, 1, 0.72, 0],
          y: [-92, -92, -38, 42, 128, 214, 252],
          scale: [1, 1, 0.94, 0.72, 0.42, 0.24, 0.16],
          rotateX: [0, 0, 24, 58, 78, 86, 88],
          rotateZ: [0, 0, -1.5, 1.5, -0.8, 0.4, 0],
        }}
        transition={{ duration: 3.05, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: "preserve-3d" }}
        className="absolute left-1/2 top-[52px] h-[340px] w-[300px] -translate-x-1/2 origin-top rounded-[30px] border border-white/75 bg-white/84 shadow-[0_28px_70px_rgba(96,60,45,0.18)]"
      >
        <div className="absolute inset-x-5 top-6 space-y-3 opacity-55">
          <div className="h-5 rounded-2xl bg-[#f7e5db]" />
          <div className="h-3 w-[72%] rounded-full bg-[#f1ddd2]" />
          <div className="h-3 w-[88%] rounded-full bg-[#f1ddd2]" />
        </div>

        <div className="absolute inset-x-5 top-[86px] grid gap-3">
          <div className="rounded-[20px] bg-[#fff4ed] p-4 shadow-inner">
            <div className="h-3 w-[46%] rounded-full bg-[#e7c4b4]" />
            <div className="mt-3 h-10 rounded-2xl bg-[#f8e8df]" />
          </div>
          <div className="rounded-[20px] bg-[#fff4ed] p-4 shadow-inner">
            <div className="h-3 w-[38%] rounded-full bg-[#e7c4b4]" />
            <div className="mt-3 flex gap-2">
              <div className="h-10 flex-1 rounded-2xl bg-[#f8e8df]" />
              <div className="h-10 flex-1 rounded-2xl bg-[#f8e8df]" />
            </div>
          </div>
          <div className="rounded-[20px] bg-[#fff4ed] p-4 shadow-inner">
            <div className="h-3 w-[58%] rounded-full bg-[#e7c4b4]" />
            <div className="mt-3 h-12 rounded-2xl bg-[#f8e8df]" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0.32, 0.52, 0.2, 0] }}
          transition={{ duration: 2.55 }}
          className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#d7b6a6]"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0.2, 0.38, 0.16, 0] }}
          transition={{ duration: 2.55 }}
          className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-[#d7b6a6]"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.82, y: 0 }}
        animate={{ opacity: 1, scale: [1, 1, 1.015, 1], y: [0, 0, -8, -14] }}
        transition={{ duration: 5.8, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-[282px] h-[165px] w-[292px] -translate-x-1/2 overflow-hidden rounded-[28px] bg-[#e0a184] shadow-[0_30px_70px_rgba(93,62,48,0.25)]"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#f4c3aa] via-[#e7a68b] to-[#c97e68]" />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.22, 0.26, 0.12, 0] }}
          transition={{ duration: 2.4, delay: 1.45 }}
          className="absolute left-1/2 top-[34px] h-[78px] w-[120px] -translate-x-1/2 rounded-[18px] bg-white/25 blur-[1px]"
        />

        <motion.div
          initial={{ rotateX: -62 }}
          animate={{ rotateX: [-62, -62, -62, -18, 0] }}
          transition={{ duration: 1.25, delay: 2.75, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-0 h-0 w-0 origin-top border-l-[146px] border-r-[146px] border-t-[96px] border-l-transparent border-r-transparent border-t-[#ffd1bd]"
          style={{ transformStyle: "preserve-3d" }}
        />

        <div className="absolute bottom-0 left-0 h-0 w-0 border-b-[116px] border-r-[154px] border-b-[#d28b72] border-r-transparent" />
        <div className="absolute bottom-0 right-0 h-0 w-0 border-b-[116px] border-l-[154px] border-b-[#d9977d] border-l-transparent" />
        <div className="absolute bottom-0 left-1/2 h-0 w-0 -translate-x-1/2 border-b-[88px] border-l-[146px] border-r-[146px] border-b-[#f2b79e] border-l-transparent border-r-transparent" />

        <motion.div
          initial={{ opacity: 0, scale: 0, y: -16 }}
          animate={{ opacity: 1, scale: [0, 1.18, 1, 1.08, 1, 1.08, 1], y: [-16, 0, 0, 0, 0, 0, 0] }}
          transition={{ delay: 3.85, duration: 2.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-1/2 top-[66px] grid h-16 w-16 -translate-x-1/2 place-items-center rounded-full border border-[#f6c5c9]/70 bg-[#b94f63] text-2xl text-[#fff7ef] shadow-[0_16px_32px_rgba(102,64,48,0.28)]"
        >
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 4.05, duration: 0.28 }}
            className="relative z-10"
          >
            ♥
          </motion.span>
          <span className="absolute -bottom-2 left-3 h-4 w-3 rounded-b-full bg-[#b94f63]" />
          <span className="absolute -bottom-3 right-4 h-5 w-3 rounded-b-full bg-[#b94f63]" />
          <span className="absolute inset-2 rounded-full border border-[#fff7ef]/35" />
        </motion.div>
      </motion.div>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
        <motion.div
          key={item}
          className="absolute z-20 text-xl text-[#c0576b]"
          style={{ left: `${18 + item * 9}%`, bottom: 90 + (item % 3) * 18 }}
          initial={{ opacity: 0, y: 26, scale: 0.4 }}
          animate={{ opacity: [0, 0, 0.9, 0], y: [26, 26, -38, -86], scale: [0.4, 0.4, 1, 0.8] }}
          transition={{ delay: 4.05 + item * 0.11, duration: 2.3, ease: "easeOut" }}
        >
          ♥
        </motion.div>
      ))}

      <motion.div
        className="absolute inset-0 bg-[#fff7ef]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.48] }}
        transition={{ delay: 5.15, duration: 1.3, ease: "easeOut" }}
      />
    </div>
  );
}

function Clouds() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {[0, 1, 2].map((item) => (
        <motion.div
          key={item}
          className="absolute h-9 w-20 rounded-full bg-white/45 blur-[0.2px]"
          style={{ top: 72 + item * 48, left: 40 + item * 82 }}
          animate={{ x: [-30, 30, -30], opacity: [0.38, 0.65, 0.38] }}
          transition={{ duration: 5.5 + item, repeat: Infinity, ease: "easeInOut", delay: item * 0.45 }}
        />
      ))}
      <motion.div
        className="absolute left-[68px] top-[178px] text-xl text-[#d58b8f]"
        animate={{ y: [0, -8, 0], opacity: [0.4, 0.85, 0.4] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        ♥
      </motion.div>
    </div>
  );
}

function RunnerFloor({ duration = 1.2 }) {
  return (
    <div className="absolute bottom-[72px] left-0 right-0 z-10 h-[92px]">
      <div className="absolute left-0 right-0 top-[29px] h-[5px] rounded-full bg-[#7e5a4a]/45" />
      <motion.div
        className="absolute left-0 top-[38px] flex gap-5 text-[#8d6757]/40"
        animate={{ x: [0, -90] }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 18 }).map((_, index) => (
          <span key={index} className="h-[3px] w-10 rounded-full bg-[#8d6757]/35" />
        ))}
      </motion.div>
    </div>
  );
}

function Obstacle({ obstacle }) {
  return (
    <motion.div
      className="absolute z-20"
      style={{ left: obstacle.x, bottom: 74, width: obstacle.width, height: obstacle.height }}
    >
      <div className="relative h-full w-full">
        <div className="absolute bottom-0 left-1/2 h-full w-[8px] -translate-x-1/2 rounded-full bg-[#8c6657]" />
        <div className="absolute bottom-[8px] left-[2px] h-[7px] w-[17px] rotate-[-28deg] rounded-full bg-[#8c6657]" />
        <div className="absolute bottom-[16px] right-[1px] h-[7px] w-[16px] rotate-[30deg] rounded-full bg-[#8c6657]" />
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[13px] text-[#c0576b]">♥</div>
      </div>
    </motion.div>
  );
}

function StickPerson({ running = false, runCycleDuration = 0.34 }) {
  return (
    <motion.div
      className="relative h-[82px] w-[46px] drop-shadow-[0_8px_12px_rgba(60,40,25,0.18)]"
      animate={running ? { y: [0, -2, 0], rotate: [0, -1, 1, 0] } : { y: 0, rotate: 0 }}
      transition={{ duration: runCycleDuration, repeat: running ? Infinity : 0, ease: "easeInOut" }}
    >
      <svg width="46" height="82" viewBox="0 0 70 104">
        <defs>
          <pattern id="heroLeafPattern" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M5 1 C2 3,2 7,5 9 C8 7,8 3,5 1Z" fill="#7fa632" opacity="0.9" />
            <path d="M5 2 L5 8" stroke="#d8b45b" strokeWidth="0.8" />
          </pattern>
          <linearGradient id="heroSkin" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffd3b3" />
            <stop offset="100%" stopColor="#d99670" />
          </linearGradient>
        </defs>

        <ellipse cx="21" cy="24" rx="5" ry="7" fill="url(#heroSkin)" stroke="#8a5438" strokeWidth="1.6" />
        <ellipse cx="49" cy="24" rx="5" ry="7" fill="url(#heroSkin)" stroke="#8a5438" strokeWidth="1.6" />

        <path d="M20 15 C23 7, 46 7, 50 16 C56 26, 49 40, 35 42 C21 40, 14 26, 20 15Z" fill="url(#heroSkin)" stroke="#8a5438" strokeWidth="2.1" />
        <path d="M18 17 C22 7, 33 5, 43 8 C51 10, 54 17, 51 24 C47 17, 37 16, 31 19 C26 20, 22 20, 18 17Z" fill="#6b351b" />
        <circle cx="24" cy="14" r="4" fill="#7a3d1d" />
        <circle cx="31" cy="11" r="4" fill="#7a3d1d" />
        <circle cx="39" cy="11" r="4" fill="#7a3d1d" />
        <circle cx="46" cy="14" r="4" fill="#7a3d1d" />
        <path d="M24 24 Q29 20 33 23" stroke="#3f2b22" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M38 23 Q43 20 48 24" stroke="#3f2b22" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <circle cx="29" cy="28" r="2" fill="#2b241f" />
        <circle cx="42" cy="28" r="2" fill="#2b241f" />
        <path d="M33 28 Q35 34 31 35" stroke="#9b5f42" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M28 38 Q35 42 43 38" stroke="#583225" strokeWidth="2" fill="none" strokeLinecap="round" />

        <path d="M16 45 Q35 36 54 45 L58 76 Q35 83 12 76Z" fill="#8a4629" stroke="#6f3b24" strokeWidth="2" />
        <path d="M16 45 Q35 36 54 45 L58 76 Q35 83 12 76Z" fill="url(#heroLeafPattern)" opacity="0.8" />
        <path d="M20 45 L35 50 L50 45" fill="none" stroke="#d8b45b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M35 48 L35 78" stroke="#d8b45b" strokeWidth="2.2" />
        <path d="M14 76 Q35 83 56 76" stroke="#d8b45b" strokeWidth="2.2" fill="none" />

        <line x1="18" y1="51" x2="8" y2="66" stroke="#e8dcc2" strokeWidth="7" strokeLinecap="round" />
        <line x1="52" y1="51" x2="62" y2="66" stroke="#e8dcc2" strokeWidth="7" strokeLinecap="round" />
        <circle cx="8" cy="67" r="4" fill="url(#heroSkin)" />
        <circle cx="62" cy="67" r="4" fill="url(#heroSkin)" />

        <rect x="17" y="75" width="36" height="8" rx="3" fill="#72401f" />
        <rect x="31" y="74" width="9" height="9" rx="1.5" fill="#d8a84a" stroke="#5b321c" strokeWidth="1" />
        <line x1="29" y1="83" x2="24" y2="99" stroke="#59612b" strokeWidth="7" strokeLinecap="round" />
        <line x1="42" y1="83" x2="48" y2="99" stroke="#59612b" strokeWidth="7" strokeLinecap="round" />
        <path d="M17 96 Q24 92 31 98 L30 103 L16 103Z" fill="#7b421f" />
        <path d="M42 98 Q49 92 56 96 L58 103 L44 103Z" fill="#7b421f" />
      </svg>
    </motion.div>
  );
}

function LordFarquaadMini() {
  return (
    <motion.div
      animate={{ x: [0, -3, 0], y: [0, 2, 0], rotate: [0, -2, 2, 0] }}
      transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
      className="relative h-[82px] w-[46px] drop-shadow-[0_8px_12px_rgba(80,45,35,0.16)]"
    >
      <svg width="46" height="82" viewBox="0 0 46 82">
        <path d="M12 13 C12 3, 35 3, 35 15 C39 21, 35 29, 30 33 C26 29, 20 29, 16 33 C10 29, 7 20, 12 13Z" fill="#2f2420" />
        <circle cx="23" cy="20" r="9" fill="#ffd8bd" stroke="#5a3f35" strokeWidth="2.4" />
        <path d="M12 15 C15 8, 31 8, 35 15 L34 20 C28 15, 18 15, 12 20Z" fill="#1f1714" />
        <path d="M17 31 L29 31 L34 54 L12 54 Z" fill="#b31f2d" stroke="#5a3f35" strokeWidth="2" />
        <path d="M17 32 L23 43 L29 32" fill="none" stroke="#e4b85a" strokeWidth="2" strokeLinecap="round" />
        <line x1="15" y1="39" x2="5" y2="48" stroke="#5a3f35" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="31" y1="39" x2="41" y2="48" stroke="#5a3f35" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="18" y1="54" x2="15" y2="73" stroke="#5a3f35" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="28" y1="54" x2="31" y2="73" stroke="#5a3f35" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div className="absolute -bottom-2 left-1/2 w-[74px] -translate-x-1/2 rounded-full bg-white/72 px-2 py-1 text-center text-[8px] font-black leading-[1.05] text-[#7a5145] shadow-sm">
        Lord Farquaad
      </div>
    </motion.div>
  );
}

function LordFarquaadRunAway() {
  return (
    <motion.div
      className="absolute bottom-[126px] right-[44px] z-30"
      initial={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
      animate={{ opacity: [1, 1, 0], x: [0, 30, 180], y: [0, -8, 10], scale: [1, 0.92, 0.72], rotate: [0, 8, 18] }}
      transition={{ delay: 1.45, duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <LordFarquaadMini />
    </motion.div>
  );
}

function StickWoman({ trapped = false }) {
  return (
    <motion.div
      animate={trapped ? { y: [0, -2, 0] } : { y: 0 }}
      transition={{ duration: 1.6, repeat: trapped ? Infinity : 0, ease: "easeInOut" }}
      className="relative h-[82px] w-[46px] drop-shadow-[0_8px_12px_rgba(60,40,25,0.18)]"
    >
      <svg width="46" height="82" viewBox="0 0 72 118">
        <defs>
          <linearGradient id="ogrePrincessSkin" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#b6d35a" />
            <stop offset="100%" stopColor="#86a53a" />
          </linearGradient>
          <linearGradient id="ogrePrincessDressDark" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#4f7d74" />
            <stop offset="100%" stopColor="#2f5750" />
          </linearGradient>
          <linearGradient id="ogrePrincessDressLight" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#9aafa7" />
            <stop offset="100%" stopColor="#7d968d" />
          </linearGradient>
          <linearGradient id="ogrePrincessHair" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#bd6848" />
            <stop offset="100%" stopColor="#7a3827" />
          </linearGradient>
        </defs>

        {trapped && (
          <>
            <rect
              x="7"
              y="12"
              width="58"
              height="98"
              rx="18"
              fill="rgba(255,255,255,0.13)"
              stroke="#c97e68"
              strokeWidth="2"
              strokeOpacity="0.55"
            />
            <line x1="13" y1="16" x2="13" y2="106" stroke="#c97e68" strokeWidth="1.2" strokeOpacity="0.35" />
            <line x1="59" y1="16" x2="59" y2="106" stroke="#c97e68" strokeWidth="1.2" strokeOpacity="0.35" />
          </>
        )}

        <ellipse cx="14" cy="27" rx="6.2" ry="4.7" fill="url(#ogrePrincessSkin)" stroke="#607526" strokeWidth="1.8" />
        <ellipse cx="58" cy="27" rx="6.2" ry="4.7" fill="url(#ogrePrincessSkin)" stroke="#607526" strokeWidth="1.8" />

        <ellipse cx="36" cy="29" rx="16.5" ry="15.5" fill="url(#ogrePrincessSkin)" stroke="#607526" strokeWidth="2" />

        <path
          d="M19 28 C19 13, 27 7, 36 7 C46 7, 53 13, 53 28 C49 22, 44 19, 36 19 C28 19, 23 22, 19 28Z"
          fill="url(#ogrePrincessHair)"
        />
        <path
          d="M20 27 C19 38, 25 44, 36 45 C47 44, 53 38, 52 27 C49 34, 44 37, 36 37 C28 37, 23 34, 20 27Z"
          fill="url(#ogrePrincessHair)"
          opacity="0.96"
        />
        <path d="M23 21 C27 15, 33 14, 36 16 C40 14, 47 16, 50 22" stroke="#8d3f2b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M25 13 C29 10, 34 9, 39 10 C44 11, 48 14, 50 18" stroke="#d48761" strokeWidth="1.2" fill="none" opacity="0.75" />

        <circle cx="30" cy="29" r="1.8" fill="#28311c" />
        <circle cx="42" cy="29" r="1.8" fill="#28311c" />
        <path d="M31 37 Q36 40 42 37" stroke="#4d5c2a" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M33 33 Q36 35 39 33" stroke="#718035" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="40" r="1.7" fill="#5d6f2e" opacity="0.28" />

        <rect x="32.5" y="42" width="7" height="7" rx="3" fill="url(#ogrePrincessSkin)" />
        <path d="M30 47 Q36 51 42 47" stroke="#b6c9c6" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="51" r="2.5" fill="#3a75a1" stroke="#dbe4e4" strokeWidth="1" />

        <path d="M20 50 C17 51, 15 57, 16 63 C18 59, 21 56, 24 55Z" fill="#3f6e66" />
        <path d="M52 50 C55 51, 57 57, 56 63 C54 59, 51 56, 48 55Z" fill="#3f6e66" />

        <line x1="22" y1="56" x2="13" y2="80" stroke="#59796f" strokeWidth="8" strokeLinecap="round" />
        <line x1="50" y1="56" x2="57" y2="83" stroke="#59796f" strokeWidth="8" strokeLinecap="round" />
        <circle cx="12" cy="82" r="4.5" fill="url(#ogrePrincessSkin)" />
        <circle cx="58" cy="85" r="4.5" fill="url(#ogrePrincessSkin)" />

        <path d="M22 49 Q36 43 50 49 L54 79 Q36 87 18 79 Z" fill="url(#ogrePrincessDressDark)" stroke="#45665e" strokeWidth="2" />
        <path d="M29 49 Q36 47 43 49 L44 103 Q36 106 28 103 Z" fill="url(#ogrePrincessDressLight)" opacity="0.97" />
        <path d="M32 58 C35 55, 38 55, 41 58 M31 66 C35 63, 38 63, 42 66 M32 75 C35 72, 38 72, 41 75" stroke="#667f76" strokeWidth="1.1" fill="none" opacity="0.82" />
        <path d="M36 58 C33 62, 33 66, 36 69 C39 66, 39 62, 36 58 M36 78 C33 82, 33 86, 36 89 C39 86, 39 82, 36 78" stroke="#5f7d73" strokeWidth="1" fill="none" opacity="0.72" />

        <path d="M18 79 Q36 88 54 79 L59 110 L13 110 Z" fill="url(#ogrePrincessDressDark)" stroke="#45665e" strokeWidth="2" />
        <path d="M28 80 L28 109 M44 80 L44 109" stroke="#6f8b82" strokeWidth="1" opacity="0.55" />
        <path d="M20 77 Q36 83 52 77" stroke="#b8bbb8" strokeWidth="2.2" fill="none" />
        <path d="M20 77 Q28 73 36 73 Q44 73 52 77" stroke="#b8bbb8" strokeWidth="2.2" fill="none" />
        <circle cx="36" cy="78" r="4" fill="#d9e4e6" stroke="#6e7f84" strokeWidth="1.4" />
        <circle cx="36" cy="78" r="1.7" fill="#4a8ba7" />

        <line x1="31" y1="110" x2="27" y2="116" stroke="#9eb84d" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="41" y1="110" x2="45" y2="116" stroke="#9eb84d" strokeWidth="5.5" strokeLinecap="round" />
        <ellipse cx="24" cy="116" rx="7" ry="3.2" fill="#4b6d69" />
        <ellipse cx="48" cy="116" rx="7" ry="3.2" fill="#4b6d69" />
      </svg>
    </motion.div>
  );
}

function FightScene() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 overflow-hidden bg-gradient-to-b from-[#fff3e9] via-[#ffd9c8] to-[#f7b59b]"
    >
      <motion.div
        className="absolute inset-0"
        animate={{ x: [0, -4, 4, -3, 3, 0] }}
        transition={{ duration: 0.42, repeat: 4, ease: "easeInOut" }}
      />

      <div className="absolute bottom-[116px] left-0 right-0 h-[5px] rounded-full bg-[#7e5a4a]/35" />

      <motion.div
        className="absolute left-1/2 top-[62px] z-50 w-[292px] -translate-x-1/2 rounded-[28px] border border-white/70 bg-white/65 p-4 text-center shadow-[0_22px_60px_rgba(96,60,45,0.18)] backdrop-blur-xl"
        initial={{ opacity: 0, y: 14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-xl font-bold text-[#5c3d31]">Son hamle!</div>
        <div className="mt-1 text-xs font-semibold leading-5 text-[#7a5145]">
          Yakışıklı Shrek Lord Farquaad’ı alt ediyor...
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-[122px] right-[38px] z-20"
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 0.8, repeat: 3, ease: "easeInOut" }}
      >
        <StickWoman trapped />
        <div className="mt-1 -ml-5 w-[82px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
          Fiona
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-[126px] right-[84px] z-40"
        initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
        animate={{
          x: [0, 0, 20, 54, 118],
          y: [0, 0, -12, 8, 16],
          rotate: [0, 0, 14, 28, 46],
          scale: [1, 1, 0.95, 0.86, 0.66],
          opacity: [1, 1, 1, 0.75, 0],
        }}
        transition={{ duration: 2.05, times: [0, 0.32, 0.54, 0.78, 1], ease: [0.22, 1, 0.36, 1] }}
      >
        <LordFarquaadMini />
      </motion.div>

      <motion.div
        className="absolute bottom-[122px] left-[38px] z-50"
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{
          x: [0, 92, 142, 154, 150],
          y: [0, -10, 0, -4, 0],
          rotate: [0, -4, 3, -2, 0],
        }}
        transition={{ duration: 1.65, times: [0, 0.34, 0.62, 0.78, 1], ease: [0.22, 1, 0.36, 1] }}
      >
        <StickPerson running />
        <div className="mt-1 -ml-6 w-[92px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
          Yakışıklı Shrek
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: -8 }}
        animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.4, 0.4, 1.1, 1.25, 0.8], rotate: [-8, -8, 8, -6, 0] }}
        transition={{ duration: 1.45, times: [0, 0.36, 0.5, 0.7, 1] }}
        className="absolute bottom-[162px] right-[126px] z-[60] rounded-full bg-white/75 px-3 py-1 text-[22px] font-black text-[#c97e68] shadow-[0_12px_28px_rgba(96,60,45,0.16)]"
      >
        POW!
      </motion.div>

      {[0, 1, 2, 3, 4, 5].map((item) => (
        <motion.div
          key={item}
          className="absolute z-[70] text-[18px] text-[#f0b96c]"
          style={{ left: 210 + (item - 2) * 14, top: 326 - item * 4 }}
          initial={{ opacity: 0, scale: 0.25, x: 0, y: 0 }}
          animate={{ opacity: [0, 0, 1, 0], scale: [0.25, 0.25, 1, 0.72], x: [0, 0, (item - 2) * 18], y: [0, 0, -24 - item * 4] }}
          transition={{ duration: 1.25, delay: 0.78 + item * 0.04, ease: "easeOut" }}
        >
          ✦
        </motion.div>
      ))}
    </motion.div>
  );
}

function RescueFinal() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 overflow-hidden bg-gradient-to-b from-[#fff3e9] via-[#ffd9c8] to-[#f7b59b]"
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 2.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-[64px] z-50 w-[292px] -translate-x-1/2 rounded-[28px] border border-white/70 bg-white/65 p-5 text-center shadow-[0_22px_60px_rgba(96,60,45,0.18)] backdrop-blur-xl"
      >
        <div className="text-2xl font-bold text-[#5c3d31]">Başardın aşkım!</div>
        <div className="mt-2 text-sm leading-5 text-[#7a5145]">
          Yakışıklı Shrek Lord Farquaad’ı alt etti ve Fiona’yı kurtardı. ♥
        </div>
      </motion.div>

      <div className="absolute bottom-[116px] left-0 right-0 h-[5px] rounded-full bg-[#7e5a4a]/35" />

      <motion.div
        className="absolute bottom-[122px] left-[38px] z-30"
        initial={{ x: 0 }}
        animate={{ x: 194 }}
        transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <StickPerson running />
        <div className="mt-1 -ml-6 w-[92px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
          Yakışıklı Shrek
        </div>
      </motion.div>

      <LordFarquaadRunAway />

      <motion.div
        className="absolute bottom-[122px] right-[38px] z-20"
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ delay: 2.1, duration: 0.8, repeat: 2, ease: "easeInOut" }}
      >
        <StickWoman />
        <div className="mt-1 -ml-5 w-[82px] text-center text-[9px] font-bold leading-[1.05] text-[#6b4a42]">
          Fiona
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-[132px] right-[49px] z-10 h-[58px] w-[40px] rounded-[14px] border-2 border-[#c97e68]/60"
        initial={{ opacity: 1, scale: 1, rotate: 0 }}
        animate={{ opacity: 0, scale: 1.35, rotate: 12 }}
        transition={{ delay: 1.8, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />

      {[0, 1, 2, 3, 4, 5].map((item) => (
        <motion.div
          key={item}
          className="absolute z-50 text-2xl text-[#c0576b]"
          style={{ left: 110 + item * 34, top: 248 - (item % 2) * 24 }}
          initial={{ opacity: 0, y: 30, scale: 0.5 }}
          animate={{ opacity: [0, 1, 0], y: [-4, -54, -92], scale: [0.6, 1, 0.85] }}
          transition={{ delay: 2.1 + item * 0.16, duration: 2.2, ease: "easeOut" }}
        >
          ♥
        </motion.div>
      ))}
    </motion.div>
  );
}
