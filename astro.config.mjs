// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
	site: "https://hadi.cherkaoui.ch",
	output: "static",
	vite: { plugins: [tailwind()] },
});
