const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "slot",
    version: "2.0.0",
    author: "TERRE PROMISE",
    countDown: 5,
    role: 0,
    shortDescription: "Machine à sous PHÉNIX",
    category: "jeux",
    guide: "{pn} [mise] — Exemple : {pn} 1000"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const senderID = event.senderID;
    const threadID = event.threadID;

    const mise = Math.floor(Number(args[0]) || 1000);

    if (!Number.isFinite(mise) || mise < 100 || mise > 1000000) {
      return api.sendMessage(
        "❌ Mise invalide. Choisis une mise entre 100 et 1 000 000 pièces.\nExemple : !slot 1000",
        threadID,
        event.messageID
      );
    }

    let user;
    try {
      user = await usersData.get(senderID);
    } catch (e) {
      return api.sendMessage("❌ Impossible de lire ton solde pour le moment.", threadID, event.messageID);
    }

    const solde = Number(user.money || 0);
    if (solde < mise) {
      return api.sendMessage(
        `❌ Solde insuffisant !\n💰 Ton solde : ${solde.toLocaleString("fr-FR")} pièces\n🎰 Mise demandée : ${mise.toLocaleString("fr-FR")} pièces`,
        threadID,
        event.messageID
      );
    }

    const symboles = [
      { nom: "7️⃣", valeur: "7", poids: 8 },
      { nom: "👑", valeur: "COURONNE", poids: 12 },
      { nom: "🔔", valeur: "CLOCHE", poids: 18 },
      { nom: "🍒", valeur: "CERISE", poids: 22 },
      { nom: "🍉", valeur: "PASTEQUE", poids: 20 },
      { nom: "🍇", valeur: "RAISIN", poids: 20 }
    ];

    function tirerSymbole() {
      const total = symboles.reduce((s, x) => s + x.poids, 0);
      let n = Math.random() * total;
      for (const s of symboles) {
        n -= s.poids;
        if (n <= 0) return s;
      }
      return symboles[symboles.length - 1];
    }

    const rouleaux = [tirerSymbole(), tirerSymbole(), tirerSymbole()];
    let multiplicateur = 0;
    let messageGain = "Pas de combinaison gagnante. Retente ta chance !";

    if (rouleaux[0].valeur === rouleaux[1].valeur && rouleaux[1].valeur === rouleaux[2].valeur) {
      const gains = {
        "7": 20,
        "COURONNE": 12,
        "CLOCHE": 8,
        "CERISE": 6,
        "PASTEQUE": 5,
        "RAISIN": 4
      };
      multiplicateur = gains[rouleaux[0].valeur] || 4;
      messageGain = `JACKPOT ! Trois ${rouleaux[0].nom} identiques !`;
    } else if (
      rouleaux[0].valeur === rouleaux[1].valeur ||
      rouleaux[1].valeur === rouleaux[2].valeur ||
      rouleaux[0].valeur === rouleaux[2].valeur
    ) {
      multiplicateur = 2;
      messageGain = "Belle paire ! Tu remportes un petit gain.";
    }

    const gainBrut = mise * multiplicateur;
    const nouveauSolde = solde - mise + gainBrut;

    try {
      await usersData.set(senderID, {
        ...user,
        money: nouveauSolde,
        data: user.data || {}
      });
    } catch (e) {
      return api.sendMessage("❌ Le solde n'a pas pu être mis à jour. Réessaie.", threadID, event.messageID);
    }

    const canvas = createCanvas(1200, 900);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 1200, 900);
    bg.addColorStop(0, "#080020");
    bg.addColorStop(0.55, "#21004b");
    bg.addColorStop(1, "#05001a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 900);

    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7 + 0.15})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 1200, Math.random() * 900, Math.random() * 2.5 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 10;
    ctx.strokeStyle = "#ffbf24";
    ctx.shadowColor = "#ff7b00";
    ctx.shadowBlur = 24;
    ctx.strokeRect(28, 28, 1144, 844);
    ctx.shadowBlur = 0;

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcf3d";
    ctx.font = "bold 76px Arial";
    ctx.shadowColor = "#ff5b00";
    ctx.shadowBlur = 18;
    ctx.fillText("🐦‍🔥 PHÉNIX SLOT", 600, 125);
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Arial";
    ctx.fillText("TERRE PROMISE • TOURNE LES ROULEAUX ET TENTE TA CHANCE", 600, 175);

    ctx.fillStyle = "#17052e";
    ctx.strokeStyle = "#d84dff";
    ctx.lineWidth = 4;
    roundRect(ctx, 70, 210, 1060, 90, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "left";
    ctx.fillText("MEMBRE : " + (user.name || "Joueur"), 105, 265);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffe34d";
    ctx.fillText("SOLDE : " + nouveauSolde.toLocaleString("fr-FR") + " pièces", 1090, 265);

    const machineGrad = ctx.createLinearGradient(0, 330, 0, 710);
    machineGrad.addColorStop(0, "#ffcf35");
    machineGrad.addColorStop(0.18, "#a638ff");
    machineGrad.addColorStop(0.5, "#26004f");
    machineGrad.addColorStop(1, "#ff8c00");
    ctx.fillStyle = machineGrad;
    ctx.strokeStyle = "#ffe66d";
    ctx.lineWidth = 8;
    roundRect(ctx, 95, 330, 1010, 380, 35);
    ctx.fill();
    ctx.stroke();

    const xPositions = [155, 435, 715];
    for (let i = 0; i < 3; i++) {
      const g = ctx.createLinearGradient(0, 390, 0, 650);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#c9c9e8");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#ffcf35";
      ctx.lineWidth = 7;
      roundRect(ctx, xPositions[i], 390, 260, 250, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font = "bold 112px Arial";
      ctx.fillStyle = "#17102b";
      ctx.fillText(rouleaux[i].nom, xPositions[i] + 130, 550);
    }

    ctx.fillStyle = "#090014";
    ctx.strokeStyle = multiplicateur > 0 ? "#58ff45" : "#d84dff";
    ctx.lineWidth = 5;
    roundRect(ctx, 90, 745, 1020, 95, 22);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = multiplicateur > 0 ? "#8dff39" : "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.fillText(messageGain, 600, 785);
    ctx.fillStyle = "#ffe34d";
    ctx.font = "bold 29px Arial";

    const resultat = multiplicateur > 0
      ? `Mise : ${mise.toLocaleString("fr-FR")}  •  Gain : ${gainBrut.toLocaleString("fr-FR")} pièces  •  x${multiplicateur}`
      : `Mise : ${mise.toLocaleString("fr-FR")}  •  Gain : 0 pièce`;

    ctx.fillText(resultat, 600, 822);

    const imageDir = path.join(__dirname, "cache");
    await fs.ensureDir(imageDir);
    const imagePath = path.join(imageDir, `slot_${senderID}_${Date.now()}.png`);
    await fs.writeFile(imagePath, canvas.toBuffer("image/png"));

    const texte = multiplicateur > 0
      ? `🎉 Bravo ! Tu gagnes ${gainBrut.toLocaleString("fr-FR")} pièces.\n💰 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces.`
      : `😅 Pas de gain cette fois.\n💰 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces.`;

    return api.sendMessage(
      {
        body: `🎰 PHÉNIX SLOT — TERRE PROMISE\n${texte}\n\n➡️ Rejoue avec : !slot 1000`,
        attachment: fs.createReadStream(imagePath)
      },
      threadID,
      () => fs.remove(imagePath),
      event.messageID
    );
  }
};

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
