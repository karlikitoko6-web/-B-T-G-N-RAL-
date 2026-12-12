const sharp = require("sharp");
const { Readable } = require("stream");

const COOLDOWN = 24 * 60 * 60 * 1000;
const BASE_REWARD = 500;
const STREAK_BONUS = 100;
const WEEKLY_BONUS = 2500;

function escapeXML(text) {
	return String(text).replace(/[<>&'"]/g, c => ({
		"<": "&lt;", ">": "&gt;", "&": "&amp;",
		"'": "&apos;", '"': "&quot;"
	}[c]));
}

function createDailyImage(data) {
	const name = escapeXML(data.name);
	const svg = `
	<svg width="1000" height="1200" xmlns="http://www.w3.org/2000/svg">
	<defs>
		<linearGradient id="bg" x2="1" y2="1">
			<stop stop-color="#090014"/>
			<stop offset="0.5" stop-color="#31051c"/>
			<stop offset="1" stop-color="#090014"/>
		</linearGradient>
		<linearGradient id="gold" x2="0" y2="1">
			<stop stop-color="#fff4a6"/>
			<stop offset="0.5" stop-color="#ffbd25"/>
			<stop offset="1" stop-color="#a84b00"/>
		</linearGradient>
	</defs>

	<rect width="1000" height="1200" rx="35" fill="url(#bg)"/>
	<rect x="20" y="20" width="960" height="1160" rx="30"
		fill="none" stroke="url(#gold)" stroke-width="7"/>

	<text x="500" y="100" text-anchor="middle"
		font-size="65" font-weight="bold" fill="url(#gold)">
		🐦‍🔥 PHÉNIX EMPIRE
	</text>
	<text x="500" y="175" text-anchor="middle"
		font-size="48" fill="#fff">DAILY REWARD</text>

	<text x="500" y="270" text-anchor="middle"
		font-size="38" fill="#ffcf55">BONJOUR ${name} !</text>
	<text x="500" y="330" text-anchor="middle"
		font-size="28" fill="#fff">Ta récompense est arrivée !</text>

	<rect x="65" y="385" width="870" height="350" rx="25"
		fill="#160b25" stroke="#ffbd25" stroke-width="4"/>
	<text x="500" y="445" text-anchor="middle"
		font-size="38" fill="url(#gold)">RÉCOMPENSE DU JOUR</text>

	<text x="120" y="525" font-size="32" fill="#fff">Base</text>
	<text x="850" y="525" text-anchor="end"
		font-size="36" fill="#ffcf35">+${data.base}</text>

	<text x="120" y="590" font-size="32" fill="#fff">Bonus de série</text>
	<text x="850" y="590" text-anchor="end"
		font-size="36" fill="#ffcf35">+${data.streakBonus}</text>

	<text x="120" y="655" font-size="32" fill="#fff">Bonus surprise</text>
	<text x="850" y="655" text-anchor="end"
		font-size="36" fill="#ffcf35">+${data.random}</text>

	<rect x="65" y="775" width="870" height="145" rx="25"
		fill="#720018" stroke="#ffbd25" stroke-width="5"/>
	<text x="500" y="830" text-anchor="middle"
		font-size="34" fill="#fff">TOTAL GAGNÉ</text>
	<text x="500" y="890" text-anchor="middle"
		font-size="55" font-weight="bold" fill="#ffe45c">
		+${data.total} PIÈCES
	</text>

	<text x="500" y="990" text-anchor="middle"
		font-size="31" fill="#fff">TON SOLDE : ${data.balance} pièces</text>
	<text x="500" y="1045" text-anchor="middle"
		font-size="29" fill="#ffcf55">SÉRIE : ${data.streak} jour(s)</text>
	<text x="500" y="1100" text-anchor="middle"
		font-size="27" fill="#fff">PROCHAIN DAILY : 24 heures</text>
	<text x="500" y="1150" text-anchor="middle"
		font-size="25" fill="#ff8b35">RENAÎTRE DES CENDRES</text>
	</svg>`;

	return sharp(Buffer.from(svg)).png().toBuffer();
}

module.exports = {
	config: {
		name: "daily",
		version: "2.0.0",
		author: "PHÉNIX 🐦‍🔥",
		countDown: 5,
		role: 0,
		description: "Récompense quotidienne PHÉNIX",
		category: "GAME",
		guide: "{pn}"
	},

	onStart: async function ({ api, event, usersData }) {
		const uid = event.senderID;
		const now = Date.now();

		try {
			const user = await usersData.get(uid);
			const data = user.data || {};
			const daily = data.phenixDaily || {};

			const lastClaim = Number(daily.lastClaim || 0);
			const remaining = COOLDOWN - (now - lastClaim);

			if (remaining > 0) {
				const hours = Math.floor(remaining / 3600000);
				const minutes = Math.floor((remaining % 3600000) / 60000);

				return api.sendMessage(
					`🐦‍🔥 PHÉNIX DAILY\n\nTu as déjà récupéré ta récompense.\nReviens dans ${hours}h ${minutes}min.`,
					event.threadID,
					event.messageID
				);
			}

			const previousStreak = Number(daily.streak || 0);
			const streak = now - lastClaim <= COOLDOWN * 2
				? previousStreak + 1
				: 1;

			const base = BASE_REWARD;
			const streakBonus = Math.min(streak, 10) * STREAK_BONUS;
			const random = Math.floor(Math.random() * 301);
			const weekly = streak % 7 === 0 ? WEEKLY_BONUS : 0;
			const total = base + streakBonus + random + weekly;

			const balance = Number(user.money || 0) + total;
			const newDaily = {
				lastClaim: now,
				streak,
				totalClaims: Number(daily.totalClaims || 0) + 1,
				totalEarned: Number(daily.totalEarned || 0) + total
			};

			await usersData.set(uid, {
				money: balance,
				data: {
					...data,
					phenixDaily: newDaily
				}
			});

			const name = await usersData.getName(uid) || "Membre";

			const image = await createDailyImage({
				name,
				base,
				streakBonus,
				random,
				total,
				balance,
				streak
			});

			const body =
				`🐦‍🔥 PHÉNIX EMPIRE — DAILY\n\n` +
				`🎁 Récompense de base : +${base}\n` +
				`🔥 Bonus de série : +${streakBonus}\n` +
				`🎲 Bonus surprise : +${random}\n` +
				(weekly ? `👑 Bonus hebdomadaire : +${weekly}\n` : "") +
				`\n💰 TOTAL : +${total} pièces\n` +
				`🏦 Nouveau solde : ${balance} pièces\n` +
				`🔥 Série : ${streak} jour(s)`;

			return api.sendMessage({
				body,
				attachment: Readable.from([image])
			}, event.threadID, event.messageID);

		} catch (error) {
			console.error("[PHENIX DAILY]", error);
			return api.sendMessage(
				"❌ Une erreur est survenue avec le DAILY. Consulte les logs Render.",
				event.threadID,
				event.messageID
			);
		}
	}
};
