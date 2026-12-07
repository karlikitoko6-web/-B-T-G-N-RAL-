const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "slot",
    version: "3.0",
    author: "Karli Kitoko",
    countDown: 5,
    role: 0,
    shortDescription: "Machine à sous PHÉNIX",
    category: "game",
    guide: "{pn} [mise]"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, senderID } = event;
    const mise = parseInt(args[0]);

    if (!mise || mise < 10) {
      return api.sendMessage(
        "🎰 𝗦𝗟𝗢𝗧 𝗣𝗛𝗘́𝗡𝗜𝗫 🐦‍🔥\n\nMinimum : 10 pièces.\nExemple : !slot 100",
        threadID
      );
    }

    const user = await usersData.get(senderID);
    const money = Number(user.money || 0);

    if (money < mise) {
      return api.sendMessage(
        `❌ Solde insuffisant !\n💰 Ton solde : ${money} pièces`,
        threadID
      );
    }

    const symboles = [
      { nom: "CERISE", emoji: "🍒", couleur: "#ff3b5c" },
      { nom: "CITRON", emoji: "🍋", couleur: "#ffe34d" },
      { nom: "ETOILE", emoji: "⭐", couleur: "#ffd166" },
      { nom: "DIAMANT", emoji: "💎", couleur: "#42d9ff" },
      { nom: "PHENIX", emoji: "🔥", couleur: "#ff8c42" },
      { nom: "SEPT", emoji: "7️⃣", couleur: "#ffdf70" }
    ];

    const rouleaux = Array.from(
      { length: 3 },
      () => symboles[Math.floor(Math.random() * symboles.length)]
    );

    let gain = 0;
    let resultat = "PERDU";
    let couleur = "#ff4057";

    const [a, b, c] = rouleaux;

    if (a.nom === b.nom && b.nom === c.nom) {
      if (a.nom === "SEPT") {
        gain = mise * 10;
        resultat = "JACKPOT PHÉNIX !";
      } else if (a.nom === "PHENIX") {
        gain = mise * 8;
        resultat = "SUPER JACKPOT !";
      } else {
        gain = mise * 5;
        resultat = "TRIPLE GAGNANT !";
      }
    } else if (
      a.nom === b.nom ||
      b.nom === c.nom ||
      a.nom === c.nom
    ) {
      gain = mise * 2;
      resultat = "BONNE COMBINAISON !";
    }

    if (gain > 0) couleur = "#42ff9e";

    const nouveauSolde = money - mise + gain;

    await usersData.set(senderID, {
      money: nouveauSolde
    });

    const largeur = 1000;
    const hauteur = 700;
    const canvas = createCanvas(largeur, hauteur);
    const ctx = canvas.getContext("2d");

    // Fond
    const fond = ctx.createLinearGradient(0, 0, 1000, 700);
    fond.addColorStop(0, "#09051c");
    fond.addColorStop(0.5, "#24104b");
    fond.addColorStop(1, "#080817");

    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, largeur, hauteur);

    // Lumières décoratives
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = "rgba(255,210,80,0.5)";
      ctx.beginPath();
      ctx.arc(
        Math.random() * largeur,
        Math.random() * hauteur,
        Math.random() * 3 + 1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Titre
    ctx.textAlign = "center";
    ctx.shadowColor = "#ffb52e";
    ctx.shadowBlur = 25;
    ctx.fillStyle = "#ffd76a";
    ctx.font = "bold 58px Arial";
    ctx.fillText("PHÉNIX SLOT", 500, 90);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Arial";
    ctx.fillText("LA MACHINE À SOUS LÉGENDAIRE", 500, 130);

    // Machine
    ctx.fillStyle = "#100c25";
    ctx.strokeStyle = "#ffca54";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(145, 165, 710, 310, 30);
    ctx.fill();
    ctx.stroke();

    // Rouleaux
    rouleaux.forEach((symbole, i) => {
      const x = 195 + i * 220;

      ctx.fillStyle = "#f7f2e8";
      ctx.beginPath();
      ctx.roundRect(x, 220, 190, 180, 18);
      ctx.fill();

      ctx.strokeStyle = symbole.couleur;
      ctx.lineWidth = 7;
      ctx.stroke();

      ctx.shadowColor = symbole.couleur;
      ctx.shadowBlur = 18;
      ctx.fillStyle = symbole.couleur;
      ctx.font = "bold 95px Arial";
      ctx.fillText(symbole.emoji, x + 95, 335);
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#21133c";
      ctx.font = "bold 19px Arial";
      ctx.fillText(symbole.nom, x + 95, 375);
    });

    // Résultat
    ctx.fillStyle = couleur;
    ctx.font = "bold 39px Arial";
    ctx.fillText(resultat, 500, 535);

    // Informations
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";
    ctx.fillText(`MISE : ${mise} pièces`, 250, 590);

    ctx.fillStyle = "#42ff9e";
    ctx.fillText(`GAIN : ${gain} pièces`, 735, 590);

    ctx.fillStyle = "#ffd76a";
    ctx.font = "bold 28px Arial";
    ctx.fillText(`NOUVEAU SOLDE : ${nouveauSolde} pièces`, 500, 645);

    // Signature
    ctx.fillStyle = "#aaa2c7";
    ctx.font = "17px Arial";
    ctx.fillText("🐦‍🔥 PHÉNIX GAMING • SLOT MACHINE", 500, 680);

    // Enregistrement
    const dossier = path.join(__dirname, "cache");
    await fs.ensureDir(dossier);

    const fichier = path.join(dossier, `slot_${senderID}.png`);
    await fs.writeFile(fichier, canvas.toBuffer("image/png"));

    return api.sendMessage(
      {
        body:
          gain > 0
            ? `🎉 Félicitations ! Tu as gagné ${gain} pièces !`
            : `😢 Pas de chance ! Tu as perdu ${mise} pièces. Réessaie !`,
        attachment: fs.createReadStream(fichier)
      },
      threadID,
      () => {
        fs.unlink(fichier).catch(() => {});
      }
    );
  }
};
