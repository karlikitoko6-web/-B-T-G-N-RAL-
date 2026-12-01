// slot.js - TERRE PROMISE - Version qui fonctionne avec !slot
// Pièces virtuelles seulement

module.exports = {
  config: {
    name: "slot",
    version: "1.0",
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

    // Récupérer solde
    let userData = await usersData.get(senderID);
    let money = userData.money || 0;

    // Lire la mise : !slot 300, !slot 300k
    let miseText = (args[0] || "100").toLowerCase().replace("uc", "").replace("$", "");
    let mise = 100;
    if (miseText.endsWith("k")) mise = parseInt(miseText) * 1000;
    else if (miseText.endsWith("m")) mise = parseInt(miseText) * 1000000;
    else mise = parseInt(miseText);

    if (isNaN(mise) || mise < 50) {
      return api.sendMessage("❌ Mise minimum 50.\nEx : !slot 300", event.threadID, event.messageID);
    }
    if (money < mise) {
      return api.sendMessage(`❌ Tu n'as pas assez !\n💰 Solde : ${money}$\nMise : ${mise}$\nTape !daily pour avoir un bonus`, event.threadID, event.messageID);
    }

    const symboles = ["🍒", "🍋", "🍇", "💎", "⭐", "🔔", "🍊"];
    function tirer() {
      return symboles[Math.floor(Math.random() * symboles.length)];
    }

    let g1 = tirer(), g2 = tirer(), g3 = tirer();
    let g4 = tirer(), g5 = tirer(), g6 = tirer();
    let g7 = tirer(), g8 = tirer(), g9 = tirer();

    let gain = 0;
    let resultat = "";

    if (g4 === g5 && g5 === g6) {
      if (g4 === "💎") gain = mise * 10;
      else if (g4 === "⭐") gain = mise * 7;
      else if (g4 === "🔔") gain = mise * 5;
      else gain = Math.floor(mise * 2.4); // comme ta photo : 300 -> 720
      money += gain;
      resultat = "🎉 GAGNÉ !";
    } else {
      money -= mise;
      gain = -mise;
      resultat = "😢 PERDU";
    }

    await usersData.set(senderID, { money });

    let msg = `🎰 TERRE PROMISE SLOT 🎰\n` +
      `━━━━━━━━━━━━━━\n` +
      `| ${g1} | ${g2} | ${g3} |\n` +
      `| ${g4} | ${g5} | ${g6} |  <--\n` +
      `| ${g7} | ${g8} | ${g9} |\n` +
      `━━━━━━━━━━━━━━\n` +
      `${resultat}\n` +
      `Mise : ${mise}$\n` +
      `Gain : ${gain > 0 ? "+" + gain : gain}$\n` +
      `💰 Solde : ${money}$`;

    return api.sendMessage(msg, event.threadID, event.messageID);
  }
};
