import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Magnetic, Parallax, SmoothScroll, SplitHeading, Tilt } from "@/components/fx";
import jerseyBack from "@/assets/jersey-back.png";
import jerseyFront from "@/assets/jersey-front.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Reverse eSport — Rocket League Team" },
      {
        name: "description",
        content:
          "Reverse eSport, structure Rocket League née le 08/03/2024. Association loi 1901, recrutements GC1 à SSL et Discord officiel.",
      },
      { property: "og:title", content: "Reverse eSport — Rocket League Team" },
      {
        property: "og:description",
        content:
          "Structure Rocket League ambitieuse, recrutements ouverts et maillot officiel Reverse eSport.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const DISCORD_URL = "https://discord.gg/bNaVktYkz4";
const TWITCH_URL = "https://twitch.tv/reverseesportsfr";
const SHOP_URL = "https://www.chezyokoesport.fr/product/23621648/maillot-reverse-esport";

const navItems = [
  ["Structure", "#structure"],
  ["Kit", "#kit"],
  ["Live", "#live"],
  ["Recrutement", "#recrutement"],
] as const;


const stats = [
  { value: "08.03.24", label: "Création" },
  { value: "1901", label: "Association" },
  { value: "GC1+", label: "Tryouts" },
  { value: "SSL", label: "Objectif" },
];

const roles = [
  { id: "01", title: "Joueurs", meta: "GC1 à SSL 2k+", detail: "Roster compétitif Rocket League" },
  { id: "02", title: "Coachs", meta: "Rémunération possible", detail: "Replay review, mental, mécanique" },
  { id: "03", title: "Manageurs", meta: "Rémunération possible", detail: "Tournois, planning, line-up" },
  { id: "04", title: "Monteurs", meta: "Clips & highlights", detail: "TikTok, shorts, trailers" },
  { id: "05", title: "Graphistes", meta: "Identité visuelle", detail: "Matchday, kit, réseaux" },
  { id: "06", title: "Modération", meta: "Mods & super-mods", detail: "Discord, accueil, sécurité" },
];

const kits = [
  { id: "front", label: "Face", src: jerseyFront, alt: "Maillot Reverse eSport face avant" },
  { id: "back", label: "Dos", src: jerseyBack, alt: "Maillot Reverse eSport face arrière" },
];

function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path d="M5 6l18 36h8L13 6H5z" fill="currentColor" />
      <path d="M35 6h8l-10 20h-8z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/55 backdrop-blur-xl">
        <div className="mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <Mark className="h-7 w-7 shrink-0 text-primary" />
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.35em] text-foreground">
              Reverse eSport
            </span>
          </a>
          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
            <Button asChild size="sm" className="rounded-none px-5 font-mono text-[10px] uppercase tracking-[0.25em]">
              <a href={DISCORD_URL} target="_blank" rel="noreferrer">
                Discord
              </a>
            </Button>
          </nav>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen(true)}
            className="rounded-none font-mono text-[10px] uppercase tracking-[0.28em] md:hidden"
          >
            Menu
          </Button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-background px-5 py-5 text-foreground"
          >
            <div className="flex items-center justify-between">
              <Mark className="h-8 w-8 text-primary" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
                className="rounded-none font-mono text-[10px] uppercase tracking-[0.28em]"
              >
                Fermer
              </Button>
            </div>
            <nav className="grid gap-2">
              {[...navItems, ["Discord", DISCORD_URL] as const].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.84] text-foreground transition-colors hover:text-primary sm:text-8xl"
                >
                  {label}
                </a>
              ))}
            </nav>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
              Est. 08.03.2024 — Rocket League
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function TunnelLayer({ depth, rotate }: { depth: number; rotate: number }) {
  return (
    <motion.div
      className="absolute left-1/2 top-1/2 aspect-square rounded-[2rem] border border-border/70"
      style={{
        width: `${42 + depth * 18}vw`,
        rotate: `${rotate}deg`,
        x: "-50%",
        y: "-50%",
      }}
      animate={{ scale: [0.84, 1.04, 0.84], opacity: [0.14, 0.42, 0.14] }}
      transition={{ duration: 5 + depth * 0.65, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function StadiumTunnel() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden stadium-mask">
      <div className="absolute inset-0">
        <TunnelLayer depth={0} rotate={15} />
        <TunnelLayer depth={1} rotate={25} />
        <TunnelLayer depth={2} rotate={35} />
        <TunnelLayer depth={3} rotate={45} />
        <div className="absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute left-[55%] top-[48%] h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-chrome/5 blur-[100px]" />
      </div>
      <div className="absolute left-1/2 top-[18%] h-px w-[65vw] -translate-x-1/2 boost-line" />
      <div className="absolute bottom-[18%] left-1/2 h-px w-[54vw] -translate-x-1/2 boost-line" />
    </div>
  );
}


function Hero() {
  const ref = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 45, damping: 22, mass: 0.9 });
  const py = useSpring(my, { stiffness: 45, damping: 22, mass: 0.9 });




  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const kitY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const kitScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const kitRotateY = useTransform(px, (v) => v * 14);
  const kitRotateX = useTransform(py, (v) => v * -9);
  const kitX = useTransform(px, (v) => v * 22);
  const ringRotate = useTransform(px, (v) => v * 20);

  return (
    <section
      id="top"
      ref={ref}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        mx.set((event.clientX - rect.left) / rect.width - 0.5);
        my.set((event.clientY - rect.top) / rect.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="grain relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-background px-4 pt-20 text-foreground sm:px-8"
    >
      <StadiumTunnel />

      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[14vh] z-10 text-center"
        style={{ y: titleY, opacity: heroOpacity }}
      >
        <p className="mx-auto mb-4 w-fit border border-border/70 bg-background/45 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.36em] text-primary backdrop-blur-md">
          Rocket League / Structure 1901
        </p>
        <h1 className="relative font-[family-name:var(--font-display)] text-mega uppercase text-foreground">
          <span className="sr-only">Reverse eSport</span>
          <motion.span
            aria-hidden="true"
            className="block italic"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            Reverse
          </motion.span>
          <motion.span
            aria-hidden="true"
            className="-mt-8 block text-transparent [-webkit-text-stroke:1px_var(--color-chrome)] sm:-mt-14"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 0.28 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            eSport
          </motion.span>
        </h1>
      </motion.div>

      <motion.div
        className="relative z-20 grid w-full max-w-[1500px] items-center gap-8 pt-12 lg:grid-cols-[0.9fr_minmax(20rem,0.75fr)_0.9fr]"
        style={{ opacity: heroOpacity }}
      >
        <motion.div
          className="hidden self-end pb-14 lg:block"
          style={{ y: useTransform(scrollYProgress, [0, 1], [0, -40]) }}
        >
          <Panel label="Mission" value="Progression" number="01">
            Accompagner les joueurs passionnés jusqu'à leur plein potentiel, puis installer Reverse parmi les noms respectés de l'eSport.
          </Panel>
        </motion.div>

        <motion.div
          className="relative flex min-h-[62svh] items-center justify-center"
          style={{ y: kitY, scale: kitScale }}
        >
          <motion.div
            className="absolute h-[62vh] w-[62vh] rounded-full border border-border/50"
            style={{ rotate: ringRotate }}
          />
          <motion.img
            src={jerseyFront}
            alt="Maillot Reverse eSport noir, chrome et rouge laser"
            className="chrome-shadow relative z-10 h-[56svh] max-h-[680px] w-auto object-contain sm:h-[66svh]"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ rotateY: kitRotateY, rotateX: kitRotateX, x: kitX, transformPerspective: 1400 }}
          />
        </motion.div>

        <motion.div
          className="hidden pt-28 lg:block"
          style={{ y: useTransform(scrollYProgress, [0, 1], [0, -70]) }}
        >
          <Panel label="Tryouts" value="GC1 → SSL" number="02">
            Joueurs, coachs, managers, créatifs et modération : la structure recrute maintenant pour passer un cap.
          </Panel>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-5 left-4 right-4 z-30 grid gap-3 sm:left-8 sm:right-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
        style={{ opacity: heroOpacity }}
      >
        <div className="flex flex-wrap gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="border border-border/60 bg-background/50 px-4 py-3 backdrop-blur-md">
              <p className="font-[family-name:var(--font-display)] text-2xl uppercase leading-none text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <Button asChild className="rounded-none px-7 py-6 font-mono text-[10px] uppercase tracking-[0.28em]">
          <a href={DISCORD_URL} target="_blank" rel="noreferrer">
            Entrer Discord <span aria-hidden="true">→</span>
          </a>
        </Button>
      </motion.div>
    </section>
  );
}


function Panel({ label, value, number, children }: { label: string; value: string; number: string; children: ReactNode }) {
  return (
    <div className="border border-border/70 bg-background/45 p-5 backdrop-blur-xl">
      <div className="mb-12 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
        <span>{label}</span>
        <span>{number}</span>
      </div>
      <p className="font-[family-name:var(--font-display)] text-5xl uppercase leading-[0.85] text-foreground">
        {value}
      </p>
      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

function Marquee() {
  const words = ["Reverse", "Rocket League", "Chrome Stadium", "GC1 → SSL", "Tryouts", "08.03.2024"];

  return (
    <div className="overflow-hidden border-y border-border bg-primary py-4 text-primary-foreground">
      <div className="flex w-max marquee-track">
        {[0, 1].map((track) => (
          <div key={track} className="flex shrink-0 items-center">
            {words.map((word) => (
              <span
                key={`${track}-${word}`}
                className="flex items-center gap-7 whitespace-nowrap px-7 font-[family-name:var(--font-display)] text-4xl uppercase leading-none sm:text-6xl"
              >
                {word}
                <Mark className="h-6 w-6 text-primary-foreground" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Structure() {
  return (
    <section id="structure" className="relative overflow-hidden bg-background px-4 py-24 sm:px-8 sm:py-32">
      <div className="absolute left-0 top-0 h-px w-full boost-line" />
      <div className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[0.62fr_1fr] lg:items-start">
        <Reveal>
          <div className="sticky top-24">
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-primary">[ 01 ] Structure</p>
            <SplitHeading
              text="New team. Full reverse."
              className="mt-6 font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
            />
          </div>
        </Reveal>

        <div className="grid gap-6">
          <Reveal delay={0.05}>
            <p className="max-w-3xl text-2xl font-medium leading-tight text-foreground sm:text-4xl">
              Reverse eSport est née le 08/03/2024 pour accompagner les joueurs Rocket League dans leur progression et construire une structure respectée.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Nous sommes actuellement sous loi 1901. L'équipe avance avec une mentalité simple : travail dur, exigence, entraide et joueurs motivés qui veulent vraiment passer au niveau supérieur.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="grid gap-3 pt-10 sm:grid-cols-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border border-border bg-panel transition-colors duration-300 hover:border-primary/60"
                >
                  <div className="p-6">
                    <p className="font-[family-name:var(--font-display)] text-6xl uppercase leading-none text-foreground">
                      {stat.value}
                    </p>
                    <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                </div>

              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function KitShowcase() {
  const [active, setActive] = useState(0);
  const kit = kits[active];

  return (
    <section id="kit" className="relative overflow-hidden border-y border-border bg-panel px-4 py-24 sm:px-8 sm:py-32">
      <div className="pointer-events-none absolute inset-0 stadium-mask">
        <div className="absolute left-1/2 top-1/2 h-[70vw] w-[70vw] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[4rem] border border-border/60" />
        <div className="absolute left-1/2 top-1/2 h-[48vw] w-[48vw] -translate-x-1/2 -translate-y-1/2 rotate-[32deg] rounded-[3rem] border border-primary/40" />
      </div>
      <div className="relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(20rem,0.7fr)] lg:items-center">
        <Reveal>
          <Tilt strength={10} scale={1.03} className="relative flex min-h-[620px] items-center justify-center overflow-hidden">
            <div className="flex h-full w-full items-center justify-center">
              <div className="absolute h-[32rem] w-[32rem] rounded-full bg-primary/15 blur-[110px]" />
              <AnimatePresence mode="wait">
                <motion.img
                  key={kit.id}
                  src={kit.src}
                  alt={kit.alt}
                  className="chrome-shadow relative h-[78vh] max-h-[760px] w-auto object-contain"
                  initial={{ opacity: 0, rotateY: -24, x: -70 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{ opacity: 0, rotateY: 24, x: 70 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              </AnimatePresence>
            </div>
          </Tilt>
        </Reveal>

        <Reveal delay={0.08}>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-primary">[ 02 ] Kit officiel</p>
            <SplitHeading
              text="Black kit, red boost."
              className="mt-6 font-[family-name:var(--font-display)] text-7xl uppercase leading-[0.82] text-foreground sm:text-9xl"
            />
            <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
              Maillot noir profond, accents rouge laser, identité Reverse nette. Face et dos sont prêts pour pseudo, numéro et roster compétitif.
            </p>
            <div className="mt-10 flex gap-3">
              {kits.map((item, index) => (
                <Button
                  key={item.id}
                  variant={active === index ? "default" : "outline"}
                  onClick={() => setActive(index)}
                  className="rounded-none px-7 font-mono text-[10px] uppercase tracking-[0.28em]"
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <div className="mt-6">
              <Magnetic strength={0.3}>
                <Button
                  asChild
                  className="group rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]"
                >
                  <a href={SHOP_URL} target="_blank" rel="noreferrer">
                    Acheter le maillot
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                </Button>
              </Magnetic>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                Boutique officielle — chezyokoesport.fr
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Live() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const glow = useTransform(scrollYProgress, [0, 0.5, 1], [0.1, 0.45, 0.1]);

  return (
    <section id="live" ref={ref} className="relative overflow-hidden bg-background px-4 py-24 sm:px-8 sm:py-32">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/40 blur-[150px]"
        style={{ opacity: glow }}
      />
      <div className="relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[0.75fr_1fr] lg:items-center">
        <Reveal>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-primary">[ 03 ] Live</p>
            <SplitHeading
              text="On air."
              className="mt-6 font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
            />
            <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
              Scrims, tournois et sessions coaching : tout se joue en direct sur la chaîne Twitch officielle Reverse eSport.
            </p>
            <Magnetic strength={0.3} className="mt-10">
              <Button asChild className="rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]">
                <a href={TWITCH_URL} target="_blank" rel="noreferrer">
                  Regarder le live <span aria-hidden="true">→</span>
                </a>
              </Button>
            </Magnetic>
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
              twitch.tv/reverseesportsfr
            </p>
          </div>
        </Reveal>

        <Parallax distance={140}>
          <motion.div style={{ y }}>
          <Reveal delay={0.08}>
            <a
              href={TWITCH_URL}
              target="_blank"
              rel="noreferrer"
              className="group relative block overflow-hidden border border-border bg-panel p-8 sm:p-12"
            >
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Live channel
              </div>
              <p className="mt-10 font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.85] text-foreground transition-transform duration-500 group-hover:-translate-y-1 sm:text-8xl">
                Reverse
                <br />
                eSports FR
              </p>
              <div className="mt-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                <span>Rocket League</span>
                <span className="transition-transform duration-500 group-hover:translate-x-2">Twitch ↗</span>
              </div>
            </a>
          </Reveal>
          </motion.div>
        </Parallax>
      </div>
    </section>
  );
}

function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 220, damping: 26, mass: 0.4 });
  const ry = useSpring(y, { stiffness: 220, damping: 26, mass: 0.4 });
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.body.classList.add("crosshair-on");
    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target as HTMLElement | null;
      setActive(Boolean(target?.closest("a, button, [role='button']")));
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.body.classList.remove("crosshair-on");
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary mix-blend-difference"
        style={{ x, y }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[99] -translate-x-1/2 -translate-y-1/2"
        style={{ x: rx, y: ry }}
      >
        <motion.svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          animate={{ scale: active ? 1.5 : 1, rotate: active ? 45 : 0, opacity: active ? 1 : 0.65 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <circle cx="26" cy="26" r="15" fill="none" stroke="var(--color-primary)" strokeWidth="1" />
          <path d="M26 4v10M26 38v10M4 26h10M38 26h10" stroke="var(--color-primary)" strokeWidth="1" />
        </motion.svg>
      </motion.div>
    </>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-primary"
      style={{ scaleX }}
    />
  );
}

function Recruitment() {

  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section id="recrutement" className="bg-background px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-[1500px]">
        <Reveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-primary">[ 04 ] Recrutements</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-end">
            <SplitHeading
              text="Build the roster."
              className="font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
            />
            <p className="max-w-2xl text-xl leading-relaxed text-muted-foreground">
              Reverse recherche des profils talentueux, motivés et prêts à progresser avec une équipe engagée.
            </p>
          </div>
        </Reveal>

        <ul className="mt-16 border-t border-border">
          {roles.map((role, index) => (
            <motion.li
              key={role.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => setHovered(role.id)}
              onMouseLeave={() => setHovered(null)}
              className="relative overflow-hidden border-b border-border"
            >
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 origin-left bg-primary"
                initial={false}
                animate={{ scaleX: hovered === role.id ? 1 : 0 }}
                transition={{ duration: 0.46, ease: [0.76, 0, 0.24, 1] }}
              />
              <div className="relative grid gap-4 px-1 py-7 sm:grid-cols-[auto_minmax(0,1fr)_minmax(12rem,0.5fr)] sm:items-center sm:py-9">
                <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">
                  {role.id}
                </span>
                <span className="font-[family-name:var(--font-display)] text-5xl uppercase leading-none text-foreground sm:text-7xl">
                  {role.title}
                </span>
                <span className="grid gap-1 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                  <span>{role.meta}</span>
                  <span>{role.detail}</span>
                </span>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Join() {
  return (
    <section className="relative overflow-hidden bg-primary px-4 py-24 text-primary-foreground sm:px-8 sm:py-32">
      <div className="absolute inset-0 opacity-20 grain" />
      <div className="relative mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <Reveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-primary-foreground/70">Discord officiel</p>
          <SplitHeading
            text="Ready for overtime?"
            className="mt-6 max-w-5xl font-[family-name:var(--font-display)] text-stadium uppercase text-primary-foreground"
          />
        </Reveal>
        <Reveal delay={0.08}>
          <div className="max-w-md">
            <p className="text-xl leading-relaxed text-primary-foreground/80">
              Tryouts, questions, staff, communauté : le serveur Discord est le point d'entrée Reverse eSport.
            </p>
            <Magnetic strength={0.35} className="mt-8">
              <Button
                asChild
                variant="secondary"
                className="rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]"
              >
                <a href={DISCORD_URL} target="_blank" rel="noreferrer">
                  Rejoindre maintenant <span aria-hidden="true">→</span>
                </a>
              </Button>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Europe/Paris",
        }).format(new Date()),
      );
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <footer className="border-t border-border bg-background px-4 py-12 sm:px-8">
      <div className="mx-auto grid max-w-[1500px] gap-6 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground md:grid-cols-3">
        <p>© {new Date().getFullYear()} Reverse eSport</p>
        <p className="md:text-center">Paris {time}</p>
        <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary md:text-right">
          discord.gg/bNaVktYkz4
        </a>
      </div>
    </footer>
  );
}

function Home() {
  return (
    <main className="bg-background text-foreground">
      <SmoothScroll />
      <CustomCursor />
      <ScrollProgress />
      <Nav />
      <Hero />
      <Marquee />
      <Structure />
      <KitShowcase />
      <Live />
      <Recruitment />
      <Join />
      <Footer />
    </main>
  );
}