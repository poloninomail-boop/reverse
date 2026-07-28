import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Smooth scroll (Lenis) + GSAP ScrollTrigger sync                             */
/* -------------------------------------------------------------------------- */

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let destroy = () => {};

    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      destroy = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();

    return () => {
      cancelAnimationFrame(raf);
      destroy();
    };
  }, []);

  return null;
}

/* -------------------------------------------------------------------------- */
/* Mouse tilt — 3D inclination following the pointer                           */
/* -------------------------------------------------------------------------- */

export function Tilt({
  children,
  className = "",
  strength = 12,
  scale = 1.02,
  glare = false,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  scale?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const inner = el.firstElementChild as HTMLElement | null;
      if (!inner) return;

      gsap.set(el, { perspective: 1200 });
      gsap.set(inner, { transformStyle: "preserve-3d", willChange: "transform" });

      const rotX = gsap.quickTo(inner, "rotationX", { duration: 0.6, ease: "power3.out" });
      const rotY = gsap.quickTo(inner, "rotationY", { duration: 0.6, ease: "power3.out" });
      const sc = gsap.quickTo(inner, "scale", { duration: 0.6, ease: "power3.out" });

      const move = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        rotY(nx * strength * 2);
        rotX(-ny * strength * 2);
        sc(scale);
        if (glare) {
          el.style.setProperty("--gx", `${(nx + 0.5) * 100}%`);
          el.style.setProperty("--gy", `${(ny + 0.5) * 100}%`);
        }
      };
      const leave = () => {
        rotX(0);
        rotY(0);
        sc(1);
      };

      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      cleanup = () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    })();

    return () => cleanup();
  }, [strength, scale, glare]);

  return (
    <div ref={ref} className={className}>
      <div className="relative h-full w-full">
        {children}
        {glare ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(circle at var(--gx,50%) var(--gy,50%), color-mix(in oklab, var(--color-chrome) 22%, transparent), transparent 55%)",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Magnetic — element attracted by the cursor                                  */
/* -------------------------------------------------------------------------- */

export function Magnetic({
  children,
  className = "",
  strength = 0.35,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1, 0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1, 0.4)" });

      const move = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        xTo((event.clientX - (rect.left + rect.width / 2)) * strength);
        yTo((event.clientY - (rect.top + rect.height / 2)) * strength);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      cleanup = () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    })();

    return () => cleanup();
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SplitText heading — GSAP ScrollTrigger word reveal                          */
/* -------------------------------------------------------------------------- */

export function SplitHeading({
  text,
  className = "",
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const words = el.querySelectorAll<HTMLElement>("[data-word]");
      const tween = gsap.fromTo(
        words,
        { yPercent: 118, rotate: 5, opacity: 0 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        },
      );
      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => cleanup();
  }, [text]);

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex flex-wrap gap-x-[0.25em]">
        {text.split(" ").map((word, index) => (
          <span key={`${word}-${index}`} className="overflow-hidden pb-[0.08em]">
            <span data-word className="inline-block">
              {word}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* Parallax — GSAP ScrollTrigger vertical drift                                */
/* -------------------------------------------------------------------------- */

export function Parallax({
  children,
  className = "",
  distance = 120,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const tween = gsap.fromTo(
        el,
        { y: distance / 2 },
        {
          y: -distance / 2,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => cleanup();
  }, [distance]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
