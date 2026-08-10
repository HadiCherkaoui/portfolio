// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { initContact } from "./contact";
import { initMassif } from "./massif";

function boot() {
	initMassif();
	const form = document.querySelector<HTMLFormElement>("#contact-form");
	const status = document.querySelector<HTMLElement>("#contact-status");
	if (form && status) initContact(form, status);
}
if (document.readyState !== "loading") boot();
else addEventListener("DOMContentLoaded", boot);
