// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from "vitest";
import { altitudeAt, fmtAlt } from "../src/scripts/massif";

describe("fmtAlt", () => {
	it("formats with the Swiss apostrophe separator", () => {
		expect(fmtAlt(4478)).toBe("4’478");
		expect(fmtAlt(408)).toBe("408");
		expect(fmtAlt(1100)).toBe("1’100");
	});
	it("rounds fractional altitudes", () => {
		expect(fmtAlt(1234.6)).toBe("1’235");
	});
});

describe("altitudeAt", () => {
	it("starts at the summit and ends at the valley", () => {
		expect(altitudeAt(0, 4478, 408)).toBe(4478);
		expect(altitudeAt(1, 4478, 408)).toBe(408);
	});
	it("descends linearly", () => {
		expect(altitudeAt(0.5, 4478, 408)).toBeCloseTo((4478 + 408) / 2);
	});
	it("clamps out-of-range progress", () => {
		expect(altitudeAt(-1, 4478, 408)).toBe(4478);
		expect(altitudeAt(2, 4478, 408)).toBe(408);
	});
});
