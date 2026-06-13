import { initDataDecode, initProseDecode, initHero } from "./decode";
import { initField } from "./field";
import { initContact } from "./contact";

function boot() {
	const all = (s: string) =>
		Array.from(document.querySelectorAll<HTMLElement>(s));
	initDataDecode(all("[data-decode]"));
	initProseDecode(all("[data-decode-once]"));
	const hero = document.querySelector<HTMLElement>("[data-decode-hero]");
	if (hero) initHero(hero);
	const field = document.querySelector<HTMLCanvasElement>("#field");
	if (field) initField(field);
	const form = document.querySelector<HTMLFormElement>("#contact-form");
	const status = document.querySelector<HTMLElement>("#contact-status");
	if (form && status) initContact(form, status);
}
if (document.readyState !== "loading") boot();
else addEventListener("DOMContentLoaded", boot);
