// slot.js - TERRE PROMISE - VERSION CORRIGÉE
// Fix : lit la mise dans le message, pas dans args

module.exports = {
  config: {
    name: "slot",
    version: "1.1",
    author: "TERRE PROMISE",
    countDown: 5,
    role: 0,
    shortDescription: "Machine à sous",
    longDescription: "Jouer au slot. Ex: !slot 300",
    category: "casino",
    guide: "{pn} <mise>  Ex: {pn} 300"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const senderID = event.senderID;
    let userData = await usersData.get(senderID);
    let money = userData.money || 0;

    // --- CORRECTION ICI ---
    // On prend tout le texte après !slot
    // !slot 300 -> "300", !slot 300k -> "300k", !slot -> ""
    let texte = event.body || "";
    let miseText = texte.replace(/!slot/i, "").trim().toLowerCase();
    // Si args existe, on l'utilise aussi en secours
    if (!miseText && args && args[0]) miseText = String(args[0]).toLowerCase();

    // Si tu tapes juste !slot sans chiffre, on met 100 par défaut
    if (!miseText) miseText = "100";

    miseText = miseText.replace(/uc/g, "").replace(/\$/g, "").replace(/,/g, "").replace(/ /g, "");

    let mise = 0;
    if (miseText.endsWith("k")) {
      mise = parseInt(miseText.replace("k", "")) * 1000;
    } else if (miseText.endsWith("m")) {
      mise = parseInt(miseText.replace("m", "")) * 1000000;
    } else {
      mise = parseInt(miseText);
    }

    if (isNaN(mise) || mise < 50) {
      return api.sendMessage(`❌ Je n'ai pas compris ta mise.\nTu as tapé : "${miseText}"\n\nEssaie comme ça :\n!slot 100\n!slot 300\n!slot 300k`, event.threadID, event.messageID);
    }

    if (money < mise) {
      return api.sendMessage(`❌ Tu n'as pas assez !\n💰 Solde : ${money}$\nMise : ${mise}$\nTape !daily pour bonus`, event.threadID, event.messageID);
    }

    const symboles = ["🍒", "🍋", "🍇", "💎", "⭐", "🔔", "🍊"];
    function tirer() { return symboles[Math.floor(Math.random() * symboles.length)]; }

    let g1 = tirer(), g2 = tirer(), g3 = tirer();
    let g4 = tirer(), g5 = tirer(), g6 = tirer();
    let g7 = tirer(), g8 = tirer(), g9 = tirer();

    let gain = 0;
    let resultat = "";
    if (g4 === g5 && g5 === g6) {
      if (g4 === "💎") gain = mise * 10;
      else if (g4 === "⭐") gain = mise * 7;
      else if (g4 === "🔔") gain = mise * 5;
      else gain = Math.floor(mise * 2.4);
      money += gain;
      resultat = "🎉 GAGNÉ !";
    } else {
      money -= mise;
      gain = -mise;
      resultat = "😢 PERDU";
    }

    await usersData.set(senderID, { money });

    let msg = `🎰 TERRE PROMISE SLOT 🎰\n━━━━━━━━━━━━━━\n| ${g1} | ${g2} | ${g3} |\n| ${g4} | ${g5} | ${g6} |  <--\n| ${g7} | ${g8} | ${g9} |\n━━━━━━━━━━━━━━\n${resultat}\nMise : ${mise}$\nGain : ${gain > 0 ? "+" + gain : gain}$\n💰 Solde : ${money}$`;

    return api.sendMessage(msg, event.threadID, event.messageID);
  }
};
