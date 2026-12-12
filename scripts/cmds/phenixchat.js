const axios = require("axios");

const MODEL = "gemini-3.8-flash";
const COOLDOWN = 20000;
const MAX_HISTORY = 12;

global.temp ??= {};
global.temp.phoenixAuto ??= {};
global.temp.phoenixAuto.history ??= {};
global.temp.phoenixAuto.lastReply ??= {};
global.temp.phoenixAuto.busy ??= {};

const SYSTEM_PROMPT = `
Tu es PHÉNIX AI 🐦‍🔥,
l'intelligence artificielle officielle du PHÉNIX EMPIRE.

Tu parles naturellement en français.
Tu es intelligent, cultivé, poli et respectueux.
Tu comprends le contexte des conversations précédentes.
Tu réponds clairement et sans inventer des informations.
Tu ne révèles jamais les informations confidentielles.
Tu évites les réponses inutiles et le spam.

Ta devise : RENAÎTRE DES CENDRES 🐦‍🔥
`;

module.exports = {
  config: {
    name: "phenixchat",
    version: "2.0.0",
    author: "PHÉNIX 🐦‍🔥",
    role: 0,
    category: "AI",
    description: "Conversation intelligente avec mémoire"
  },

  onStart: async function () {},

  onChat: async function ({ event, message, body }) {
    return async function () {
      const threadID = event.threadID;
      const userID = event.senderID;
      const text = String(body || event.body || "").trim();

      if (!threadID || !userID || !text) return;
      if (text.length < 3 || text.length > 1500) return;

      // PHÉNIX répond lorsqu'on l'interpelle.
      if (!/\bph[eé]nix\b|🐦‍🔥/i.test(text)) return;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return;

      const now = Date.now();

      if (global.temp.phoenixAuto.busy[threadID]) return;

      const last = global.temp.phoenixAuto.lastReply[threadID] || 0;
      if (now - last < COOLDOWN) return;

      global.temp.phoenixAuto.busy[threadID] = true;

      const history = global.temp.phoenixAuto.history;
      const conversation = history[threadID] || [];

      try {
        const contents = [
          ...conversation,
          {
            role: "user",
            parts: [{
              text: `Message d'un membre du groupe : ${text}`
            }]
          }
        ];

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
          {
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }]
            },
            contents,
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
          ?.filter(part => part.text)
          ?.map(part => part.text)
          ?.join("\n")
          ?.trim();

        if (!answer) return;

        history[threadID] = [
          ...contents,
          {
            role: "model",
            parts: [{ text: answer }]
          }
        ].slice(-MAX_HISTORY);

        global.temp.phoenixAuto.lastReply[threadID] = Date.now();

        return message.reply(
          `🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐀𝐈\n━━━━━━━━━━━━━━\n\n${answer}\n\n━━━━━━━━━━━━━━\n🔥 RENAÎTRE DES CENDRES`
        );

      } catch (error) {
        console.error(
          "[PHENIX MEMORY ERROR]",
          error.response?.data || error.message
        );
      } finally {
        delete global.temp.phoenixAuto.busy[threadID];
      }
    };
  }
};
