x apix        x    ctx.font = "bold 29px Ariconst { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

const SYMBOLES = [
  { id: "7", label: "7", poids: 8, couleur: "#e51c23", gain: 20 },
  { id: "couronne", label: "👑", poids: 12, couleur: "#d99a00", gain: 12 },
  { id: "cloche", label: "🔔", poids: 18, couleur: "#c98200", gain: 8 },
  { id: "cerise", label: "🍒", poids: 22, couleur: "#d51c4b", gain: 6 },
  { id: "pasteque", label: "🍉", poids: 20, couleur: "#159b49", gain: 5 },
  { id: "raisin", label: "🍇", poids: 20, couleur: "#7434c7", gain: 4 }
];

module.exports = {
  config: {
    name: "slot",
    version: "3.0.0",
    author: "TERRE PROMISE 🐦‍🔥",
    countDown: 5,
    role: 0,
    shortDescription: "Machine à sous PHÉNIX avec image",
    category: "jeux",
    guide: "{pn} [mise] — Exemple : {pn} 1000"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const id = event.senderID;
    const threadID = event.threadID;
    const mise = Math.floor(Number(args[0]) || 1000);

    if (!Number.isFinite(mise) || mise < 100 || mise > 1000000) {
      return api.sendMessage(
        "❌ Mise invalide ! Choisis entre 100 et 1 000 000 pièces.\nExemple : !slot 1000",
        threadID, event.messageID
      );
    }

    let user;
    try {
      user = await usersData.get(id);
    } catch (err) {
      return api.sendMessage("❌ Je n'arrive pas à lire ton solde.", threadID, event.messageID);
    }

    const solde = Number(user.money || 0);
    if (solde < mise) {
      return api.sendMessage(
        `❌ Pas assez de pièces !\n💰 Ton solde : ${solde.toLocaleString("fr-FR")}\n🎰 Mise demandée : ${mise.toLocaleString("fr-FR")}`,
        threadID, event.messageID
      );
    }

    const tirer = () => {
      const total = SYMBOLES.reduce((n, s) => n + s.poids, 0);
      let n = Math.random() * total;
      for (const s of SYMBOLES) {
        n -= s.poids;
        if (n <= 0) return s;
      }
      return SYMBOLES[0];
    };

    const rouleaux = [tirer(), tirer(), tirer()];
    let multiplicateur = 0;
    let annonce = "Pas de combinaison gagnante ! Retente ta chance.";

    if (rouleaux[0].id === rouleaux[1].id && rouleaux[1].id === rouleaux[2].id) {
      multiplicateur = rouleaux[0].gain;
      annonce = multiplicateur >= 12
        ? "🔥 JACKPOT PHÉNIX ! Trois symboles identiques !"
        : "🎉 TRIPLE ! Trois symboles identiques !";
    } else if (
      rouleaux[0].id === rouleaux[1].id ||
      rouleaux[1].id === rouleaux[2].id ||
      rouleaux[0].id === rouleaux[2].id
    ) {
      multiplicateur = 2;
      annonce = "✨ BELLE PAIRE ! Tu remportes un petit gain.";
    }

    const gain = mise * multiplicateur;
    const nouveauSolde = solde - mise + gain;

    try {
      await usersData.set(id, {
        ...user,
        money: nouveauSolde,
        data: user.data || {}
      });
    } catch (err) {
      return api.sendMessage("❌ Impossible d'enregistrer ton nouveau solde.", threadID, event.messageID);
    }

    try {
      const templatePath = path.join(__dirname, "slot-template.png");
      const template = await loadImage(templatePath);
      const canvas = createCanvas(1536, 1536);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(template, 0, 0, 1536, 1536);

      ctx.save();
      ctx.fillStyle = "#10001f";
      roundRect(ctx, 119, 111, 202, 91, 18);
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 25px Arial";
      ctx.fillText(couper(user.name || "Joueur", 17), 132, 148);
      ctx.fillStyle = "#ffe34a";
      ctx.font = "bold 24px Arial";
      ctx.fillText(`Solde : ${nouveauSolde.toLocaleString("fr-FR")}`, 132, 184);
      ctx.restore();

      const fenetres = [
        { x: 228, y: 425, w: 250, h: 380 },
        { x: 510, y: 425, w: 250, h: 380 },
        { x: 792, y: 425, w: 250, h: 380 }
      ];

      fenetres.forEach((f, i) => {
        const g = ctx.createLinearGradient(f.x, f.y, f.x, f.y + f.h);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#d9d9ed");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#ffc52e";
        ctx.lineWidth = 9;
        roundRect(ctx, f.x, f.y, f.w, f.h, 24);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "#777";
        ctx.shadowBlur = 8;
        ctx.fillStyle = rouleaux[i].couleur;
        ctx.font = rouleaux[i].id === "7" ? "bold 150px Georgia" : "bold 112px Arial";
        ctx.fillText(rouleaux[i].label, f.x + f.w / 2, f.y + f.h / 2);
        ctx.shadowBlur = 0;

        ctx.fillStyle = "#292039";
        ctx.font = "bold 22px Arial";
        ctx.fillText(rouleaux[i].id.toUpperCase(), f.x + f.w / 2, f.y + f.h - 36);
      });

      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#090015";
      roundRect(ctx, 145, 884, 225, 58, 12);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe23c";
      ctx.font = "bold 37px Arial";
      ctx.fillText(mise.toLocaleString("fr-FR"), 258, 925);

      ctx.fillStyle = "#08000e";
      ctx.strokeStyle = multiplicateur > 0 ? "#69ff35" : "#d62cff";
      ctx.lineWidth = 8;
      roundRect(ctx, 350, 1010, 650, 175, 32);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = multiplicateur > 0 ? "#7dff35" : "#ffffff";
      ctx.font = "bold 42px Arial";
      ctx.fillText(couper(annonce, 30), 675, 1080);
      ctx.fillStyle = "#ffe23c";
      ctx.font = "bold 35px Arial";
      ctx.fillText(
        multiplicateur > 0
          ? `Mise : ${mise.toLocaleString("fr-FR")} • Gain : ${gain.toLocaleString("fr-FR")} • x${multiplicateur}`
          : `Mise : ${mise.toLocaleString("fr-FR")} • Gain : 0`,
        675, 1140
      );

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px Arial";
      ctx.fillText(`Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces`, 675, 1172);

      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      const imagePath = path.join(cacheDir, `slot_${id}_${Date.now()}.png`);
      await fs.writeFile(imagePath, canvas.toBuffer("image/png"));

      const message = multiplicateur > 0
        ? `🎉 ${annonce}\n💰 Tu reçois ${gain.toLocaleString("fr-FR")} pièces au total.\n🏦 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces.`
        : `😅 ${annonce}\n💰 Nouveau solde : ${nouveauSolde.toLocaleString("fr-FR")} pièces.`;

      return api.sendMessage(
        {
          body: `🐦‍🔥 PHÉNIX SLOT — TERRE PROMISE\n${message}\n\n🎰 Pour rejouer : !slot 1000`,
          attachment: fs.createReadStream(imagePath)
        },
        threadID,
        () => fs.remove(imagePath),
        event.messageID
      );
    } catch (err) {
      console.error("PHENIX SLOT ERROR:", err);
      return api.sendMessage(
        "❌ Image du SLOT introuvable ou Canvas non installé.\nVérifie que slot-template.png est placé dans scripts/cmds, à côté de slot.js, et que le module canvas est installé.",
        threadID, event.messageID
      );
    }
  }
};

function roundRect(ctx, x, y, w, h, r) {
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

function couper(texte, max) {
  texte = String(texte);
  return texte.length > max ? texte.slice(0, max - 1) + "…" : texte;
        }
