const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bank",
    version: "1.0.0",
    author: "PHÉNIX 🐦‍🔥",
    countDown: 3,
    role: 0,
    shortDescription: "Banque PHÉNIX",
    category: "ECONOMIE",
    guide: "{pn} | depot 100 | retrait 100 | transfert @tag 100 | historique"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const id = event.senderID;
    const mentionIDs = Object.keys(event.mentions || {});
    const user = await usersData.get(id);

    user.data = user.data || {};
    user.data.bankBalance = Number(user.data.bankBalance || 0);
    user.data.bankHistory = user.data.bankHistory || [];

    let wallet = Number(user.money || 0);
    let bank = user.data.bankBalance;
    let action = (args[0] || "").toLowerCase();
    let message = "Bienvenue dans votre espace bancaire.";
    let title = "BANQUE PHÉNIX";
    let amount = 0;

    const saveUser = async (uid, data) => {
      await usersData.set(uid, data);
    };

    const addHistory = (text) => {
      user.data.bankHistory.unshift({
        text,
        date: new Date().toLocaleString("fr-FR")
      });
      user.data.bankHistory = user.data.bankHistory.slice(0, 8);
    };

    if (action === "depot" || action === "dépôt") {
      amount = Number(args[1]);

      if (!Number.isFinite(amount) || amount <= 0)
        return api.sendMessage("❌ Indique un montant valide.\nExemple : !bank depot 100", event.threadID);

      if (wallet < amount)
        return api.sendMessage("❌ Ton portefeuille ne contient pas assez d'argent.", event.threadID);

      wallet -= amount;
      bank += amount;
      user.money = wallet;
      user.data.bankBalance = bank;
      addHistory(`Dépôt : +${amount} pièces`);
      message = `✅ Dépôt de ${amount} pièces effectué !`;
      title = "DÉPÔT RÉUSSI";
    }

    else if (action === "retrait") {
      amount = Number(args[1]);

      if (!Number.isFinite(amount) || amount <= 0)
        return api.sendMessage("❌ Indique un montant valide.\nExemple : !bank retrait 100", event.threadID);

      if (bank < amount)
        return api.sendMessage("❌ Ton compte bancaire ne contient pas assez d'argent.", event.threadID);

      bank -= amount;
      wallet += amount;
      user.money = wallet;
      user.data.bankBalance = bank;
      addHistory(`Retrait : -${amount} pièces`);
      message = `✅ Retrait de ${amount} pièces effectué !`;
      title = "RETRAIT RÉUSSI";
    }

    else if (action === "transfert" || action === "transfer") {
      if (!mentionIDs.length)
        return api.sendMessage("❌ Identifie un membre.\nExemple : !bank transfert @membre 100", event.threadID);

      const targetID = mentionIDs[0];
      amount = Number(args[args.length - 1]);

      if (!Number.isFinite(amount) || amount <= 0)
        return api.sendMessage("❌ Indique un montant valide.", event.threadID);

      if (targetID === id)
        return api.sendMessage("❌ Tu ne peux pas te transférer de l'argent à toi-même.", event.threadID);

      if (wallet < amount)
        return api.sendMessage("❌ Ton portefeuille ne contient pas assez d'argent.", event.threadID);

      const target = await usersData.get(targetID);
      target.data = target.data || {};
      target.money = Number(target.money || 0) + amount;

      wallet -= amount;
      user.money = wallet;
      addHistory(`Transfert envoyé : -${amount} pièces`);

      target.data.bankHistory = target.data.bankHistory || [];
      target.data.bankHistory.unshift({
        text: `Transfert reçu : +${amount} pièces`,
        date: new Date().toLocaleString("fr-FR")
      });

      await saveUser(targetID, target);
      message = `✅ Transfert de ${amount} pièces effectué !`;
      title = "TRANSFERT RÉUSSI";
    }

    else if (action === "historique") {
      title = "HISTORIQUE BANCAIRE";
      message = user.data.bankHistory.length
        ? user.data.bankHistory.map((h, i) => `${i + 1}. ${h.text} (${h.date})`).join("\n")
        : "Aucune transaction pour le moment.";
    }

    else if (action && action !== "info") {
      return api.sendMessage(
        "❌ Commande inconnue.\n\nUtilise :\n!bank\n!bank depot 100\n!bank retrait 100\n!bank transfert @tag 100\n!bank historique",
        event.threadID
      );
    }

    await saveUser(id, user);

    const canvas = createCanvas(900, 560);
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(0, 0, 900, 560);
    gradient.addColorStop(0, "#10051f");
    gradient.addColorStop(0.5, "#32104d");
    gradient.addColorStop(1, "#090d20");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 560);

    ctx.strokeStyle = "#e9b949";
    ctx.lineWidth = 5;
    ctx.strokeRect(18, 18, 864, 524);

    ctx.fillStyle = "#f8d477";
    ctx.font = "bold 43px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🐦‍🔥 PHÉNIX BANK", 450, 82);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 27px Arial";
    ctx.fillText(title, 450, 145);

    ctx.fillStyle = "#211333";
    ctx.fillRect(65, 185, 770, 135);
    ctx.strokeStyle = "#e9b949";
    ctx.lineWidth = 2;
    ctx.strokeRect(65, 185, 770, 135);

    ctx.fillStyle = "#f8d477";
    ctx.font = "bold 23px Arial";
    ctx.fillText("PORTEFEUILLE", 255, 230);
    ctx.fillText("COMPTE BANCAIRE", 645, 230);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 35px Arial";
    ctx.fillText(`${wallet.toLocaleString("fr-FR")} pièces`, 255, 280);
    ctx.fillText(`${bank.toLocaleString("fr-FR")} pièces`, 645, 280);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Arial";
    ctx.fillText("RÉSULTAT DE L'OPÉRATION", 450, 375);

    ctx.font = "20px Arial";
    const lines = message.split("\n").slice(0, 4);
    lines.forEach((line, i) => ctx.fillText(line.slice(0, 75), 450, 415 + i * 30));

    ctx.fillStyle = "#f8d477";
    ctx.font = "bold 19px Arial";
    ctx.fillText("PHÉNIX BANK • LA BANQUE DU GROUPE", 450, 510);

    const imagePath = path.join(__dirname, "cache_bank.png");
    await fs.ensureDir(path.dirname(imagePath));
    await fs.writeFile(imagePath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      attachment: fs.createReadStream(imagePath)
    }, event.threadID, () => {
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    });
  }
};
