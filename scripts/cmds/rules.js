// ======================================
// 🐦‍🔥 PHÉNIX EMPIRE - RULES SYSTEM
// ======================================

module.exports = {
	config: {
		name: "rules",
		version: "1.0.0",
		author: "PHÉNIX 🐦‍🔥",
		countDown: 3,
		role: 0,
		description: "Afficher et gérer le règlement du groupe",
		category: "GROUP",
		guide: "{pn} | {pn} set <règlement> | {pn} reset"
	},

	onStart: async function ({ event, args, message, threadsData, role }) {
		const threadID = event.threadID;
		const action = (args[0] || "").toLowerCase();

		if (action === "set") {
			if (role < 1)
				return message.reply("❌ Seuls les administrateurs peuvent modifier le règlement.");

			const rules = args.slice(1).join(" ").trim();

			if (!rules)
				return message.reply("⚠️ Écris le règlement après !rules set.");

			await threadsData.set(threadID, rules, "data.phenixRules");

			return message.reply("✅ Le règlement de PHÉNIX EMPIRE a été enregistré !");
		}

		if (action === "reset") {
			if (role < 1)
				return message.reply("❌ Réservé aux administrateurs.");

			await threadsData.set(threadID, "", "data.phenixRules");

			return message.reply("🗑️ Le règlement personnalisé a été supprimé.");
		}

		const rules = await threadsData.get(threadID, "data.phenixRules", "");

		if (!rules) {
			return message.reply(
				`🐦‍🔥 PHÉNIX EMPIRE\n━━━━━━━━━━━━━━━━━━\n` +
				`📜 Aucun règlement personnalisé.\n` +
				`Un administrateur peut en ajouter un avec :\n` +
				`!rules set Votre règlement\n━━━━━━━━━━━━━━━━━━`
			);
		}

		return message.reply(
			`🐦‍🔥 𝐏𝐇É𝐍𝐈𝐗 𝐄𝐌𝐏𝐈𝐑𝐄\n` +
			`⚜️ RÈGLEMENT DU GROUPE\n` +
			`━━━━━━━━━━━━━━━━━━\n\n` +
			`${rules}\n\n` +
			`━━━━━━━━━━━━━━━━━━\n` +
			`🔥 PUISSANCE • HONNEUR • LÉGENDE`
		);
	}
};
