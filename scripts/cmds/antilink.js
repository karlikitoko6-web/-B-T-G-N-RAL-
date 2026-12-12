const blockedLinks = new Map();

module.exports = {
config: {
name: "antilink",
version: "1.0.0",
author: "PHÉNIX 🐦‍🔥",
countDown: 3,
role: 1,
description: "Protection du groupe contre les liens",
category: "ADMIN",
guide: "{pn} on/off/status"
},

onStart: async function ({ event, args, message }) {
	const threadID = event.threadID;
	global.temp ??= {};
	global.temp.phenixAntiLink ??= {};

	const action = (args[0] || "status").toLowerCase();

	if (action === "on") {
		global.temp.phenixAntiLink[threadID] = true;
		return message.reply("🛡️ PHÉNIX ANTI-LINK ACTIVÉ !");
	}

	if (action === "off") {
		global.temp.phenixAntiLink[threadID] = false;
		return message.reply("⚠️ PHÉNIX ANTI-LINK DÉSACTIVÉ.");
	}

	return message.reply(
		`🐦‍🔥 PHÉNIX ANTI-LINK\n\nStatut : ${
			global.temp.phenixAntiLink[threadID] === true ? "ACTIVÉ" : "DÉSACTIVÉ"
		}\n\nCommandes :\n!antilink on\n!antilink off\n!antilink status`
	);
},

onChat: function ({ event, message, usersData, threadsData }) {
	return async function () {
		const threadID = event.threadID;
		const senderID = event.senderID;
		const body = event.body || "";

		if (!body || !senderID || !threadID) return;

		global.temp ??= {};
		global.temp.phenixAntiLink ??= {};

		if (global.temp.phenixAntiLink[threadID] !== true) return;

		const urlPattern = /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|io|co|me|info|xyz|app|site|ly|gg|tk|ml|ga|cf|gq|fr|cd|edu|gov)\b)/i;

		if (!urlPattern.test(body)) return;

		const threadData = await threadsData.get(threadID);
		const admins = threadData.adminIDs || [];

		if (admins.some(admin => String(admin.id || admin) === String(senderID))) return;

		try {
			await message.unsend();
		} catch (error) {
			console.log("[PHÉNIX ANTILINK] Suppression impossible:", error.message);
		}

		return message.reply(
			`🛡️ 𝐏𝐇É𝐍𝐈𝐗 𝐀𝐍𝐓𝐈-𝐋𝐈𝐍𝐊\n━━━━━━━━━━━━━━━━━━\n⚠️ Les liens sont interdits dans ce groupe.\n👤 Membre : ${await usersData.getName(senderID)}\n📜 Merci de respecter les règles.\n━━━━━━━━━━━━━━━━━━`
		);
	};
}

};
