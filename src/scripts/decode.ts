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
