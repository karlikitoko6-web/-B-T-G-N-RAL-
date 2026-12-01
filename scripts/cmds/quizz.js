const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "quizz",
    aliases: ["quiz", "quizterrepromise"],
    version: "1.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Quizz TERRE PROMISE",
    guide: "{pn}"
  },
  onStart: async function ({ api, event }) {
    const jsonPath = path.join(__dirname, "quiz_terre_promise.json");
    if (!await fs.pathExists(jsonPath))
      return api.sendMessage("❌ Fichier quiz_terre_promise.json introuvable", event.threadID);

    const data = await fs.readJson(jsonPath);
    const list = Array.isArray(data) ? data : data.questions || data.quiz || [];
    if (!list.length)
      return api.sendMessage("❌ Aucune question dans le fichier JSON", event.threadID);

    const q = list[Math.floor(Math.random() * list.length)];
    const question = q.question || q.q || "Question ?";
    const options = q.options || q.choices || q.propositions || [];
    const answer = q.answer || q.correct || q.reponse || "";

    let msg = `🔮✨ QUIZZ TERRE PROMISE ✨🔮\n\n❓ ${question}\n\n`;
    if (options.length) {
      const letters = ["A", "B", "C", "D"];
      options.forEach((opt, i) => msg += `${letters[i] || i+1}. ${opt}\n`);
      msg += `\n💬 Réponds avec la lettre.`;
    }
    msg += `\n\n👑 Maître : Karli Kitoko`;

    // On garde la réponse en mémoire pour ce thread
    global.quizzAnswer = global.quizzAnswer || {};
    global.quizzAnswer[event.threadID] = { answer: String(answer), options };

    return api.sendMessage(msg, event.threadID);
  },
  onChat: async function ({ api, event }) {
    if (!global.quizzAnswer || !global.quizzAnswer[event.threadID]) return;
    if (event.senderID == api.getCurrentUserID()) return;
    const body = (event.body || "").trim().toUpperCase();
    if (!["A", "B", "C", "D", "1", "2", "3", "4"].includes(body)) return;

    const saved = global.quizzAnswer[event.threadID];
    const letters = ["A", "B", "C", "D"];
    let correctLetter = "";
    if (saved.options.length) {
      const idx = saved.options.findIndex(o => String(o).toLowerCase() === String(saved.answer).toLowerCase());
      if (idx >= 0) correctLetter = letters[idx];
      else if (letters.includes(String(saved.answer).toUpperCase())) correctLetter = String(saved.answer).toUpperCase();
    } else {
      correctLetter = String(saved.answer).toUpperCase();
    }

    if (body === correctLetter || body === String(letters.indexOf(correctLetter) + 1)) {
      delete global.quizzAnswer[event.threadID];
      return api.sendMessage("✅ BONNE RÉPONSE ! +100$ 🎉\n🔮 TERRE PROMISE", event.threadID);
    } else {
      delete global.quizzAnswer[event.threadID];
      return api.sendMessage(`❌ Mauvaise réponse ! La bonne était : ${correctLetter} - ${saved.answer}`, event.threadID);
    }
  }
};
