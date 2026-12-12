const axios = require("axios");

const MODEL = "gemini-3.8-flash";
const COOLDOWN = 20000;

global.temp ??= {};
global.temp.phoenixAuto ??= {};
global.temp.phoenixAuto.lastReply ??= {};

module.exports = {
  config: {
    name: "phenixchat",
    version: "1.0.0",
    author: "PHÉNIX 🐦‍🔥",
    role: 0,
    category: "AI",
    description: "Conversation automatique PHÉNIX"
  },

  onStart: async function () {},

  onChat: async function ({ event, message, body }) {
    return async function () {
      try {
        if (!event || !event.senderID || !event.threadID)
          return;

        const text = String(body || event.body || "").trim();

        if (!text || text.length < 3 || text.length > 1500)
          return;

        // PHÉNIX répond lorsqu'on l'interpelle.
        if (!/\bph[eé]nix\b|🐦‍🔥/i.test(text))
          return;

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey)
          return;

        const now = Date.now();
        const threadID = event.threadID;

        const last = global.temp.phoenixAuto.lastReply[threadID] || 0;

        if (now - last < COOLDOWN)
          return;

        global.temp.phoenixAuto.lastReply[threadID] = now;

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
          {
            systemInstruction: {
              parts: [{
                text: "Tu es PHÉNIX AI 🐦‍🔥, assistant officiel du PHÉNIX EMPIRE. Tu parles français naturellement, tu es poli, intelligent et concis. Tu participes aux discussions sans spammer."
              }]
            },
            contents: [{
              role: "user",
              parts: [{ text }]
            }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 700
            }
          },
          {
            headers: {
              "x-goog-api-key": apiKey,
              "Content-Type": "application/json"
            },
            timeout: 45000
          }
        );

        const answer = response.data?.candidates?.[0]
          ?.content?.parts
          ?.map(p => p.text || "")
          .join("\n")
          .trim();

        if (!answer)
          return;

        return message.reply(
          `🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗\n\n${answer}\n\n🔥 RENAÎTRE DES CENDRES`
        );

      } catch (error) {
        console.error("[PHENIX AUTO CHAT]", error.message);
      }
    };
  }
};
