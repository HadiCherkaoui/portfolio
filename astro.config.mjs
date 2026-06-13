import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
	site: "https://hadi.cherkaoui.ch",
	output: "static",
	vite: { plugins: [tailwind()] },
});
