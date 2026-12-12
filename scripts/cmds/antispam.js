// ======================================
// 🐦‍🔥 PHÉNIX ANTI-SPAM SYSTEM
// ======================================

global.temp ??= {};
global.temp.phenixSpam ??= {};
global.temp.phenixSpamSettings ??= {};

const spamData = global.temp.phenixSpam;
const settings = global.temp.phenixSpamSettings;

module.exports = {
  config: {
    name: "antispam",
    version: "1.0.0",
    author: "PHÉNIX 🐦‍🔥",
    countDown: 3,
    role: 1,
    description: "Protection automatique contre le spam",
    category: "ADMIN",
    guide: "{pn} on/off/status"
  },

  onStart: async function ({ event, args, message }) {
    const threadID = event.threadID;
    const action = (args[0] || "status").toLowerCase();

    if (action === "on") {
      settings[threadID] = true;
      return message.reply("🛡️ ANTI-SPAM PHÉNIX ACTIVÉ !");
    }

    if (action === "off") {
      settings[threadID] = false;
      return message.reply("⚠️ ANTI-SPAM DÉSACTIVÉ.");
    }

    return message.reply(
      `🐦‍🔥 PHÉNIX ANTI-SPAM\n\n` +
      `Statut : ${settings[threadID] === false ? "DÉSACTIVÉ" : "ACTIVÉ"}\n\n` +
      `Commandes :\n` +
      `!antispam on\n` +
      `!antispam off\n` +
      `!antispam status`
    );
  },

  onChat: function ({ event, message }) {
    return async function () {
      const threadID = event.threadID;
      const senderID = event.senderID;
      const body = (event.body || "").trim();

      if (!body || !senderID || !threadID) return;
      if (settings[threadID] === false) return;
      if (senderID == global.GoatBot?.botID) return;

      const now = Date.now();
      const key = `${threadID}_${senderID}`;

      if (!spamData[key]) {
        spamData[key] = {
          messages: [],
          lastWarning: 0
        };
      }

      const user = spamData[key];

      user.messages = user.messages.filter(
        item => now - item.time < 10000
      );

      user.messages.push({
        text: body.toLowerCase(),
        time: now
      });

      const repeated = user.messages.filter(
        item => item.text === body.toLowerCase()
      ).length;

      const flood = user.messages.length;

      if (repeated >= 3 || flood >= 6) {
        if (now - user.lastWarning < 30000) return;

        user.lastWarning = now;
        user.messages = [];

        return message.reply(
          `🛡️ 𝐏𝐇É𝐍𝐈𝐗 𝐀𝐍𝐓𝐈-𝐒𝐏𝐀𝐌\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `⚠️ Arrête les messages répétitifs !\n` +
          `👤 Membre : ${senderID}\n` +
          `🔥 Merci de respecter le groupe.\n` +
          `━━━━━━━━━━━━━━━━━━`
        );
      }
    };
  }
};
