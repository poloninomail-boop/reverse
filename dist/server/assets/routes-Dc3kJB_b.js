import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
//#region src/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
//#endregion
//#region src/components/ui/button.tsx
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ jsx(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
//#endregion
//#region src/components/fx.tsx
function SmoothScroll() {
	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let raf = 0;
		let destroy = () => {};
		(async () => {
			const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
				import("lenis"),
				import("gsap"),
				import("gsap/ScrollTrigger")
			]);
			gsap.registerPlugin(ScrollTrigger);
			const lenis = new Lenis({
				duration: 1.15,
				smoothWheel: true
			});
			const tick = (time) => {
				lenis.raf(time * 1e3);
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
function Tilt({ children, className = "", strength = 12, scale = 1.02, glare = false }) {
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el || !window.matchMedia("(pointer: fine)").matches) return;
		let cleanup = () => {};
		(async () => {
			const { gsap } = await import("gsap");
			const inner = el.firstElementChild;
			if (!inner) return;
			gsap.set(el, { perspective: 1200 });
			gsap.set(inner, {
				transformStyle: "preserve-3d",
				willChange: "transform"
			});
			const rotX = gsap.quickTo(inner, "rotationX", {
				duration: .6,
				ease: "power3.out"
			});
			const rotY = gsap.quickTo(inner, "rotationY", {
				duration: .6,
				ease: "power3.out"
			});
			const sc = gsap.quickTo(inner, "scale", {
				duration: .6,
				ease: "power3.out"
			});
			const move = (event) => {
				const rect = el.getBoundingClientRect();
				const nx = (event.clientX - rect.left) / rect.width - .5;
				const ny = (event.clientY - rect.top) / rect.height - .5;
				rotY(nx * strength * 2);
				rotX(-ny * strength * 2);
				sc(scale);
				if (glare) {
					el.style.setProperty("--gx", `${(nx + .5) * 100}%`);
					el.style.setProperty("--gy", `${(ny + .5) * 100}%`);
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
	}, [
		strength,
		scale,
		glare
	]);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className,
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative h-full w-full",
			children: [children, glare ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute inset-0 opacity-60",
				style: { background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), color-mix(in oklab, var(--color-chrome) 22%, transparent), transparent 55%)" }
			}) : null]
		})
	});
}
function Magnetic({ children, className = "", strength = .35 }) {
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el || !window.matchMedia("(pointer: fine)").matches) return;
		let cleanup = () => {};
		(async () => {
			const { gsap } = await import("gsap");
			const xTo = gsap.quickTo(el, "x", {
				duration: .7,
				ease: "elastic.out(1, 0.4)"
			});
			const yTo = gsap.quickTo(el, "y", {
				duration: .7,
				ease: "elastic.out(1, 0.4)"
			});
			const move = (event) => {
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
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: `inline-block ${className}`,
		children
	});
}
function SplitHeading({ text, className = "", as: Tag = "h2" }) {
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let cleanup = () => {};
		(async () => {
			const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
			gsap.registerPlugin(ScrollTrigger);
			const words = el.querySelectorAll("[data-word]");
			const tween = gsap.fromTo(words, {
				yPercent: 118,
				rotate: 5,
				opacity: 0
			}, {
				yPercent: 0,
				rotate: 0,
				opacity: 1,
				duration: 1,
				ease: "expo.out",
				stagger: .07,
				scrollTrigger: {
					trigger: el,
					start: "top 85%",
					once: true
				}
			});
			cleanup = () => {
				tween.scrollTrigger?.kill();
				tween.kill();
			};
		})();
		return () => cleanup();
	}, [text]);
	return /* @__PURE__ */ jsxs(Tag, {
		ref,
		className,
		children: [/* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: text
		}), /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: "flex flex-wrap gap-x-[0.25em]",
			children: text.split(" ").map((word, index) => /* @__PURE__ */ jsx("span", {
				className: "overflow-hidden pb-[0.08em]",
				children: /* @__PURE__ */ jsx("span", {
					"data-word": true,
					className: "inline-block",
					children: word
				})
			}, `${word}-${index}`))
		})]
	});
}
function Parallax({ children, className = "", distance = 120 }) {
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let cleanup = () => {};
		(async () => {
			const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
			gsap.registerPlugin(ScrollTrigger);
			const tween = gsap.fromTo(el, { y: distance / 2 }, {
				y: -distance / 2,
				ease: "none",
				scrollTrigger: {
					trigger: el,
					start: "top bottom",
					end: "bottom top",
					scrub: true
				}
			});
			cleanup = () => {
				tween.scrollTrigger?.kill();
				tween.kill();
			};
		})();
		return () => cleanup();
	}, [distance]);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className,
		children
	});
}
//#endregion
//#region src/assets/jersey-back.png
var jersey_back_default = "/assets/jersey-back-C_MsZSCf.png";
//#endregion
//#region src/assets/jersey-front.png
var jersey_front_default = "/assets/jersey-front-CEMyVBYp.png";
//#endregion
//#region src/routes/index.tsx?tsr-split=component
var DISCORD_URL = "https://discord.gg/bNaVktYkz4";
var TWITCH_URL = "https://twitch.tv/reverseesportsfr";
var SHOP_URL = "https://www.chezyokoesport.fr/product/23621648/maillot-reverse-esport";
var navItems = [
	["Structure", "#structure"],
	["Kit", "#kit"],
	["Live", "#live"],
	["Recrutement", "#recrutement"]
];
var stats = [
	{
		value: "08.03.24",
		label: "Création"
	},
	{
		value: "1901",
		label: "Association"
	},
	{
		value: "GC1+",
		label: "Tryouts"
	},
	{
		value: "SSL",
		label: "Objectif"
	}
];
var roles = [
	{
		id: "01",
		title: "Joueurs",
		meta: "GC1 à SSL 2k+",
		detail: "Roster compétitif Rocket League"
	},
	{
		id: "02",
		title: "Coachs",
		meta: "Rémunération possible",
		detail: "Replay review, mental, mécanique"
	},
	{
		id: "03",
		title: "Manageurs",
		meta: "Rémunération possible",
		detail: "Tournois, planning, line-up"
	},
	{
		id: "04",
		title: "Monteurs",
		meta: "Clips & highlights",
		detail: "TikTok, shorts, trailers"
	},
	{
		id: "05",
		title: "Graphistes",
		meta: "Identité visuelle",
		detail: "Matchday, kit, réseaux"
	},
	{
		id: "06",
		title: "Modération",
		meta: "Mods & super-mods",
		detail: "Discord, accueil, sécurité"
	}
];
var kits = [{
	id: "front",
	label: "Face",
	src: jersey_front_default,
	alt: "Maillot Reverse eSport face avant"
}, {
	id: "back",
	label: "Dos",
	src: jersey_back_default,
	alt: "Maillot Reverse eSport face arrière"
}];
function Mark({ className = "" }) {
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		className,
		children: [/* @__PURE__ */ jsx("path", {
			d: "M5 6l18 36h8L13 6H5z",
			fill: "currentColor"
		}), /* @__PURE__ */ jsx("path", {
			d: "M35 6h8l-10 20h-8z",
			fill: "currentColor",
			opacity: "0.55"
		})]
	});
}
function Nav() {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("header", {
		className: "fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/55 backdrop-blur-xl",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-8",
			children: [
				/* @__PURE__ */ jsxs("a", {
					href: "#top",
					className: "flex min-w-0 items-center gap-3",
					children: [/* @__PURE__ */ jsx(Mark, { className: "h-7 w-7 shrink-0 text-primary" }), /* @__PURE__ */ jsx("span", {
						className: "truncate font-mono text-[10px] uppercase tracking-[0.35em] text-foreground",
						children: "Reverse eSport"
					})]
				}),
				/* @__PURE__ */ jsxs("nav", {
					className: "hidden items-center gap-8 md:flex",
					children: [navItems.map(([label, href]) => /* @__PURE__ */ jsx("a", {
						href,
						className: "font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-foreground",
						children: label
					}, href)), /* @__PURE__ */ jsx(Button, {
						asChild: true,
						size: "sm",
						className: "rounded-none px-5 font-mono text-[10px] uppercase tracking-[0.25em]",
						children: /* @__PURE__ */ jsx("a", {
							href: DISCORD_URL,
							target: "_blank",
							rel: "noreferrer",
							children: "Discord"
						})
					})]
				}),
				/* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => setOpen(true),
					className: "rounded-none font-mono text-[10px] uppercase tracking-[0.28em] md:hidden",
					children: "Menu"
				})
			]
		})
	}), /* @__PURE__ */ jsx(AnimatePresence, { children: open ? /* @__PURE__ */ jsxs(motion.div, {
		initial: { clipPath: "inset(0 0 100% 0)" },
		animate: { clipPath: "inset(0 0 0% 0)" },
		exit: { clipPath: "inset(0 0 100% 0)" },
		transition: {
			duration: .55,
			ease: [
				.76,
				0,
				.24,
				1
			]
		},
		className: "fixed inset-0 z-[70] flex flex-col justify-between bg-background px-5 py-5 text-foreground",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ jsx(Mark, { className: "h-8 w-8 text-primary" }), /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => setOpen(false),
					className: "rounded-none font-mono text-[10px] uppercase tracking-[0.28em]",
					children: "Fermer"
				})]
			}),
			/* @__PURE__ */ jsx("nav", {
				className: "grid gap-2",
				children: [...navItems, ["Discord", DISCORD_URL]].map(([label, href]) => /* @__PURE__ */ jsx("a", {
					href,
					onClick: () => setOpen(false),
					className: "font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.84] text-foreground transition-colors hover:text-primary sm:text-8xl",
					children: label
				}, label))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "font-mono text-[10px] uppercase tracking-[0.35em] text-muted-foreground",
				children: "Est. 08.03.2024 — Rocket League"
			})
		]
	}) : null })] });
}
function TunnelLayer({ depth, rotate }) {
	return /* @__PURE__ */ jsx(motion.div, {
		className: "absolute left-1/2 top-1/2 aspect-square rounded-[2rem] border border-border/70",
		style: {
			width: `${42 + depth * 18}vw`,
			rotate: `${rotate}deg`,
			x: "-50%",
			y: "-50%"
		},
		animate: {
			scale: [
				.84,
				1.04,
				.84
			],
			opacity: [
				.14,
				.42,
				.14
			]
		},
		transition: {
			duration: 5 + depth * .65,
			repeat: Infinity,
			ease: "easeInOut"
		}
	});
}
function StadiumTunnel() {
	return /* @__PURE__ */ jsxs("div", {
		className: "pointer-events-none absolute inset-0 overflow-hidden stadium-mask",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "absolute inset-0",
				children: [
					/* @__PURE__ */ jsx(TunnelLayer, {
						depth: 0,
						rotate: 15
					}),
					/* @__PURE__ */ jsx(TunnelLayer, {
						depth: 1,
						rotate: 25
					}),
					/* @__PURE__ */ jsx(TunnelLayer, {
						depth: 2,
						rotate: 35
					}),
					/* @__PURE__ */ jsx(TunnelLayer, {
						depth: 3,
						rotate: 45
					}),
					/* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" }),
					/* @__PURE__ */ jsx("div", { className: "absolute left-[55%] top-[48%] h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-chrome/5 blur-[100px]" })
				]
			}),
			/* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-[18%] h-px w-[65vw] -translate-x-1/2 boost-line" }),
			/* @__PURE__ */ jsx("div", { className: "absolute bottom-[18%] left-1/2 h-px w-[54vw] -translate-x-1/2 boost-line" })
		]
	});
}
function Hero() {
	const ref = useRef(null);
	const mx = useMotionValue(0);
	const my = useMotionValue(0);
	const px = useSpring(mx, {
		stiffness: 45,
		damping: 22,
		mass: .9
	});
	const py = useSpring(my, {
		stiffness: 45,
		damping: 22,
		mass: .9
	});
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start start", "end start"]
	});
	const titleY = useTransform(scrollYProgress, [0, 1], [0, -160]);
	const kitY = useTransform(scrollYProgress, [0, 1], [0, 220]);
	const kitScale = useTransform(scrollYProgress, [0, 1], [1, .86]);
	const heroOpacity = useTransform(scrollYProgress, [0, .8], [1, 0]);
	const kitRotateY = useTransform(px, (v) => v * 14);
	const kitRotateX = useTransform(py, (v) => v * -9);
	const kitX = useTransform(px, (v) => v * 22);
	const ringRotate = useTransform(px, (v) => v * 20);
	return /* @__PURE__ */ jsxs("section", {
		id: "top",
		ref,
		onMouseMove: (event) => {
			const rect = event.currentTarget.getBoundingClientRect();
			mx.set((event.clientX - rect.left) / rect.width - .5);
			my.set((event.clientY - rect.top) / rect.height - .5);
		},
		onMouseLeave: () => {
			mx.set(0);
			my.set(0);
		},
		className: "grain relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-background px-4 pt-20 text-foreground sm:px-8",
		children: [
			/* @__PURE__ */ jsx(StadiumTunnel, {}),
			/* @__PURE__ */ jsxs(motion.div, {
				className: "pointer-events-none absolute inset-x-0 top-[14vh] z-10 text-center",
				style: {
					y: titleY,
					opacity: heroOpacity
				},
				children: [/* @__PURE__ */ jsx("p", {
					className: "mx-auto mb-4 w-fit border border-border/70 bg-background/45 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.36em] text-primary backdrop-blur-md",
					children: "Rocket League / Structure 1901"
				}), /* @__PURE__ */ jsxs("h1", {
					className: "relative font-[family-name:var(--font-display)] text-mega uppercase text-foreground",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: "Reverse eSport"
						}),
						/* @__PURE__ */ jsx(motion.span, {
							"aria-hidden": "true",
							className: "block italic",
							initial: {
								y: 120,
								opacity: 0
							},
							animate: {
								y: 0,
								opacity: 1
							},
							transition: {
								duration: .9,
								ease: [
									.16,
									1,
									.3,
									1
								]
							},
							children: "Reverse"
						}),
						/* @__PURE__ */ jsx(motion.span, {
							"aria-hidden": "true",
							className: "-mt-8 block text-transparent [-webkit-text-stroke:1px_var(--color-chrome)] sm:-mt-14",
							initial: {
								y: 90,
								opacity: 0
							},
							animate: {
								y: 0,
								opacity: .28
							},
							transition: {
								duration: .9,
								delay: .12,
								ease: [
									.16,
									1,
									.3,
									1
								]
							},
							children: "eSport"
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs(motion.div, {
				className: "relative z-20 grid w-full max-w-[1500px] items-center gap-8 pt-12 lg:grid-cols-[0.9fr_minmax(20rem,0.75fr)_0.9fr]",
				style: { opacity: heroOpacity },
				children: [
					/* @__PURE__ */ jsx(motion.div, {
						className: "hidden self-end pb-14 lg:block",
						style: { y: useTransform(scrollYProgress, [0, 1], [0, -40]) },
						children: /* @__PURE__ */ jsx(Panel, {
							label: "Mission",
							value: "Progression",
							number: "01",
							children: "Accompagner les joueurs passionnés jusqu'à leur plein potentiel, puis installer Reverse parmi les noms respectés de l'eSport."
						})
					}),
					/* @__PURE__ */ jsxs(motion.div, {
						className: "relative flex min-h-[62svh] items-center justify-center",
						style: {
							y: kitY,
							scale: kitScale
						},
						children: [/* @__PURE__ */ jsx(motion.div, {
							className: "absolute h-[62vh] w-[62vh] rounded-full border border-border/50",
							style: { rotate: ringRotate }
						}), /* @__PURE__ */ jsx(motion.img, {
							src: jersey_front_default,
							alt: "Maillot Reverse eSport noir, chrome et rouge laser",
							className: "chrome-shadow relative z-10 h-[56svh] max-h-[680px] w-auto object-contain sm:h-[66svh]",
							initial: {
								opacity: 0,
								y: 40
							},
							animate: {
								opacity: 1,
								y: 0
							},
							transition: {
								duration: 1.2,
								delay: .15,
								ease: [
									.16,
									1,
									.3,
									1
								]
							},
							style: {
								rotateY: kitRotateY,
								rotateX: kitRotateX,
								x: kitX,
								transformPerspective: 1400
							}
						})]
					}),
					/* @__PURE__ */ jsx(motion.div, {
						className: "hidden pt-28 lg:block",
						style: { y: useTransform(scrollYProgress, [0, 1], [0, -70]) },
						children: /* @__PURE__ */ jsx(Panel, {
							label: "Tryouts",
							value: "GC1 → SSL",
							number: "02",
							children: "Joueurs, coachs, managers, créatifs et modération : la structure recrute maintenant pour passer un cap."
						})
					})
				]
			}),
			/* @__PURE__ */ jsxs(motion.div, {
				className: "absolute bottom-5 left-4 right-4 z-30 grid gap-3 sm:left-8 sm:right-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end",
				style: { opacity: heroOpacity },
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-3",
					children: stats.map((stat) => /* @__PURE__ */ jsxs("div", {
						className: "border border-border/60 bg-background/50 px-4 py-3 backdrop-blur-md",
						children: [/* @__PURE__ */ jsx("p", {
							className: "font-[family-name:var(--font-display)] text-2xl uppercase leading-none text-foreground",
							children: stat.value
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground",
							children: stat.label
						})]
					}, stat.label))
				}), /* @__PURE__ */ jsx(Button, {
					asChild: true,
					className: "rounded-none px-7 py-6 font-mono text-[10px] uppercase tracking-[0.28em]",
					children: /* @__PURE__ */ jsxs("a", {
						href: DISCORD_URL,
						target: "_blank",
						rel: "noreferrer",
						children: ["Entrer Discord ", /* @__PURE__ */ jsx("span", {
							"aria-hidden": "true",
							children: "→"
						})]
					})
				})]
			})
		]
	});
}
function Panel({ label, value, number, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-border/70 bg-background/45 p-5 backdrop-blur-xl",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-12 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground",
				children: [/* @__PURE__ */ jsx("span", { children: label }), /* @__PURE__ */ jsx("span", { children: number })]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "font-[family-name:var(--font-display)] text-5xl uppercase leading-[0.85] text-foreground",
				children: value
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-5 text-sm leading-relaxed text-muted-foreground",
				children
			})
		]
	});
}
function Marquee() {
	const words = [
		"Reverse",
		"Rocket League",
		"Chrome Stadium",
		"GC1 → SSL",
		"Tryouts",
		"08.03.2024"
	];
	return /* @__PURE__ */ jsx("div", {
		className: "overflow-hidden border-y border-border bg-primary py-4 text-primary-foreground",
		children: /* @__PURE__ */ jsx("div", {
			className: "flex w-max marquee-track",
			children: [0, 1].map((track) => /* @__PURE__ */ jsx("div", {
				className: "flex shrink-0 items-center",
				children: words.map((word) => /* @__PURE__ */ jsxs("span", {
					className: "flex items-center gap-7 whitespace-nowrap px-7 font-[family-name:var(--font-display)] text-4xl uppercase leading-none sm:text-6xl",
					children: [word, /* @__PURE__ */ jsx(Mark, { className: "h-6 w-6 text-primary-foreground" })]
				}, `${track}-${word}`))
			}, track))
		})
	});
}
function Reveal({ children, delay = 0 }) {
	return /* @__PURE__ */ jsx(motion.div, {
		initial: {
			y: 50,
			opacity: 0
		},
		whileInView: {
			y: 0,
			opacity: 1
		},
		viewport: {
			once: true,
			margin: "-80px"
		},
		transition: {
			duration: .75,
			delay,
			ease: [
				.16,
				1,
				.3,
				1
			]
		},
		children
	});
}
function Structure() {
	return /* @__PURE__ */ jsxs("section", {
		id: "structure",
		className: "relative overflow-hidden bg-background px-4 py-24 sm:px-8 sm:py-32",
		children: [/* @__PURE__ */ jsx("div", { className: "absolute left-0 top-0 h-px w-full boost-line" }), /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[0.62fr_1fr] lg:items-start",
			children: [/* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsxs("div", {
				className: "sticky top-24",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-mono text-[10px] uppercase tracking-[0.35em] text-primary",
					children: "[ 01 ] Structure"
				}), /* @__PURE__ */ jsx(SplitHeading, {
					text: "New team. Full reverse.",
					className: "mt-6 font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
				})]
			}) }), /* @__PURE__ */ jsxs("div", {
				className: "grid gap-6",
				children: [
					/* @__PURE__ */ jsx(Reveal, {
						delay: .05,
						children: /* @__PURE__ */ jsx("p", {
							className: "max-w-3xl text-2xl font-medium leading-tight text-foreground sm:text-4xl",
							children: "Reverse eSport est née le 08/03/2024 pour accompagner les joueurs Rocket League dans leur progression et construire une structure respectée."
						})
					}),
					/* @__PURE__ */ jsx(Reveal, {
						delay: .1,
						children: /* @__PURE__ */ jsx("p", {
							className: "max-w-2xl text-lg leading-relaxed text-muted-foreground",
							children: "Nous sommes actuellement sous loi 1901. L'équipe avance avec une mentalité simple : travail dur, exigence, entraide et joueurs motivés qui veulent vraiment passer au niveau supérieur."
						})
					}),
					/* @__PURE__ */ jsx(Reveal, {
						delay: .15,
						children: /* @__PURE__ */ jsx("div", {
							className: "grid gap-3 pt-10 sm:grid-cols-2",
							children: stats.map((stat) => /* @__PURE__ */ jsx("div", {
								className: "border border-border bg-panel transition-colors duration-300 hover:border-primary/60",
								children: /* @__PURE__ */ jsxs("div", {
									className: "p-6",
									children: [/* @__PURE__ */ jsx("p", {
										className: "font-[family-name:var(--font-display)] text-6xl uppercase leading-none text-foreground",
										children: stat.value
									}), /* @__PURE__ */ jsx("p", {
										className: "mt-4 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground",
										children: stat.label
									})]
								})
							}, stat.label))
						})
					})
				]
			})]
		})]
	});
}
function KitShowcase() {
	const [active, setActive] = useState(0);
	const kit = kits[active];
	return /* @__PURE__ */ jsxs("section", {
		id: "kit",
		className: "relative overflow-hidden border-y border-border bg-panel px-4 py-24 sm:px-8 sm:py-32",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "pointer-events-none absolute inset-0 stadium-mask",
			children: [/* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-1/2 h-[70vw] w-[70vw] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[4rem] border border-border/60" }), /* @__PURE__ */ jsx("div", { className: "absolute left-1/2 top-1/2 h-[48vw] w-[48vw] -translate-x-1/2 -translate-y-1/2 rotate-[32deg] rounded-[3rem] border border-primary/40" })]
		}), /* @__PURE__ */ jsxs("div", {
			className: "relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(20rem,0.7fr)] lg:items-center",
			children: [/* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx(Tilt, {
				strength: 10,
				scale: 1.03,
				className: "relative flex min-h-[620px] items-center justify-center overflow-hidden",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex h-full w-full items-center justify-center",
					children: [/* @__PURE__ */ jsx("div", { className: "absolute h-[32rem] w-[32rem] rounded-full bg-primary/15 blur-[110px]" }), /* @__PURE__ */ jsx(AnimatePresence, {
						mode: "wait",
						children: /* @__PURE__ */ jsx(motion.img, {
							src: kit.src,
							alt: kit.alt,
							className: "chrome-shadow relative h-[78vh] max-h-[760px] w-auto object-contain",
							initial: {
								opacity: 0,
								rotateY: -24,
								x: -70
							},
							animate: {
								opacity: 1,
								rotateY: 0,
								x: 0
							},
							exit: {
								opacity: 0,
								rotateY: 24,
								x: 70
							},
							transition: {
								duration: .7,
								ease: [
									.16,
									1,
									.3,
									1
								]
							}
						}, kit.id)
					})]
				})
			}) }), /* @__PURE__ */ jsx(Reveal, {
				delay: .08,
				children: /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("p", {
						className: "font-mono text-[10px] uppercase tracking-[0.35em] text-primary",
						children: "[ 02 ] Kit officiel"
					}),
					/* @__PURE__ */ jsx(SplitHeading, {
						text: "Black kit, red boost.",
						className: "mt-6 font-[family-name:var(--font-display)] text-7xl uppercase leading-[0.82] text-foreground sm:text-9xl"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-8 max-w-md text-lg leading-relaxed text-muted-foreground",
						children: "Maillot noir profond, accents rouge laser, identité Reverse nette. Face et dos sont prêts pour pseudo, numéro et roster compétitif."
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-10 flex gap-3",
						children: kits.map((item, index) => /* @__PURE__ */ jsx(Button, {
							variant: active === index ? "default" : "outline",
							onClick: () => setActive(index),
							className: "rounded-none px-7 font-mono text-[10px] uppercase tracking-[0.28em]",
							children: item.label
						}, item.id))
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6",
						children: [/* @__PURE__ */ jsx(Magnetic, {
							strength: .3,
							children: /* @__PURE__ */ jsx(Button, {
								asChild: true,
								className: "group rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]",
								children: /* @__PURE__ */ jsxs("a", {
									href: SHOP_URL,
									target: "_blank",
									rel: "noreferrer",
									children: ["Acheter le maillot", /* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										className: "transition-transform group-hover:translate-x-1",
										children: "→"
									})]
								})
							})
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-3 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground",
							children: "Boutique officielle — chezyokoesport.fr"
						})]
					})
				] })
			})]
		})]
	});
}
function Live() {
	const ref = useRef(null);
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start end", "end start"]
	});
	const y = useTransform(scrollYProgress, [0, 1], [80, -80]);
	const glow = useTransform(scrollYProgress, [
		0,
		.5,
		1
	], [
		.1,
		.45,
		.1
	]);
	return /* @__PURE__ */ jsxs("section", {
		id: "live",
		ref,
		className: "relative overflow-hidden bg-background px-4 py-24 sm:px-8 sm:py-32",
		children: [/* @__PURE__ */ jsx(motion.div, {
			"aria-hidden": "true",
			className: "pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/40 blur-[150px]",
			style: { opacity: glow }
		}), /* @__PURE__ */ jsxs("div", {
			className: "relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[0.75fr_1fr] lg:items-center",
			children: [/* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsx("p", {
					className: "font-mono text-[10px] uppercase tracking-[0.35em] text-primary",
					children: "[ 03 ] Live"
				}),
				/* @__PURE__ */ jsx(SplitHeading, {
					text: "On air.",
					className: "mt-6 font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-8 max-w-md text-lg leading-relaxed text-muted-foreground",
					children: "Scrims, tournois et sessions coaching : tout se joue en direct sur la chaîne Twitch officielle Reverse eSport."
				}),
				/* @__PURE__ */ jsx(Magnetic, {
					strength: .3,
					className: "mt-10",
					children: /* @__PURE__ */ jsx(Button, {
						asChild: true,
						className: "rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]",
						children: /* @__PURE__ */ jsxs("a", {
							href: TWITCH_URL,
							target: "_blank",
							rel: "noreferrer",
							children: ["Regarder le live ", /* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "→"
							})]
						})
					})
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-3 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground",
					children: "twitch.tv/reverseesportsfr"
				})
			] }) }), /* @__PURE__ */ jsx(Parallax, {
				distance: 140,
				children: /* @__PURE__ */ jsx(motion.div, {
					style: { y },
					children: /* @__PURE__ */ jsx(Reveal, {
						delay: .08,
						children: /* @__PURE__ */ jsxs("a", {
							href: TWITCH_URL,
							target: "_blank",
							rel: "noreferrer",
							className: "group relative block overflow-hidden border border-border bg-panel p-8 sm:p-12",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-primary",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "relative flex h-2 w-2",
										children: [/* @__PURE__ */ jsx("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" }), /* @__PURE__ */ jsx("span", { className: "relative inline-flex h-2 w-2 rounded-full bg-primary" })]
									}), "Live channel"]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-10 font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.85] text-foreground transition-transform duration-500 group-hover:-translate-y-1 sm:text-8xl",
									children: [
										"Reverse",
										/* @__PURE__ */ jsx("br", {}),
										"eSports FR"
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground",
									children: [/* @__PURE__ */ jsx("span", { children: "Rocket League" }), /* @__PURE__ */ jsx("span", {
										className: "transition-transform duration-500 group-hover:translate-x-2",
										children: "Twitch ↗"
									})]
								})
							]
						})
					})
				})
			})]
		})]
	});
}
function CustomCursor() {
	const x = useMotionValue(-100);
	const y = useMotionValue(-100);
	const rx = useSpring(x, {
		stiffness: 220,
		damping: 26,
		mass: .4
	});
	const ry = useSpring(y, {
		stiffness: 220,
		damping: 26,
		mass: .4
	});
	const [enabled, setEnabled] = useState(false);
	const [active, setActive] = useState(false);
	useEffect(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		setEnabled(true);
		document.body.classList.add("crosshair-on");
		const move = (event) => {
			x.set(event.clientX);
			y.set(event.clientY);
			const target = event.target;
			setActive(Boolean(target?.closest("a, button, [role='button']")));
		};
		window.addEventListener("pointermove", move);
		return () => {
			window.removeEventListener("pointermove", move);
			document.body.classList.remove("crosshair-on");
		};
	}, [x, y]);
	if (!enabled) return null;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(motion.div, {
		"aria-hidden": "true",
		className: "pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary mix-blend-difference",
		style: {
			x,
			y
		}
	}), /* @__PURE__ */ jsx(motion.div, {
		"aria-hidden": "true",
		className: "pointer-events-none fixed left-0 top-0 z-[99] -translate-x-1/2 -translate-y-1/2",
		style: {
			x: rx,
			y: ry
		},
		children: /* @__PURE__ */ jsxs(motion.svg, {
			width: "52",
			height: "52",
			viewBox: "0 0 52 52",
			animate: {
				scale: active ? 1.5 : 1,
				rotate: active ? 45 : 0,
				opacity: active ? 1 : .65
			},
			transition: {
				duration: .35,
				ease: [
					.16,
					1,
					.3,
					1
				]
			},
			children: [/* @__PURE__ */ jsx("circle", {
				cx: "26",
				cy: "26",
				r: "15",
				fill: "none",
				stroke: "var(--color-primary)",
				strokeWidth: "1"
			}), /* @__PURE__ */ jsx("path", {
				d: "M26 4v10M26 38v10M4 26h10M38 26h10",
				stroke: "var(--color-primary)",
				strokeWidth: "1"
			})]
		})
	})] });
}
function ScrollProgress() {
	const { scrollYProgress } = useScroll();
	const scaleX = useSpring(scrollYProgress, {
		stiffness: 120,
		damping: 28,
		mass: .3
	});
	return /* @__PURE__ */ jsx(motion.div, {
		"aria-hidden": "true",
		className: "fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-primary",
		style: { scaleX }
	});
}
function Recruitment() {
	const [hovered, setHovered] = useState(null);
	return /* @__PURE__ */ jsx("section", {
		id: "recrutement",
		className: "bg-background px-4 py-24 sm:px-8 sm:py-32",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-[1500px]",
			children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx("p", {
				className: "font-mono text-[10px] uppercase tracking-[0.35em] text-primary",
				children: "[ 04 ] Recrutements"
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-end",
				children: [/* @__PURE__ */ jsx(SplitHeading, {
					text: "Build the roster.",
					className: "font-[family-name:var(--font-display)] text-stadium uppercase text-foreground"
				}), /* @__PURE__ */ jsx("p", {
					className: "max-w-2xl text-xl leading-relaxed text-muted-foreground",
					children: "Reverse recherche des profils talentueux, motivés et prêts à progresser avec une équipe engagée."
				})]
			})] }), /* @__PURE__ */ jsx("ul", {
				className: "mt-16 border-t border-border",
				children: roles.map((role, index) => /* @__PURE__ */ jsxs(motion.li, {
					initial: {
						opacity: 0,
						y: 24
					},
					whileInView: {
						opacity: 1,
						y: 0
					},
					viewport: {
						once: true,
						margin: "-80px"
					},
					transition: {
						duration: .6,
						delay: index * .04,
						ease: [
							.16,
							1,
							.3,
							1
						]
					},
					onMouseEnter: () => setHovered(role.id),
					onMouseLeave: () => setHovered(null),
					className: "relative overflow-hidden border-b border-border",
					children: [/* @__PURE__ */ jsx(motion.span, {
						"aria-hidden": "true",
						className: "absolute inset-0 origin-left bg-primary",
						initial: false,
						animate: { scaleX: hovered === role.id ? 1 : 0 },
						transition: {
							duration: .46,
							ease: [
								.76,
								0,
								.24,
								1
							]
						}
					}), /* @__PURE__ */ jsxs("div", {
						className: "relative grid gap-4 px-1 py-7 sm:grid-cols-[auto_minmax(0,1fr)_minmax(12rem,0.5fr)] sm:items-center sm:py-9",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground",
								children: role.id
							}),
							/* @__PURE__ */ jsx("span", {
								className: "font-[family-name:var(--font-display)] text-5xl uppercase leading-none text-foreground sm:text-7xl",
								children: role.title
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "grid gap-1 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground",
								children: [/* @__PURE__ */ jsx("span", { children: role.meta }), /* @__PURE__ */ jsx("span", { children: role.detail })]
							})
						]
					})]
				}, role.id))
			})]
		})
	});
}
function Join() {
	return /* @__PURE__ */ jsxs("section", {
		className: "relative overflow-hidden bg-primary px-4 py-24 text-primary-foreground sm:px-8 sm:py-32",
		children: [/* @__PURE__ */ jsx("div", { className: "absolute inset-0 opacity-20 grain" }), /* @__PURE__ */ jsxs("div", {
			className: "relative mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-[1fr_auto] lg:items-end",
			children: [/* @__PURE__ */ jsxs(Reveal, { children: [/* @__PURE__ */ jsx("p", {
				className: "font-mono text-[10px] uppercase tracking-[0.35em] text-primary-foreground/70",
				children: "Discord officiel"
			}), /* @__PURE__ */ jsx(SplitHeading, {
				text: "Ready for overtime?",
				className: "mt-6 max-w-5xl font-[family-name:var(--font-display)] text-stadium uppercase text-primary-foreground"
			})] }), /* @__PURE__ */ jsx(Reveal, {
				delay: .08,
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-md",
					children: [/* @__PURE__ */ jsx("p", {
						className: "text-xl leading-relaxed text-primary-foreground/80",
						children: "Tryouts, questions, staff, communauté : le serveur Discord est le point d'entrée Reverse eSport."
					}), /* @__PURE__ */ jsx(Magnetic, {
						strength: .35,
						className: "mt-8",
						children: /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "secondary",
							className: "rounded-none px-8 py-6 font-mono text-[10px] uppercase tracking-[0.28em]",
							children: /* @__PURE__ */ jsxs("a", {
								href: DISCORD_URL,
								target: "_blank",
								rel: "noreferrer",
								children: ["Rejoindre maintenant ", /* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									children: "→"
								})]
							})
						})
					})]
				})
			})]
		})]
	});
}
function Footer() {
	const [time, setTime] = useState("");
	useEffect(() => {
		const update = () => {
			setTime(new Intl.DateTimeFormat("fr-FR", {
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit",
				timeZone: "Europe/Paris"
			}).format(/* @__PURE__ */ new Date()));
		};
		update();
		const interval = window.setInterval(update, 1e3);
		return () => window.clearInterval(interval);
	}, []);
	return /* @__PURE__ */ jsx("footer", {
		className: "border-t border-border bg-background px-4 py-12 sm:px-8",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto grid max-w-[1500px] gap-6 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground md:grid-cols-3",
			children: [
				/* @__PURE__ */ jsxs("p", { children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" Reverse eSport"
				] }),
				/* @__PURE__ */ jsxs("p", {
					className: "md:text-center",
					children: ["Paris ", time]
				}),
				/* @__PURE__ */ jsx("a", {
					href: DISCORD_URL,
					target: "_blank",
					rel: "noreferrer",
					className: "transition-colors hover:text-primary md:text-right",
					children: "discord.gg/bNaVktYkz4"
				})
			]
		})
	});
}
function Home() {
	return /* @__PURE__ */ jsxs("main", {
		className: "bg-background text-foreground",
		children: [
			/* @__PURE__ */ jsx(SmoothScroll, {}),
			/* @__PURE__ */ jsx(CustomCursor, {}),
			/* @__PURE__ */ jsx(ScrollProgress, {}),
			/* @__PURE__ */ jsx(Nav, {}),
			/* @__PURE__ */ jsx(Hero, {}),
			/* @__PURE__ */ jsx(Marquee, {}),
			/* @__PURE__ */ jsx(Structure, {}),
			/* @__PURE__ */ jsx(KitShowcase, {}),
			/* @__PURE__ */ jsx(Live, {}),
			/* @__PURE__ */ jsx(Recruitment, {}),
			/* @__PURE__ */ jsx(Join, {}),
			/* @__PURE__ */ jsx(Footer, {})
		]
	});
}
//#endregion
export { Home as component };
