import { POOL, prefersReducedMotion } from "./decode";

const rnd = () => POOL[(Math.random() * POOL.length) | 0];

export function initField(cv: HTMLCanvasElement) {
	const ctx = cv.getContext("2d");
	if (!ctx) return;
	const cell = 26,
		dpr = Math.min(devicePixelRatio || 1, 2),
		BASE = 0.09;
	let w = 0,
		h = 0,
		cols = 0,
		rows = 0,
		grid: string[] = [],
		lastY = scrollY,
		churn = 0,
		running = false;

	const paint = (alpha: number) => {
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = `hsla(208,38%,72%,${alpha})`;
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < cols; x++)
				ctx.fillText(grid[y * cols + x], x * cell + 4, y * cell + 4);
	};
	const size = () => {
		w = innerWidth;
		h = innerHeight;
		cv.width = w * dpr;
		cv.height = h * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.font = "12px ui-monospace, monospace";
		ctx.textBaseline = "top";
		cols = Math.ceil(w / cell) + 1;
		rows = Math.ceil(h / cell) + 1;
		grid = Array.from({ length: cols * rows }, rnd);
		paint(BASE);
	};

	size();
	addEventListener("resize", size, { passive: true });
	if (prefersReducedMotion()) return; // static texture only

	const frame = () => {
		churn *= 0.91;
		const flips = Math.floor((0.015 + churn * 0.14) * grid.length);
		for (let k = 0; k < flips; k++)
			grid[(Math.random() * grid.length) | 0] = rnd();
		paint(BASE + churn * 0.17);
		if (churn > 0.012) requestAnimationFrame(frame);
		else {
			running = false;
			paint(BASE);
		}
	};
	addEventListener(
		"scroll",
		() => {
			churn = Math.min(1, churn + Math.abs(scrollY - lastY) / 600);
			lastY = scrollY;
			if (!running) {
				running = true;
				requestAnimationFrame(frame);
			}
		},
		{ passive: true },
	);
}
