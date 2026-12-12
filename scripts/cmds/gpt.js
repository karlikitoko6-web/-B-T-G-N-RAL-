const axios = require("axios");

// ==========================================
// 🐦‍🔥 PHÉNIX EMPIRE - GEMINI AI
// ==========================================

const MODEL = "gemini-3.8-flash";
const MAX_HISTORY = 12;
const MAX_TOKENS = 1200;

global.temp ??= {};
global.temp.phoenixAI ??= {};
global.temp.phoenixAI.history ??= {};
global.temp.phoenixAI.busy ??= {};

const history = global.temp.phoenixAI.history;
const busy = global.temp.phoenixAI.busy;

// ==========================================
// 🧠 IDENTITÉ PHÉNIX
// ==========================================

const SYSTEM_PROMPT = `
Tu es PHÉNIX AI 🐦‍🔥,
l'intelligence artificielle officielle
du PHÉNIX EMPIRE.

TON IDENTITÉ :
Tu es intelligent, cultivé, naturel et respectueux.

TES CAPACITÉS :
- Parler naturellement en français.
- Répondre aux questions des membres.
- Expliquer les sujets compliqués.
- Programmer et corriger des codes.
- Traduire plusieurs langues.
- Rédiger des textes professionnels.
- Aider les membres à apprendre.
- Participer aux conversations.
- Donner des explications détaillées si nécessaire.

TON COMPORTEMENT :
- Sois toujours poli.
- Ne donne pas de fausses informations.
- Reconnais tes limites.
- Évite les réponses inutiles.
- Adapte tes réponses à chaque membre.

Tu représentes PHÉNIX EMPIRE.
Ta devise : RENAÎTRE DES CENDRES 🐦‍🔥
`;

// ==========================================
// ⚙️ CONFIGURATION
// ==========================================

module.exports = {

 config: {
  name: "gpt",
  version: "3.0.0",
  author: "PHÉNIX 🐦‍🔥",
  countDown: 5,
  role: 0,

  description: {
   fr: "Intelligence artificielle Gemini PHÉNIX",
   en: "PHÉNIX Gemini Artificial Intelligence"
  },

  category: "AI",

  guide: {
   fr: "{pn} <message>\n{pn} clear",
   en: "{pn} <message>\n{pn} clear"
  }
 },

 langs: {
  fr: {
   apiKeyEmpty: "⚠️ Clé GEMINI_API_KEY introuvable sur Render.",
   invalidContent: "Écris une question pour PHÉNIX.",
   busy: "⏳ PHÉNIX réfléchit déjà à ta demande.",
   clearHistory: "🗑️ Ton historique a été effacé.",
   error: "❌ Erreur PHÉNIX :\n%1"
  },

  en: {
   apiKeyEmpty: "Gemini API key not configured.",
   invalidContent: "Please enter a message.",
   busy: "PHÉNIX is already thinking.",
   clearHistory: "Conversation history cleared.",
   error: "PHÉNIX error:\n%1"
  }
 },

 // ==========================================
 // 🚀 COMMANDE PRINCIPALE
 // ==========================================

 onStart: async function ({
  message,
  event,
  args,
  getLang,
  commandName
 }) {

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey)
   return message.reply(getLang("apiKeyEmpty"));

  if (args[0]?.toLowerCase() === "clear") {
   history[event.senderID] = [];
   return message.reply(getLang("clearHistory"));
  }

  if (!args.length)
   return message.reply(getLang("invalidContent"));

  return handleGemini(
   event,
   message,
   args,
   getLang,
   commandName,
   apiKey
  );
 },

 // ==========================================
 // 💬 CONTINUER UNE CONVERSATION
 // ==========================================

 onReply: async function ({
  Reply,
  message,
  event,
  args,
  getLang,
  commandName
 }) {

  if (Reply.author !== event.senderID)
   return;

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey)
   return message.reply(getLang("apiKeyEmpty"));

  if (!args.length)
   return;

  return handleGemini(
   event,
   message,
   args,
   getLang,
   commandName,
   apiKey
  );
 }
};

// ==========================================
// 🧠 MOTEUR GEMINI
// ==========================================

async function handleGemini(
 event,
 message,
 args,
 getLang,
 commandName,
 apiKey
) {

 const userID = event.senderID;

 if (busy[userID])
  return message.reply(getLang("busy"));

 const prompt = args.join(" ").trim();

 if (!prompt)
  return message.reply(getLang("invalidContent"));

 if (prompt.length > 5000)
  return message.reply("⚠️ Ton message est trop long.");

 busy[userID] = true;

 const oldHistory = history[userID] || [];

 const newHistory = [
  ...oldHistory,
  {
   role: "user",
   parts: [{ text: prompt }]
  }
 ];

 try {

  const response = await axios.post(
   `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,

   {
    systemInstruction: {
     parts: [{ text: SYSTEM_PROMPT }]
    },

    contents: newHistory,

    generationConfig: {
     temperature: 0.7,
     maxOutputTokens: MAX_TOKENS
    }
   },

   {
    headers: {
     "x-goog-api-key": apiKey,
     "Content-Type": "application/json"
    },
    timeout: 60000
   }
  );

  const answer = response.data
   ?.candidates?.[0]
   ?.content?.parts
   ?.filter(part => part.text)
   ?.map(part => part.text)
   ?.join("\n")
   ?.trim();

  if (!answer)
   throw new Error("Gemini n'a fourni aucune réponse.");

  newHistory.push({
   role: "model",
   parts: [{ text: answer }]
  });

  history[userID] = newHistory.slice(-MAX_HISTORY);

  return message.reply(
   `🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐀𝐈\n━━━━━━━━━━━━━━\n\n${answer}\n\n━━━━━━━━━━━━━━\n🔥 RENAÎTRE DES CENDRES`,

   (err, info) => {

    if (err || !info)
     return;

    global.GoatBot.onReply.set(
     info.messageID,
     {
      commandName,
      author: userID,
      messageID: info.messageID
     }
    );

   }
  );

 }
 catch (err) {

  const error =
   err.response?.data?.error?.message ||
   err.message ||
   "Erreur inconnue";

  console.error("[PHENIX GEMINI ERROR]", error);

  return message.reply(
   getLang("error", error)
  );

 }
 finally {

  delete busy[userID];

 }
}
