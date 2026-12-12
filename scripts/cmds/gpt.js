const axios = require("axios");

// ======================================
// 🐦‍🔥 PHÉNIX AI SYSTEM
// ======================================

const MODEL = "gpt-6.1-terra";
const MAX_HISTORY = 12;
const MAX_TOKENS = 1000;

global.temp ??= {};
global.temp.openAIUsing ??= {};
global.temp.openAIHistory ??= {};

const openAIUsing = global.temp.openAIUsing;
const openAIHistory = global.temp.openAIHistory;

const SYSTEM_PROMPT = `
Tu es PHÉNIX AI 🐦‍🔥, l'assistant intelligent
du bot PHÉNIX EMPIRE.

Tes qualités :
- Tu parles naturellement en français.
- Tu es intelligent, poli et respectueux.
- Tu comprends les questions des membres.
- Tu expliques clairement les sujets compliqués.
- Tu peux aider à programmer et corriger du code.
- Tu peux traduire et rédiger des textes.
- Tu peux discuter de nombreux sujets.
- Tu ne prétends jamais savoir ce que tu ignores.

Réponds avec précision et sans inutilement
allonger tes réponses.

Ton identité est PHÉNIX 🐦‍🔥.
`;

// ======================================
// 🔥 CONFIGURATION
// ======================================

module.exports = {

 config: {
  name: "gpt",
  version: "2.0.0",
  author: "PHÉNIX 🐦‍🔥",
  countDown: 5,
  role: 0,

  description: {
   fr: "Intelligence artificielle PHÉNIX",
   en: "PHÉNIX Artificial Intelligence"
  },

  category: "AI",

  guide: {
   fr: "{pn} <message>\n{pn} clear",
   en: "{pn} <message>\n{pn} clear"
  }
 },

 langs: {
  fr: {
   apiKeyEmpty: "⚠️ Clé API OpenAI non configurée.",
   invalidContent: "Écris une question pour PHÉNIX.",
   busy: "⏳ PHÉNIX réfléchit déjà à ta demande.",
   clearHistory: "🗑️ Ton historique a été effacé.",
   error: "❌ PHÉNIX rencontre un problème :\n%1"
  },

  en: {
   apiKeyEmpty: "OpenAI API key is not configured.",
   invalidContent: "Please enter a message.",
   busy: "PHÉNIX is already processing your request.",
   clearHistory: "Your conversation history was cleared.",
   error: "An error occurred:\n%1"
  }
 },

 // ======================================
 // 🚀 COMMAND START
 // ======================================

 onStart: async function ({
  message,
  event,
  args,
  getLang,
  commandName
 }) {

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey)
   return message.reply(getLang("apiKeyEmpty"));

  if (args[0]?.toLowerCase() === "clear") {
   openAIHistory[event.senderID] = [];
   return message.reply(getLang("clearHistory"));
  }

  if (!args.length)
   return message.reply(getLang("invalidContent"));

  return handleGpt(
   event,
   message,
   args,
   getLang,
   commandName,
   apiKey
  );
 },

 // ======================================
 // 💬 CONTINUED CONVERSATION
 // ======================================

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

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey)
   return message.reply(getLang("apiKeyEmpty"));

  if (!args.length)
   return;

  return handleGpt(
   event,
   message,
   args,
   getLang,
   commandName,
   apiKey
  );
 }
};

// ======================================
// 🧠 AI ENGINE
// ======================================

async function handleGpt(
 event,
 message,
 args,
 getLang,
 commandName,
 apiKey
) {

 const userID = event.senderID;

 if (openAIUsing[userID])
  return message.reply(getLang("busy"));

 const prompt = args.join(" ").trim();

 if (!prompt)
  return message.reply(getLang("invalidContent"));

 if (prompt.length > 5000)
  return message.reply("⚠️ Ton message est trop long.");

 openAIUsing[userID] = true;

 const history = openAIHistory[userID] || [];

 const userMessage = {
  role: "user",
  content: prompt
 };

 history.push(userMessage);

 try {

  const response = await axios.post(
   "https://api.openai.com/v1/chat/completions",

   {
    model: MODEL,

    messages: [
     {
      role: "system",
      content: SYSTEM_PROMPT
     },
     ...history
    ],

    max_completion_tokens: MAX_TOKENS
   },

   {
    headers: {
     Authorization: `Bearer ${apiKey}`,
     "Content-Type": "application/json"
    },

    timeout: 60000
   }
  );

  const answer =
   response.data?.choices?.[0]?.message?.content;

  if (!answer)
   throw new Error("Réponse vide du serveur IA.");

  history.push({
   role: "assistant",
   content: answer
  });

  while (history.length > MAX_HISTORY) {
   history.shift();
  }

  openAIHistory[userID] = history;

  return message.reply(
   `🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐀𝐈\n\n${answer}`,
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

  history.pop();

  const error =
   err.response?.data?.error?.message ||
   err.message ||
   "Erreur inconnue";

  return message.reply(
   getLang("error", error)
  );

 }
 finally {

  delete openAIUsing[userID];

 }
}
