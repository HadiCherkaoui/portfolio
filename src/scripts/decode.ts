export const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/<>#%{}=:+";
const rnd = (pool: string) => pool[(Math.random() * pool.length) | 0];

export function scrambleText(text: string, pool: string = POOL): string {
	let o = "";
	for (const ch of text) o += ch === " " || ch === "\n" ? ch : rnd(pool);
	return o;
}

export function partialText(
	text: string,
	p: number,
	pool: string = POOL,
): string {
	let o = "";
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		o +=
			ch === " " || ch === "\n"
				? ch
				: p * text.length > i + 0.5
					? ch
					: rnd(pool);
	}
	return o;
}

// 0..1; corrects for max scroll so elements near the document bottom resolve when fully scrolled.
export function computeProgress(
	rectTop: number,
	scrollY: number,
	vh: number,
	scrollHeight: number,
): number {
	const a = vh * 0.94,
		b = vh * 0.5;
	const maxScroll = Math.max(0, scrollHeight - vh);
	const topMin = rectTop + scrollY - maxScroll;
	const bEff = Math.max(b, topMin);
	const aEff = Math.max(a, bEff + 1);
	return Math.max(0, Math.min(1, (aEff - rectTop) / (aEff - bEff)));
}

export const prefersReducedMotion = () =>
	matchMedia("(prefers-reduced-motion: reduce)").matches;

type Target = {
	el: HTMLElement;
	nodes: Text[];
	texts: string[];
	N: number;
	last: number;
	inView?: boolean;
	resolved?: boolean;
};

function textNodes(el: Node): Text[] {
	const out: Text[] = [];
	el.childNodes.forEach((c) => {
		if (c.nodeType === 3) out.push(c as Text);
		else if (c.nodeType === 1) out.push(...textNodes(c));
	});
	return out;
}
function model(el: HTMLElement): Target {
	const nodes = textNodes(el),
		texts = nodes.map((n) => n.nodeValue ?? "");
	return { el, nodes, texts, N: texts.join("").length, last: -2 };
}
function apply(t: Target, fn: (ch: string, gi: number) => string) {
	let gi = 0;
	t.nodes.forEach((nd, k) => {
		const s = t.texts[k];
		let o = "";
		for (const ch of s) {
			o += ch === " " || ch === "\n" ? ch : fn(ch, gi);
			gi++;
		}
		nd.nodeValue = o;
	});
}
const scramble = (t: Target) => apply(t, () => rnd(POOL));
const partial = (t: Target, p: number) =>
	apply(t, (ch, gi) => (p * t.N > gi + 0.5 ? ch : rnd(POOL)));
const resolve = (t: Target) =>
	t.nodes.forEach((nd, k) => (nd.nodeValue = t.texts[k]));

export function initDataDecode(els: HTMLElement[]) {
	const ts = els.map(model);
	if (prefersReducedMotion()) {
		ts.forEach(resolve);
		return;
	}
	const lock = () =>
		ts.forEach((t) => {
			t.el.style.minWidth = "";
			t.el.style.minWidth = t.el.getBoundingClientRect().width + "px";
		});
	(document.fonts?.ready ?? Promise.resolve()).then(lock);
	addEventListener("resize", lock, { passive: true });
	const loop = () => {
		const sh = document.documentElement.scrollHeight,
			vh = innerHeight;
		for (const t of ts) {
			const p = computeProgress(
				t.el.getBoundingClientRect().top,
				scrollY,
				vh,
				sh,
			);
			if (p >= 1) {
				if (t.last !== 1) {
					resolve(t);
					t.last = 1;
				}
			} else if (p <= 0) {
				if (t.last !== 0) {
					scramble(t);
					t.last = 0;
				}
			} else {
				partial(t, p);
				t.last = p;
			}
		}
		requestAnimationFrame(loop);
	};
	requestAnimationFrame(loop);
}

// PROSE: replay a fire-once decode each time the element (re)enters the viewport — both directions.
export function initProseDecode(els: HTMLElement[]) {
	const ts = els.map(model);
	if (prefersReducedMotion()) {
		ts.forEach(resolve);
		return;
	}
	ts.forEach(scramble); // no flash of real text
	const playOnce = (t: Target) => {
		t.resolved = false;
		const dur = Math.min(1200, Math.max(450, t.N * 9)),
			s = performance.now();
		const tick = (now: number) => {
			const p = Math.min(1, (now - s) / dur);
			if (p >= 1) {
				resolve(t);
				t.el.style.minHeight = "";
				t.resolved = true;
				return;
			}
			partial(t, p);
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	};
	(document.fonts?.ready ?? Promise.resolve()).then(() => {
		ts.forEach(
			(t) =>
				(t.el.style.minHeight = t.el.getBoundingClientRect().height + "px"),
		);
		const map = new Map(ts.map((t) => [t.el, t] as const));
		const io = new IntersectionObserver(
			(es) =>
				es.forEach((e) => {
					const t = map.get(e.target as HTMLElement);
					if (!t) return;
					if (e.isIntersecting) {
						if (!t.inView) {
							t.inView = true;
							playOnce(t);
						}
					} else t.inView = false;
				}),
			{ threshold: 0.06, rootMargin: "0px 0px -8% 0px" },
		);
		ts.forEach((t) => io.observe(t.el));
		const reconcile = () => {
			for (const t of ts) {
				if (t.inView || t.resolved) continue;
				if (t.el.getBoundingClientRect().bottom < 0) {
					resolve(t);
					t.resolved = true;
				}
			}
		};
		addEventListener("scroll", reconcile, { passive: true });
		requestAnimationFrame(reconcile); // catch hash/deep-link landing on load
	});
}

export function initHero(el: HTMLElement) {
	const text = el.textContent ?? "";
	if (prefersReducedMotion()) {
		el.textContent = text;
		return;
	}
	const play = (dur: number) => {
		const s = performance.now();
		const tick = (now: number) => {
			const p = Math.min(1, (now - s) / dur);
			el.textContent = partialText(text, p);
			if (p < 1) requestAnimationFrame(tick);
			else el.textContent = text;
		};
		requestAnimationFrame(tick);
	};
	play(820);
	let out = false;
	new IntersectionObserver(
		(es) =>
			es.forEach((e) => {
				if (e.isIntersecting) {
					if (out) {
						play(640);
						out = false;
					}
				} else out = true;
			}),
		{ threshold: 0.55 },
	).observe(el);
}
