// SPDX-FileCopyrightText: Hadi Cherkaoui <contact@hide.cherkaoui.ch>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Single source of truth for all site copy and links.
// Copy is captured verbatim from the "Control Plane" design comp
// (design-comps/portfolio/comp-1.html).
// HTML fragments (<em>, <b>, <code> spans) are intentionally carried inside
// strings — section components render them via a set:html-style mechanism.

export interface RailRow {
	label: string;
	/** rendered as <span class="sig">{sig}</span> before {value} */
	sig?: string;
	value: string;
}

export interface SpecRow {
	k: string;
	v: string;
	sig?: boolean;
}

export interface LinkRef {
	label: string;
	href: string;
}

export interface Build {
	name: string;
	tag: string;
	/** may contain inline <code> spans; rendered as set:html */
	paragraphs: string[];
	links: LinkRef[];
	spec?: SpecRow[];
}

export interface Panel {
	label: string;
	body: string;
	tags: string[];
}

export const links = {
	github: "https://github.com/HadiCherkaoui",
	linkedin: "https://www.linkedin.com/in/hadicherkaoui/",
	gitlab: "https://gitlab.cherkaoui.ch/HadiCherkaoui",
	portfolio: "https://gitlab.cherkaoui.ch/HadiCherkaoui/portfolio",
	anvil: "https://gitlab.cherkaoui.ch/HadiCherkaoui/anvil",
	lockbox: "https://gitlab.cherkaoui.ch/HadiCherkaoui/lockbox",
	lockboxController:
		"https://gitlab.cherkaoui.ch/HadiCherkaoui/lockbox-k8s-controller",
	homelabRepo: "https://gitlab.cherkaoui.ch/HadiCherkaoui/homelab-k8s-fluxcd",
	docs: "https://docs.cherkaoui.ch",
	homelabDocs: "https://docs.cherkaoui.ch/homelab",
	homelabNetworkDocs: "https://docs.cherkaoui.ch/homelab/network-architecture/",
	setupDocs: "https://docs.cherkaoui.ch/setup/os-setup",
	tryhackme: "https://tryhackme.com/p/HadiCherkaoui",
	talk: "https://www.vshn.ch/en/blog/cloud-native-computing-switzerland-meetup-may-2026-recap/",
	email: "contact@hide.cherkaoui.ch",
	business: "https://cherkaoui.ch",
	businessRequest: "https://cherkaoui.ch/anfrage",
} as const;

export const profile = {
	name: "Hadi Cherkaoui",
	role: "Platform developer",
	companyRole: "founder & CEO",
	company: "Cherkaoui Systems",
	locationLine: "Zürich, Switzerland",
	kicker: "platform developer · zürich, ch · rust + kubernetes",
	status: "open to platform work",
	// <em> renders as a signal-colored span
	thesisHtml: "The cluster is <em>the runtime</em>, not an afterthought.",
	// hero opening paragraph; <b> wraps the key terms as in the comp
	ledeHtml:
		"I mostly write <b>Rust</b> and <b>Go</b>, and run Kubernetes on bare metal I operate myself. Most of what I build treats the cluster as the state store — typed APIs, no glue.",
} as const;

export const railRows: RailRow[] = [
	{ label: "status", sig: "open", value: " · platform / cloud-native" },
	{ label: "location", value: "Zürich, CH" },
	{ label: "cluster", value: "k0s · Ryzen 5 7600X · 64 GB" },
	{ label: "flagship", value: "anvil · v1.0 · AGPL" },
	{ label: "talk", value: "CNCF Switzerland · 2026" },
	{ label: "skill 53", sig: "regional 1st", value: " · 120 / 120" },
	{ label: "languages", value: "Rust · Go · TypeScript" },
];

export const builds: Build[] = [
	{
		name: "Anvil",
		tag: "— Kubernetes-native game-server panel, in Rust",
		paragraphs: [
			"Existing panels (Crafty, Pterodactyl) assume Docker on a single host. Anvil flips it: a Minecraft server is just a shape of <code>StatefulSet + PVC + Service</code>, and scale-to-zero is <code>replicas: 0</code>. One Axum binary drives the cluster through <code>kube-rs</code> typed APIs — no CRDs, no controller, no reconcile loop.",
			"The frontend ships as a static export embedded with <code>rust-embed</code>: one distroless image, ~30&nbsp;MB, no Node runtime in production.",
		],
		links: [
			{ label: "gitlab.cherkaoui.ch/HadiCherkaoui/anvil →", href: links.anvil },
			{ label: "CNCF Switzerland — VSHN recap", href: links.talk },
		],
		spec: [
			{ k: "runtime", v: "k0s cluster" },
			{ k: "control", v: "1 × Axum binary" },
			{ k: "k8s api", v: "kube-rs (typed)" },
			{ k: "scale-to-zero", v: "replicas: 0", sig: true },
			{ k: "image", v: "~30 MB distroless", sig: true },
			{ k: "store", v: "SQLite" },
			{ k: "license", v: "AGPL · v1.0" },
		],
	},
	{
		name: "Lockbox",
		tag: "— end-to-end-encrypted secrets manager for Kubernetes",
		paragraphs: [
			"Lockbox is my first Rust project — an open-source E2EE secrets manager built for k8s and automation. Ed25519 keypair auth (no master password, SSH-style), AES-256-GCM encryption, and a delta-sync API designed for controllers.",
			"The companion Go controller watches your cluster, pulls changed secrets from Lockbox, decrypts them, and injects them as native k8s Secrets tagged <code>lockbox.io/managed</code>. No secrets in git. No manual <code>kubectl apply</code>.",
		],
		links: [
			{ label: "Lockbox on GitLab", href: links.lockbox },
			{ label: "Controller on GitLab", href: links.lockboxController },
		],
		spec: [
			{ k: "language", v: "Rust (2024)" },
			{ k: "auth", v: "Ed25519 keypair", sig: true },
			{ k: "encryption", v: "AES-256-GCM", sig: true },
			{ k: "controller", v: "Go · controller-runtime" },
			{ k: "k8s api", v: "native Secrets, no CRDs" },
			{ k: "cli", v: "lbx" },
			{ k: "license", v: "AGPL v3" },
		],
	},
];

export const infrastructure: { panels: Panel[]; links: LinkRef[] } = {
	panels: [
		{
			label: "Network",
			body: "Custom OpnSense router with a 10Gig NIC between the ISP and my network. Managed switch: 10Gig uplink, 8×2.5Gig downstream. VLAN segmentation between home and lab environments. WiFi 7 via UniFi U7 Lite.",
			tags: ["OpnSense", "10Gig", "VLAN", "WiFi 7", "UniFi"],
		},
		{
			label: "Cluster & GitOps",
			body: "AMD Ryzen 5 7600X, 64GB DDR5 RAM, k0s on Ubuntu Server. Deployments go through FluxCD, pulling manifests from a self-hosted GitLab instance. I wrote the CI pipelines. Everything is GitOps — no manual kubectl apply in production.",
			tags: ["k0s", "FluxCD", "GitOps", "GitLab CI", "Docker"],
		},
		{
			label: "Identity & Privacy",
			body: "I don't extend trust by convention. Every self-hosted service authenticates through Authentik — my self-hosted SSO. For cloud I use Proton: Swiss jurisdiction, open-source, E2EE by default. Proton Pass for passwords. Proton Drive for offsite backups. Nothing sensitive touches a vendor I can't audit.",
			tags: ["Authentik", "SSO", "Proton", "E2EE", "Zero-trust"],
		},
	],
	links: [
		{ label: "Homelab Documentation", href: links.homelabNetworkDocs },
		{ label: "GitLab", href: links.homelabRepo },
	],
};

export const tools: { panels: Panel[]; links: LinkRef[] } = {
	panels: [
		{
			label: "Operating System",
			body: "I daily-drive Artix Linux — not for the aesthetic, but because I want every layer of my system to match what I mean. dinit instead of systemd, doas instead of sudo, Catppuccin Macchiato across the entire stack. Rolling releases, deliberate choices.",
			tags: ["Artix", "dinit", "doas", "KDE Plasma", "Catppuccin"],
		},
		{
			label: "Languages & AI",
			body: "I write Go when Rust is overkill: tooling, scripts, things that need to compile fast and get out of the way. I know TypeScript and React — but I reach for Leptos when the project shares a codebase with the server. I'm also exploring AI/ML tooling and building with LLM APIs.",
			tags: ["Rust", "Go", "TypeScript", "Leptos", "LLM APIs"],
		},
		{
			label: "Dev Environment",
			body: "Alacritty terminal running Zsh with Powerlevel10k, Tmux for session management, JetBrains Mono everywhere code is displayed. Every tool is chosen, nothing is default.",
			tags: ["Alacritty", "Zsh", "Powerlevel10k", "Tmux", "JetBrains Mono"],
		},
	],
	links: [
		{ label: "Setup Documentation", href: links.setupDocs },
		{ label: "GitHub", href: links.github },
	],
};

export interface CompEntry {
	title: string;
	subtitle: string;
	body: string;
	meta?: string;
}

export const competitions: CompEntry[] = [
	{
		title: "ICT Championships",
		subtitle: "Skill 53 · Cloud Computing",
		body: "I compete in the ICT Championships Switzerland — Skill 53 (Cloud Computing). I won the regional championship with a perfect score of 120/120, and next year I'm going to the nationals in cloud computing.",
		meta: "regional 1st · 120 / 120 · nationals next",
	},
];

export const security = {
	body: "I'm working through TryHackMe's ethical hacking path — hands-on labs covering penetration testing, network exploitation, and security tooling. You don't really understand how to defend a system until you've tried to break one.",
	link: { label: "TryHackMe profile", href: links.tryhackme } satisfies LinkRef,
} as const;

export const company: Build = {
	name: "Cherkaoui Systems",
	tag: "— founder & CEO · IT studio, Zürich",
	paragraphs: [
		"I founded Cherkaoui Systems and run it as CEO. It is an IT studio in Zürich that sells its work as fixed-price packages: workplace support, Microsoft 365, security and backup, websites, networks, servers and cloud. Software teams can also book Kubernetes and DevOps work.",
		"Every job starts with a written offer that states scope, price and delivery date, and nothing begins before the client agrees. Private people get PC help: diagnosis, repair, upgrades and builds, with pickup around Zürich.",
	],
	links: [
		{ label: "cherkaoui.ch", href: links.business },
		{ label: "Request a job", href: links.businessRequest },
	],
	spec: [
		{ k: "role", v: "Founder & CEO", sig: true },
		{ k: "seat", v: "Zürich" },
		{ k: "clients", v: "companies · Vereine · self-employed" },
		{ k: "lines", v: "IT · PC-Hilfe" },
		{ k: "pricing", v: "fixed, from CHF 140", sig: true },
		{ k: "reply", v: "within one working day" },
		{ k: "language", v: "German (de-CH)" },
	],
};

// Hero / footer social set
export const socials: LinkRef[] = [
	{ label: "GitHub", href: links.github },
	{ label: "LinkedIn", href: links.linkedin },
	{ label: "GitLab", href: links.gitlab },
	{ label: "Documentation", href: links.docs },
	{ label: "TryHackMe", href: links.tryhackme },
	{ label: "Email", href: `mailto:${links.email}` },
];

// ── Massif structure (2026-07-24 refactor) ─────────────────────────────
// The descent: real reference altitudes — 4’478 m is the Matterhorn's summit,
// 408 m is Zürich's elevation. Formatted with the Swiss apostrophe separator.

export const survey = {
	top: 4478,
	bottom: 408,
	plate: "Plate I — bare metal",
	coords: "47.3769° N · 8.5417° E",
	surveyed: "2026-07-24",
} as const;

export interface SectionMeta {
	id: string;
	n: string;
	title: string;
	alt: number;
	note?: string;
}

export const sections: SectionMeta[] = [
	{
		id: "builds",
		n: "01",
		title: "What I build — two systems, both AGPL",
		alt: 3200,
	},
	{
		id: "company",
		n: "02",
		title: "What I run — Cherkaoui Systems",
		alt: 2400,
	},
	{
		id: "infrastructure",
		n: "03",
		title: "Infrastructure — below the cloud line",
		alt: 1800,
	},
	{ id: "tools", n: "04", title: "Tools — chosen, nothing default", alt: 1400 },
	{ id: "competition", n: "05", title: "Competition", alt: 900 },
	{ id: "security", n: "06", title: "Security", alt: 600 },
	{ id: "contact", n: "07", title: "Contact — valley floor, Zürich", alt: 408 },
];

// A real line of his, from the tools ledger — set monumental mid-descent.
export const statement = {
	alt: 1100,
	kicker: "field note — from the tools ledger",
	// <em> renders in alpenglow
	html: "“I want every layer of my system to match <em>what I mean</em>.”",
	attr: "Artix · dinit · doas — chosen, nothing default.",
} as const;

export const heroMedia = {
	still: "/media/massif-end.jpg",
	ink: "/media/massif-ink.jpg",
} as const;

// ContactSection "Find me here" list (verbatim labels + display values)
export const findMe: Array<LinkRef & { value: string }> = [
	{ label: "GitHub", value: "HadiCherkaoui", href: links.github },
	{ label: "LinkedIn", value: "hadicherkaoui", href: links.linkedin },
	{ label: "GitLab", value: "gitlab.cherkaoui.ch", href: links.gitlab },
	{ label: "Documentation", value: "docs.cherkaoui.ch", href: links.docs },
	{
		label: "Homelab Docs",
		value: "docs.cherkaoui.ch/homelab",
		href: links.homelabDocs,
	},
	{ label: "TryHackMe", value: "HadiCherkaoui", href: links.tryhackme },
	{ label: "Cherkaoui Systems", value: "cherkaoui.ch", href: links.business },
	{
		label: "Email",
		value: "contact@hide.cherkaoui.ch",
		href: `mailto:${links.email}`,
	},
];
