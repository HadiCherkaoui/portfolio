// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/// <reference types="astro/client" />
interface ImportMetaEnv {
	readonly PUBLIC_DISCORD_WEBHOOK_URL?: string;
}
interface ImportMeta {
	readonly env: ImportMetaEnv;
}
