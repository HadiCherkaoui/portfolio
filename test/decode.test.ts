import { describe, it, expect } from "vitest";
import {
	scrambleText,
	partialText,
	computeProgress,
} from "../src/scripts/decode";

describe("scrambleText", () => {
	it("preserves length and space positions", () => {
		const s = scrambleText("ab cd");
		expect(s.length).toBe(5);
		expect(s[2]).toBe(" ");
	});
	it("only emits pool chars or spaces", () => {
		const pool = "XY";
		const s = scrambleText("ab cd", pool);
		expect(/^[XY] [XY][XY]$/.test(s) || /^[XY][XY] [XY][XY]$/.test(s)).toBe(
			true,
		);
	});
});

describe("partialText", () => {
	it("p=1 returns the original", () => {
		expect(partialText("Hello world", 1)).toBe("Hello world");
	});
	it("p=0 scrambles every non-space char", () => {
		const out = partialText("Hello", 0, "X");
		expect(out).toBe("XXXXX");
	});
	it("locks left-to-right as p grows", () => {
		const out = partialText("ABCDEFGHIJ", 0.5, "x"); // ~5 locked from left
		expect(out.slice(0, 4)).toBe("ABCD");
		expect(out.slice(5)).toMatch(/^x+$/);
	});
});

describe("computeProgress", () => {
	const vh = 1000;
	it("is 1 when the element is at/above the read line", () => {
		expect(computeProgress(400, 0, vh, 5000)).toBe(1); // top 400 < b(500)
	});
	it("is 0 when far below the viewport", () => {
		expect(computeProgress(2000, 0, vh, 5000)).toBe(0);
	});
	it("resolves a bottom-stranded element at max scroll", () => {
		const scrollHeight = 1500; // maxScroll = 500
		const elDocTop = 1400; // at maxScroll, rectTop = 900 (> b=500)
		const rectTop = elDocTop - 500; // == 900 at max scroll
		expect(computeProgress(rectTop, 500, vh, scrollHeight)).toBe(1);
	});
});
