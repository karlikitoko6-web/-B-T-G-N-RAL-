const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

const QUESTIONS = {
  general: [
    { q: "Quelle est la capitale de la France ?", e: "🗼", a: ["Paris", "Lyon", "Nice", "Lille"], c: 0 },
    { q: "Combien de jours compte une année normale ?", e: "📅", a: ["300", "365", "400", "200"], c: 1 },
    { q: "Quelle planète est surnommée planète rouge ?", e: "🪐", a: ["Vénus", "Mars", "Jupiter", "Mercure"], c: 1 },
    { q: "Quel est le plus grand océan ?", e: "🌊", a: ["Atlantique", "Indien", "Pacifique", "Arctique"], c: 2 },
    { q: "Combien font 12 × 12 ?", e: "🔢", a: ["124", "144", "132", "154"], c: 1 },
    { q: "Quel animal est le roi de la jungle ?", e: "🦁", a: ["Tigre", "Lion", "Éléphant", "Loup"], c: 1 }
  ],

  football: [
    { q: "Combien de joueurs dans une équipe sur le terrain ?", e: "⚽", a: ["9", "10", "11", "12"], c: 2 },
    { q: "Quel pays a remporté la Coupe du monde 2022 ?", e: "🏆", a: ["France", "Argentine", "Brésil", "Allemagne"], c: 1 },
    { q: "Quel joueur est surnommé CR7 ?", e: "⭐", a: ["Messi", "Neymar", "Ronaldo", "Mbappé"], c: 2 },
    { q: "Quelle est la durée normale d'un match ?", e: "⏱️", a: ["60 min", "80 min", "90 min", "100 min"], c: 2 },
    { q: "Quel pays a pour capitale Kinshasa ?", e: "🇨🇩", a: ["Congo RDC", "Cameroun", "Gabon", "Angola"], c: 0 },
    { q: "Quel poste protège les buts ?", e: "🧤", a: ["Attaquant", "Gardien", "Milieu", "Défenseur"], c: 1 }
  ],

  animaux: [
    { q: "Quel est le plus grand animal terrestre ?", e: "🐘", a: ["Lion", "Girafe", "Éléphant", "Rhinocéros"], c: 2 },
    { q: "Quel animal produit du miel ?", e: "🐝", a: ["Papillon", "Abeille", "Fourmi", "Mouche"], c: 1 },
    { q: "Quel animal est connu pour sa lenteur ?", e: "🦥", a: ["Guépard", "Paresseux", "Cheval", "Aigle"], c: 1 },
    { q: "Quel animal vit dans l'eau ?", e: "🐬", a: ["Dauphin", "Lion", "Chèvre", "Chien"], c: 0 },
    { q: "Quel animal a une très longue trompe ?", e: "🐘", a: ["Zèbre", "Éléphant", "Girafe", "Ours"], c: 1 }
  ],

  musique: [
    { q: "Quel instrument possède des touches ?", e: "🎹", a: ["Guitare", "Piano", "Tambour", "Flûte"], c: 1 },
    { q: "Combien de cordes possède une guitare classique ?", e: "🎸", a: ["4", "5", "6", "8"], c: 2 },
    { q: "Quel appareil sert à écouter de la musique ?", e: "🎧", a: ["Casque", "Télévision", "Clavier", "Souris"], c: 0 },
    { q: "Quel symbole représente la musique ?", e: "🎵", a: ["♠", "♪", "★", "♥"], c: 1 }
  ],

  geographie: [
    { q: "Quelle est la capitale de la RDC ?", e: "🇨🇩", a: ["Lubumbashi", "Goma", "Kinshasa", "Kisangani"], c: 2 },
    { q: "Quel est le plus grand continent ?", e: "🌍", a: ["Afrique", "Asie", "Europe", "Océanie"], c: 1 },
    { q: "Quel fleuve traverse l'Égypte ?", e: "🏞️", a: ["Nil", "Congo", "Niger", "Zambèze"], c: 0 },
    { q: "Quelle est la capitale du Japon ?", e: "🇯🇵", a: ["Pékin", "Tokyo", "Séoul", "Bangkok"], c: 1 }
  ]
};

const CATEGORIES = {
  general: "🌍 CULTURE GÉNÉRALE",
  football: "⚽ FOOTBALL",
  animaux: "🦁 ANIMAUX",
  musique: "🎵 MUSIQUE",
  geographie: "🌎 GÉOGRAPHIE"
};

function dessiner(ctx, canvas, state) {
  const w = canvas.width;
  const h = canvas.height;

  const fond = ctx.createLinearGradient(0, 0, w, h);
  fond.addColorStop(0, "#09051e");
  fond.addColorStop(0.5, "#271052");
  fond.addColorStop(1, "#080b20");

  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, w, h);

  // Décoration lumineuse
  for (let i = 0; i < 35; i++) {
    ctx.fillStyle = "rgba(255,200,70,0.35)";
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";

  ctx.fillStyle = "#ffd76b";
  ctx.font = "bold 54px Arial";
  ctx.fillText("🐦‍🔥 QUIZZ PHÉNIX", 450, 75);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px Arial";
  ctx.fillText("LE GRAND JEU DES CONNAISSANCES", 450, 115);

  // Tableau des statistiques
  ctx.fillStyle = "#17102f";
  ctx.strokeStyle = "#dba941";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(35, 145, 830, 90, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffd76b";
  ctx.font = "bold 22px Arial";
  ctx.fillText(`💰 SOLDE : ${state.money} pièces`, 240, 185);
  ctx.fillText(`⭐ SCORE : ${state.score}`, 660, 185);

  if (state.finished) {
    ctx.fillStyle = "#ffd76b";
    ctx.font = "bold 46px Arial";
    ctx.fillText("🏆 QUIZZ TERMINÉ !", 450, 330);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";
    ctx.fillText(`BONNES RÉPONSES : ${state.correct}/5`, 450, 410);

    ctx.fillStyle = "#42ff9e";
    ctx.font = "bold 35px Arial";
    ctx.fillText(`GAIN TOTAL : ${state.reward} pièces`, 450, 480);

    ctx.fillStyle = "#ffd76b";
    ctx.font = "bold 30px Arial";
    ctx.fillText(`NOUVEAU SOLDE : ${state.money}`, 450, 550);

    ctx.fillStyle = "#ffffff";
    ctx.font = "22px Arial";
    ctx.fillText("Merci d'avoir joué avec PHÉNIX !", 450, 630);
    return;
  }

  // Catégorie et progression
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 23px Arial";
  ctx.fillText(CATEGORIES[state.category], 450, 280);

  ctx.fillStyle = "#d8c7ff";
  ctx.font = "20px Arial";
  ctx.fillText(`QUESTION ${state.index + 1}/5`, 450, 320);

  // Illustration
  ctx.fillStyle = "#211346";
  ctx.beginPath();
  ctx.roundRect(280, 345, 340, 125, 20);
  ctx.fill();
  ctx.strokeStyle = "#b88aff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = "75px Arial";
  ctx.fillText(state.question.e, 450, 435);

  // Question
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 27px Arial";

  const question = state.question.q;
  const mots = question.split(" ");
  let ligne = "";
  let y = 515;

  for (const mot of mots) {
    const test = ligne + mot + " ";
    if (ctx.measureText(test).width > 760) {
      ctx.fillText(ligne, 450, y);
      ligne = mot + " ";
      y += 35;
    } else {
      ligne = test;
    }
  }
  ctx.fillText(ligne, 450, y);

  // Réponses
  const couleurs = ["#1769dc", "#159b5b", "#8738d5", "#d52d49"];

  state.question.a.forEach((reponse, i) => {
    const x = i % 2 === 0 ? 45 : 465;
    const yy = 565 + Math.floor(i / 2) * 75;

    ctx.fillStyle = couleurs[i];
    ctx.beginPath();
    ctx.roundRect(x, yy, 390, 60, 14);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`${String.fromCharCode(65 + i)}. ${reponse}`, x + 20, yy + 39);
  });

  ctx.textAlign = "center";

  if (state.lastResult) {
    ctx.fillStyle = state.lastResult.correct ? "#42ff9e" : "#ff647a";
    ctx.font = "bold 22px Arial";
    ctx.fillText(state.lastResult.message, 450, 725);
  } else {
    ctx.fillStyle = "#ffd76b";
    ctx.font = "bold 20px Arial";
    ctx.fillText("Réponds : A, B, C ou D", 450, 725);
  }
}

async function envoyerImage(api, threadID, senderID, state) {
  const canvas = createCanvas(900, 760);
  const ctx = canvas.getContext("2d");

  dessiner(ctx, canvas, state);

  const dossier = path.join(__dirname, "cache");
  await fs.ensureDir(dossier);

  const fichier = path.join(dossier, `quizz_${senderID}_${Date.now()}.png`);
  await fs.writeFile(fichier, canvas.toBuffer("image/png"));

  return api.sendMessage(
    {
      body: state.finished
        ? "🏆 Partie terminée ! Voici ton résultat."
        : state.lastResult
          ? state.lastResult.message
          : "🎮 Choisis ta réponse : A, B, C ou D.",
      attachment: fs.createReadStream(fichier)
    },
    threadID,
    () => fs.unlink(fichier).catch(() => {})
  );
}

module.exports = {
  config: {
    name: "quizz",
    version: "2.0",
    author: "Karli Kitoko",
    countDown: 3,
    role: 0,
    shortDescription: "Quizz illustré PHÉNIX",
    category: "game",
    guide: "{pn} | {pn} football | {pn} A"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, senderID } = event;
    const user = await usersData.get(senderID);
    const data = user.data || {};
    const choix = (args[0] || "").toLowerCase();

    // Afficher les catégories
    if (!choix) {
      const message =
        "🐦‍🔥 QUIZZ PHÉNIX\n\n" +
        "Choisis ton jeu :\n\n" +
        "🌍 !quizz general\n" +
        "⚽ !quizz football\n" +
        "🦁 !quizz animaux\n" +
        "🎵 !quizz musique\n" +
        "🌎 !quizz geographie\n\n" +
        "🎁 100 pièces par bonne réponse.\n" +
        "🏆 5 questions par partie.";

      return api.sendMessage(message, threadID);
    }

    // Démarrer une partie
    if (CATEGORIES[choix]) {
      const questions = QUESTIONS[choix]
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);

      if (questions.length < 5) {
        return api.sendMessage("❌ Pas assez de questions dans cette catégorie.", threadID);
      }

      const state = {
        category: choix,
        questions,
        index: 0,
        score: 0,
        correct: 0,
        money: Number(user.money || 0),
        reward: 0,
        question: questions[0],
        lastResult: null,
        finished: false
      };

      data.phxQuizz = state;

      await usersData.set(senderID, {
        money: state.money,
        data
      });

      return envoyerImage(api, threadID, senderID, state);
    }

    // Vérifier la réponse
    const state = data.phxQuizz;

    if (!state || state.finished) {
      return api.sendMessage(
        "❌ Tu n'as pas de partie en cours.\nTape !quizz pour commencer.",
        threadID
      );
    }

    const lettres = ["a", "b", "c", "d"];
    const reponse = lettres.indexOf(choix);

    if (reponse === -1) {
      return api.sendMessage("❌ Réponds avec A, B, C ou D.", threadID);
    }

    const bonne = reponse === state.question.c;

    if (bonne) {
      state.score += 100;
      state.correct += 1;
      state.reward += 100;
    }

    state.money = Number(user.money || 0) + (bonne ? 100 : 0);

    state.lastResult = {
      correct: bonne,
      message: bonne
        ? `✅ BRAVO ! +100 pièces. Bonne réponse : ${state.question.a[state.question.c]}`
        : `❌ Raté ! Bonne réponse : ${state.question.a[state.question.c]}`
    };

    state.index++;

    if (state.index >= 5) {
      state.finished = true;
    } else {
      state.question = state.questions[state.index];
    }

    if (state.finished) {
      delete data.phxQuizz;
    } else {
      data.phxQuizz = state;
    }

    await usersData.set(senderID, {
      money: state.money,
      data
    });

    return envoyerImage(api, threadID, senderID, state);
  }
};
