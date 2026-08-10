// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Massif mechanics: the altimeter descent and rail tracking.

/** Swiss thousands separator: 4478 -> "4’478" (de-CH convention). */
export function fmtAlt(n: number): string {
	return Math.round(n)
		.toString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, "’");
}

/** Linear altitude for a scroll progress p ∈ [0,1]. */
export function altitudeAt(p: number, top: number, bottom: number): number {
	const clamped = Math.min(1, Math.max(0, p));
	return top - clamped * (top - bottom);
}

export function initAltimeter(rail: HTMLElement): void {
	const out = rail.querySelector<HTMLElement>("[data-altimeter]");
	if (!out) return;
	const top = Number(rail.dataset.top ?? 4478);
	const bottom = Number(rail.dataset.bottom ?? 408);
	let ticking = false;
	const update = () => {
		const max = document.documentElement.scrollHeight - innerHeight;
		const p = max > 0 ? scrollY / max : 1;
		out.textContent = fmtAlt(altitudeAt(p, top, bottom));
	};
	addEventListener(
		"scroll",
		() => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				update();
				ticking = false;
			});
		},
		{ passive: true },
	);
	update();
}

export function initRailTracking(rail: HTMLElement): void {
	const items = Array.from(rail.querySelectorAll<HTMLElement>("li[data-s]"));
	if (!items.length) return;
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (!e.isIntersecting) continue;
				for (const li of items)
					li.classList.toggle("on", li.dataset.s === e.target.id);
			}
		},
		{ rootMargin: "-35% 0px -55% 0px" },
	);
	for (const li of items) {
		const el = document.getElementById(li.dataset.s ?? "");
		if (el) io.observe(el);
	}
}

export function initMassif(): void {
	const rail = document.querySelector<HTMLElement>(".rail");
	if (rail) {
		initAltimeter(rail);
		initRailTracking(rail);
	}
}
