// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

const RATE_LIMIT_MIN = 5;
const KEY = "lastSubmission";

type Kind = "ok" | "err" | "info";

export function initContact(form: HTMLFormElement, statusEl: HTMLElement) {
	const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const label = btn?.textContent ?? "Send message";
	const setStatus = (msg: string, kind: Kind) => {
		statusEl.textContent = msg;
		statusEl.dataset.kind = kind;
	};

	form.addEventListener("submit", async (e) => {
		e.preventDefault();

		const last = Number(localStorage.getItem(KEY) || 0);
		const now = Date.now();
		const minsLeft = Math.ceil(RATE_LIMIT_MIN - (now - last) / 60000);
		if (last && minsLeft > 0) {
			setStatus(
				`Hold on — you can send another message in ${minsLeft} min. Or email me: contact@hide.cherkaoui.ch`,
				"info",
			);
			return;
		}

		const url = import.meta.env.PUBLIC_DISCORD_WEBHOOK_URL;
		const data = new FormData(form);
		if (btn) {
			btn.disabled = true;
			btn.textContent = "Sending…";
		}
		setStatus("Sending…", "info");

		try {
			if (!url) throw new Error("no webhook configured");
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					embeds: [
						{
							title: "New message from hadi.cherkaoui.ch",
							color: 0x5cc8ff,
							fields: [
								{
									name: "Name",
									value: String(data.get("name") || "—"),
									inline: true,
								},
								{
									name: "Email",
									value: String(data.get("email") || "—"),
									inline: true,
								},
								{ name: "Message", value: String(data.get("message") || "—") },
							],
							timestamp: new Date().toISOString(),
						},
					],
				}),
			});
			if (!res.ok) throw new Error(`status ${res.status}`);
			localStorage.setItem(KEY, String(now));
			form.reset();
			setStatus("Sent. I'll reply from contact@hide.cherkaoui.ch.", "ok");
		} catch {
			setStatus(
				"That didn't send. Email me directly: contact@hide.cherkaoui.ch",
				"err",
			);
		} finally {
			if (btn) {
				btn.disabled = false;
				btn.textContent = label;
			}
		}
	});
}
