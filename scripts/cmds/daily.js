const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

const HEURE = 24 * 60 * 60 * 1000;

module.exports = {
  config: {
    name: "daily",
    aliases: ["bonus", "quotidien"],
    version: "2.0.0",
    author: "TERRE PROMISE 🐦‍🔥",
    countDown: 5,
    role: 0,
    shortDescription: "Cadeau quotidien PHÉNIX",
    category: "économie",
    guide: "{pn}"
  },

  onStart: async function ({ api, event, usersData }) {
    const id = event.senderID;
    const threadID = event.threadID;

    let user;
    try {
      user = await usersData.get(id);
    } catch (err) {
      return api.sendMessage("❌ Impossible de consulter ton compte.", threadID, event.messageID);
    }

    user.data = user.data || {};
    const ancien = user.data.phenixDaily || {};
    const maintenant = Date.now();
    const dernier = Number(ancien.lastClaim || 0);
    const ecoule = maintenant - dernier;

    if (dernier && ecoule < HEURE) {
      const restant = HEURE - ecoule;
      const heures = Math.floor(restant / 3600000);
      const minutes = Math.floor((restant % 3600000) / 60000);

      return api.sendMessage(
        `🎁 Tu as déjà récupéré ton cadeau aujourd'hui !\n⏳ Reviens dans ${heures} h ${minutes} min.\n🔥 Série : ${ancien.streak || 1} jour(s).`,
        threadID,
        event.messageID
      );
    }

    const streak = !dernier ? 1 :
      ecoule <= 2 * HEURE ? Number(ancien.streak || 0) + 1 : 1;

    const base = 500 + Math.min(streak - 1, 10) * 100;
    const bonusAleatoire = Math.floor(Math.random() * 301);
    const bonusHebdo = streak % 7 === 0 ? 2500 : 0;
    const recompense = base + bonusAleatoire + bonusHebdo;
    const nouveauSolde = Number(user.money || 0) + recompense;

    user.data.phenixDaily = {
      lastClaim: maintenant,
      streak,
      totalClaims: Number(ancien.totalClaims || 0) + 1,
      totalEarned: Number(ancien.totalEarned || 0) + recompense
    };

    try {
      await usersData.set(id, {
        ...user,
        money: nouveauSolde,
        data: user.data
      });
    } catch (err) {
      return api.sendMessage("❌ Impossible d'enregistrer ton cadeau.", threadID, event.messageID);
    }

    const prochaineBase = 500 + Math.min(streak, 10) * 100;
    const prochaineEtape = streak % 7 === 0
      ? "🏆 Série hebdomadaire validée !"
      : `Encore ${7 - (streak % 7)} jour(s) avant le coffre des 7 jours.`;

    try {
      const canvas = createCanvas(1200, 900);
      const ctx = canvas.getContext("2d");

      const fond = ctx.createLinearGradient(0, 0, 1200, 900);
      fond.addColorStop(0, "#09001f");
      fond.addColorStop(0.5, "#30005a");
      fond.addColorStop(1, "#080018");
      ctx.fillStyle = fond;
      ctx.fillRect(0, 0, 1200, 900);

      for (let i = 0; i < 130; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.65})`;
        ctx.beginPath();
        ctx.arc(Math.random() * 1200, Math.random() * 900, Math.random() * 2.4 + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineWidth = 10;
      ctx.strokeStyle = "#ffca38";
      ctx.shadowColor = "#ff7b00";
      ctx.shadowBlur = 22;
      arrondi(ctx, 28, 28, 1144, 844, 35);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd84a";
      ctx.font = "bold 72px Arial";
      ctx.fillText("PHÉNIX DAILY", 600, 120);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 27px Arial";
      ctx.fillText("TERRE PROMISE • TON CADEAU QUOTIDIEN", 600, 170);

      ctx.fillStyle = "#17052f";
      ctx.strokeStyle = "#d34cff";
      ctx.lineWidth = 6;
      arrondi(ctx, 100, 220, 1000, 390, 35);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = "#ffb300";
      ctx.shadowBlur = 35;
      ctx.fillStyle = "#ffbd25";
      arrondi(ctx, 420, 275, 360, 190, 28);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#8b3500";
      arrondi(ctx, 440, 300, 320, 145, 18);
      ctx.fill();

      ctx.fillStyle = "#ffe45c";
      ctx.fillRect(575, 300, 50, 145);

      ctx.fillStyle = "#fff1a1";
      arrondi(ctx, 560, 350, 80, 55, 12);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 34px Arial";
      ctx.fillText("CADEAU RÉCUPÉRÉ !", 600, 515);

      ctx.fillStyle = "#8dff48";
      ctx.font = "bold 62px Arial";
      ctx.fillText(`+${recompense.toLocaleString("fr-FR")} pièces`, 600, 580);

      ctx.fillStyle = "#100020";
      ctx.strokeStyle = "#ffcf3d";
      ctx.lineWidth = 4;
      arrondi(ctx, 100, 650, 1000, 145, 25);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 27px Arial";
      ctx.fillText(`SÉRIE : ${streak} JOUR(S)`, 330, 705);
      ctx.fillText(`SOLDE : ${nouveauSolde.toLocaleString("fr-FR")} pièces`, 790, 705);

      ctx.fillStyle = "#ffe15a";
      ctx.font = "bold 23px Arial";
      ctx.fillText(
        bonusHebdo ? "BONUS DES 7 JOURS : +2 500 pièces !" : prochaineEtape,
        600, 755
      );

      ctx.fillStyle = "#d9c9ff";
      ctx.font = "21px Arial";
      ctx.fillText(`Prochain cadeau de base : ${prochaineBase.toLocaleString("fr-FR")} pièces`, 600, 825);

      const dossier = path.join(__dirname, "cache");
      await fs.ensureDir(dossier);

      const fichier = path.join(dossier, `daily_${id}_${maintenant}.png`);
      await fs.writeFile(fichier, canvas.toBuffer("image/png"));

      return api.sendMessage(
        {
          body:
            `🎁 PHÉNIX DAILY — TERRE PROMISE\n` +
            `🔥 Série : ${streak} jour(s)\n` +
            `💰 Cadeau reçu : +${recompense.toLocaleString("fr-FR")} pièces\n` +
            (bonusHebdo ? "🏆 Bonus des 7 jours inclus !\n" : "") +
            `💳 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces\n` +
            `⏳ Prochain cadeau dans 24 heures.`,
          attachment: fs.createReadStream(fichier)
        },
        threadID,
        () => fs.remove(fichier),
        event.messageID
      );

    } catch (err) {
      console.error("PHENIX DAILY IMAGE ERROR:", err);

      return api.sendMessage(
        `🎁 Cadeau récupéré : +${recompense.toLocaleString("fr-FR")} pièces !\n` +
        `🔥 Série : ${streak} jour(s)\n` +
        `💰 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces.`,
        threadID,
        event.messageID
      );
    }
  }
};

function arrondi(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
                             }
