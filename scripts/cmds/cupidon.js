const axios = require("axios");
const { Readable } = require("stream");

module.exports = {
	config: {
		name: "cupidon",
		version: "1.0.0",
		author: "PHÉNIX 🐦‍🔥",
		countDown: 10,
		role: 0,
		description: "Trouver un couple au hasard",
		category: "FUN",
		guide: "{pn}"
	},

	onStart: async function ({ event, message, api }) {
		try {
			const members = (event.participantIDs || [])
				.filter(id => id !== api.getCurrentUserID());

			if (members.length < 2)
				return message.reply("💔 Il faut au moins deux membres pour jouer.");

			const shuffled = [...members].sort(() => Math.random() - 0.5);
			const couple = shuffled.slice(0, 2);

			const info = await api.getUserInfo(couple);

			const first = info[couple[0]];
			const second = info[couple[1]];

			if (!first || !second)
				return message.reply("❌ Impossible de récupérer les profils.");

			const compatibility = Math.floor(Math.random() * 101);

			let verdict;
			if (compatibility >= 90) verdict = "💍 AMOUR ÉTERNEL";
			else if (compatibility >= 70) verdict = "❤️ GRAND AMOUR";
			else if (compatibility >= 50) verdict = "💕 BELLE COMPLICITÉ";
			else if (compatibility >= 30) verdict = "💗 AMITIÉ POSSIBLE";
			else verdict = "💔 OUF... CUPIDON A RATÉ SA FLÈCHE !";

			const bar = "❤️".repeat(Math.floor(compatibility / 10)) +
				"🤍".repeat(10 - Math.floor(compatibility / 10));

			let attachments = [];

			for (const person of [first, second]) {
				if (person.profileUrl) {
					try {
						const response = await axios.get(person.profileUrl, {
							responseType: "arraybuffer",
							timeout: 10000
						});
						attachments.push(
							Readable.from(Buffer.from(response.data))
						);
					} catch (e) {}
				}
			}

			const result =
				`🐦‍🔥 𝐏𝐇É𝐍𝐈𝐗 𝐄𝐌𝐏𝐈𝐑𝐄\n` +
				`💘 𝐋𝐄 𝐓𝐄𝐒𝐓 𝐃𝐄 𝐂𝐔𝐏𝐈𝐃𝐎𝐍\n` +
				`━━━━━━━━━━━━━━━━━━\n\n` +
				`💑 PREMIER MEMBRE : ${first.name}\n` +
				`💞 DEUXIÈME MEMBRE : ${second.name}\n\n` +
				`💘 COMPATIBILITÉ : ${compatibility}%\n` +
				`${bar}\n\n` +
				`🏆 RÉSULTAT : ${verdict}\n\n` +
				`🔥 RENAÎTRE DES CENDRES 🔥`;

			return message.reply({
				body: result,
				attachment: attachments.length ? attachments : undefined
			});

		} catch (error) {
			console.error("CUPIDON ERROR:", error);
			return message.reply("❌ Cupidon rencontre un problème. Réessaie plus tard.");
		}
	}
};
