module.exports = {
	config: {
		name: "crime",
		aliases: ["braquage", "delit"],
		version: "1.0",
		author: "KARLI",
		countDown: 5,
		role: 0,
		description: {
			en: "Tenter un crime risqué pour gagner beaucoup d'argent (ou perdre une amende)"
		},
		category: "economie",
		guide: {
			en: "{pn}"
		}
	},

	langs: {
		en: {
			cooldown: "⏳ La police te surveille encore ! Reviens dans %1.",
			win: "%1",
			lose: "%1"
		},
		fr: {
			cooldown: "⏳ La police te surveille encore ! Reviens dans %1.",
			win: "%1",
			lose: "%1"
		}
	},

	onStart: async function ({ message, event, usersData, getLang }) {
		const { senderID } = event;
		const userData = await usersData.get(senderID);
		const data = userData.data || {};
		const money = userData.money || 0;
		const exp = userData.exp || 0;
		const userName = userData.name || "Voyageur";

		const cooldownTime = 20 * 60 * 1000;
		const lastCrime = data.lastCrime || 0;
		const now = Date.now();

		if (now - lastCrime < cooldownTime) {
			const remaining = cooldownTime - (now - lastCrime);
			const mins = Math.floor(remaining / 60000);
			const secs = Math.floor((remaining % 60000) / 1000);
			return message.reply(getLang("cooldown", `${mins}m ${secs}s`));
		}

		data.lastCrime = now;

		const isSuccess = Math.random() < 0.58;

		if (isSuccess) {
			const gain = Math.floor(Math.random() * 1800) + 700;
			const expGain = Math.floor(Math.random() * 40) + 15;

			const scenarios = [
				`🏦 Tu as piraté le coffre de la banque centrale et volé`,
				`💎 Tu as revendu un diamant rare au marché noir pour`,
				`🚚 Tu as intercepté un convoi VIP et récupéré`,
				`💻 Tu as dérobé des cryptomonnaies d'un milliardaire pour`,
				`🎭 Tu as réussi le braquage du casino de Terre Promise et gagné`
			];
			const text = scenarios[Math.floor(Math.random() * scenarios.length)];

			const newMoney = money + gain;
			await usersData.set(senderID, {
				money: newMoney,
				exp: exp + expGain,
				data
			});

			return message.reply(
				`╔═══════════════════════╗\n` +
				`   💰  𝐂𝐑𝐈𝐌𝐄 𝐑𝐄́𝐔𝐒𝐒𝐈  💰\n` +
				`╚═══════════════════════╝\n` +
				`👤 ᴄᴏᴜᴘᴀʙʟᴇ : ${userName}\n\n` +
				`✦ ${text} +${gain.toLocaleString()} $ !\n` +
				`✦ ✨ ᴇxᴘ : +${expGain}\n` +
				`✦ 💳 ꜱᴏʟᴅᴇ : ${newMoney.toLocaleString()} $`
			);
		} else {
			const fine = Math.min(money, Math.floor(Math.random() * 900) + 300);

			const failScenarios = [
				`🚔 La police t'a arrêté en pleine fuite ! Amende payée :`,
				`📸 Une caméra cachée t'a filmé ! Caution versée :`,
				`🚨 L'alarme a sonné trop tôt ! Tu as perdu`,
				`🕵️ Un complice t'a trahi ! Tu dois payer`
			];
			const text = failScenarios[Math.floor(Math.random() * failScenarios.length)];

			const newMoney = Math.max(0, money - fine);
			await usersData.set(senderID, {
				money: newMoney,
				data
			});

			return message.reply(
				`╔═══════════════════════╗\n` +
				`   🚨  𝐂𝐑𝐈𝐌𝐄 𝐄́𝐂𝐇𝐎𝐔𝐄́  🚨\n` +
				`╚═══════════════════════╝\n` +
				`👤 ꜱᴜꜱᴘᴇᴄᴛ : ${userName}\n\n` +
				`✦ ${text} -${fine.toLocaleString()} $ !\n` +
				`✦ 💳 ꜱᴏʟᴅᴇ : ${newMoney.toLocaleString()} $`
			);
		}
	}
};
