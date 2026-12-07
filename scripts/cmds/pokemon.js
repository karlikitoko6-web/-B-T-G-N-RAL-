const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

const CREATURES = [
  { name: "Flaméon", type: "FEU", emoji: "🔥", hp: 90, attack: 25, color: "#ff5722", rarity: "Commun" },
  { name: "Aquarion", type: "EAU", emoji: "🌊", hp: 110, attack: 20, color: "#2196f3", rarity: "Commun" },
  { name: "Voltaris", type: "ÉLECTRIQUE", emoji: "⚡", hp: 80, attack: 32, color: "#ffc107", rarity: "Rare" },
  { name: "Floréa", type: "PLANTE", emoji: "🌿", hp: 120, attack: 18, color: "#4caf50", rarity: "Commun" },
  { name: "Dracoryx", type: "DRAGON", emoji: "🐉", hp: 160, attack: 40, color: "#9c27b0", rarity: "Légendaire" },
  { name: "Glaciris", type: "GLACE", emoji: "❄️", hp: 100, attack: 28, color: "#00bcd4", rarity: "Rare" }
];

module.exports = {
  config: {
    name: "pokemon",
    aliases: ["poke", "pkm"],
    version: "1.0.0",
    author: "TERRE PROMISE 🐦‍🔥",
    countDown: 5,
    role: 0,
    shortDescription: "Capture et combats de créatures",
    category: "jeux",
    guide: "{pn} | capturer | attaquer | pokedex | equipe"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const id = event.senderID;
    const threadID = event.threadID;
    const action = (args[0] || "").toLowerCase();

    let user = await usersData.get(id);
    user.data = user.data || {};
    let game = user.data.phenixPokemon || {
      collection: [],
      active: null,
      encounter: null,
      xp: 0,
      wins: 0
    };

    const save = async () => {
      user.data.phenixPokemon = game;
      await usersData.set(id, {
        ...user,
        data: user.data
      });
    };

    // RENCONTRE
    if (!action) {
      const creature = CREATURES[Math.floor(Math.random() * CREATURES.length)];

      game.encounter = {
        ...creature,
        currentHp: creature.hp
      };

      await save();

      return sendCard(
        api, event, threadID,
        "UNE CRÉATURE SAUVAGE APPARAÎT !",
        creature,
        `Type : ${creature.type}\nRareté : ${creature.rarity}\nPV : ${creature.hp}\n\nUtilise !pokemon capturer ou !pokemon attaquer`
      );
    }

    // CAPTURE
    if (action === "capturer") {
      if (!game.encounter) {
        return api.sendMessage("❌ Aucune créature sauvage ! Fais !pokemon pour en rencontrer une.", threadID, event.messageID);
      }

      const chance = game.encounter.rarity === "Légendaire" ? 20 :
        game.encounter.rarity === "Rare" ? 50 : 75;

      if (Math.random() * 100 < chance) {
        game.collection.push({
          name: game.encounter.name,
          type: game.encounter.type,
          emoji: game.encounter.emoji,
          color: game.encounter.color,
          hp: game.encounter.hp,
          attack: game.encounter.attack,
          level: 1,
          xp: 0
        });

        game.active = game.collection.length - 1;
        const captured = game.encounter;
        game.encounter = null;
        await save();

        return sendCard(
          api, event, threadID,
          "CAPTURE RÉUSSIE !",
          captured,
          `🎉 ${captured.name} rejoint ton équipe !\n⭐ Niveau : 1\n📚 Total capturé : ${game.collection.length}`
        );
      }

      await save();
      return api.sendMessage(
        `😮 ${game.encounter.name} s'est échappé ! Réessaie avec !pokemon capturer`,
        threadID, event.messageID
      );
    }

    // COMBAT
    if (action === "attaquer") {
      if (!game.encounter) {
        return api.sendMessage("❌ Aucune créature à combattre. Fais !pokemon d'abord.", threadID, event.messageID);
      }

      if (game.active === null || !game.collection[game.active]) {
        return api.sendMessage("❌ Tu n'as pas de créature active. Capture-en une d'abord !", threadID, event.messageID);
      }

      const fighter = game.collection[game.active];
      const enemy = game.encounter;

      const damage = Math.max(5, fighter.attack + Math.floor(Math.random() * 15));
      enemy.currentHp = Math.max(0, enemy.currentHp - damage);

      if (enemy.currentHp === 0) {
        fighter.xp += 30;
        game.xp += 30;
        game.wins++;
        game.encounter = null;

        if (fighter.xp >= fighter.level * 50) {
          fighter.xp = 0;
          fighter.level++;
          fighter.hp += 10;
          fighter.attack += 5;
        }

        await save();

        return sendCard(
          api, event, threadID,
          "VICTOIRE !",
          fighter,
          `⚔️ ${fighter.name} a gagné !\n💥 Dégâts : ${damage}\n⭐ XP : +30\n🏆 Victoires : ${game.wins}\nNiveau : ${fighter.level}`
        );
      }

      const enemyDamage = Math.max(3, enemy.attack - Math.floor(Math.random() * 10));
      fighter.hp = Math.max(1, fighter.hp - enemyDamage);

      await save();

      return sendCard(
        api, event, threadID,
        "COMBAT EN COURS !",
        enemy,
        `⚔️ ${fighter.name} attaque !\n💥 Dégâts infligés : ${damage}\n❤️ PV sauvage : ${enemy.currentHp}\n\nL'adversaire riposte : ${enemyDamage} dégâts.\n❤️ PV de ${fighter.name} : ${fighter.hp}`
      );
    }

    // POKEDEX
    if (action === "pokedex") {
      if (!game.collection.length) {
        return api.sendMessage("📖 Ton Pokédex est vide. Fais !pokemon pour commencer !", threadID, event.messageID);
      }

      const liste = game.collection.map((p, i) =>
        `${i + 1}. ${p.emoji} ${p.name} — Niveau ${p.level} (${p.type})`
      ).join("\n");

      return api.sendMessage(
        `📖 POKÉDEX TERRE PROMISE\n\n${liste}\n\n⭐ XP total : ${game.xp}\n🏆 Victoires : ${game.wins}`,
        threadID, event.messageID
      );
    }

    // CHOISIR UNE CRÉATURE
    if (action === "equipe") {
      const numero = Number(args[1]);

      if (!Number.isInteger(numero) || numero < 1 || numero > game.collection.length) {
        return api.sendMessage("Utilise !pokemon equipe 1 pour choisir ta première créature.\nConsulte !pokemon pokedex", threadID, event.messageID);
      }

      game.active = numero - 1;
      await save();

      const p = game.collection[game.active];
      return sendCard(
        api, event, threadID,
        "NOUVELLE CRÉATURE ACTIVE !",
        p,
        `${p.name} est maintenant ton partenaire de combat !\n⭐ Niveau : ${p.level}\n⚔️ Attaque : ${p.attack}`
      );
    }

    return api.sendMessage(
      "🐦‍🔥 PHÉNIX POKÉMON\n\n!pokemon — Trouver une créature\n!pokemon capturer — Capturer\n!pokemon attaquer — Combattre\n!pokemon pokedex — Collection\n!pokemon equipe 1 — Choisir son partenaire",
      threadID, event.messageID
    );
  }
};

async function sendCard(api, event, threadID, title, creature, description) {
  const canvas = createCanvas(1200, 850);
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 1200, 850);
  bg.addColorStop(0, "#08001e");
  bg.addColorStop(0.5, "#280052");
  bg.addColorStop(1, "#090020");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 850);

  // Étoiles
  for (let i = 0; i < 100; i++) {
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc(Math.random() * 1200, Math.random() * 850, Math.random() * 2 + 1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "#ffcc33";
  ctx.lineWidth = 10;
  ctx.strokeRect(25, 25, 1150, 800);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd34e";
  ctx.font = "bold 64px Arial";
  ctx.fillText("🐦‍🔥 PHÉNIX POKÉMON", 600, 110);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Arial";
  ctx.fillText("TERRE PROMISE • L'AVENTURE COMMENCE", 600, 160);

  // Zone de créature
  ctx.fillStyle = "#16052f";
  ctx.strokeStyle = creature.color;
  ctx.lineWidth = 7;
  roundRect(ctx, 300, 205, 600, 365, 35);
  ctx.fill();
  ctx.stroke();

  // Aura
  const aura = ctx.createRadialGradient(600, 390, 20, 600, 390, 230);
  aura.addColorStop(0, creature.color + "aa");
  aura.addColorStop(1, "#16052f00");
  ctx.fillStyle = aura;
  ctx.fillRect(330, 220, 540, 330);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 115px Arial";
  ctx.fillText(creature.emoji, 600, 405);

  ctx.fillStyle = creature.color;
  ctx.font = "bold 42px Arial";
  ctx.fillText(creature.name, 600, 490);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px Arial";
  ctx.fillText(creature.type + " • " + creature.rarity, 600, 535);

  // Titre du résultat
  ctx.fillStyle = "#ffe04a";
  ctx.font = "bold 37px Arial";
  ctx.fillText(title, 600, 635);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px Arial";
  const lignes = description.split("\n");
  lignes.slice(0, 5).forEach((ligne, i) => {
    ctx.fillText(ligne, 600, 685 + i * 34);
  });

  const dir = path.join(__dirname, "cache");
  await fs.ensureDir(dir);
  const file = path.join(dir, `pokemon_${Date.now()}.png`);
  await fs.writeFile(file, canvas.toBuffer("image/png"));

  return api.sendMessage(
    {
      body: `🐦‍🔥 PHÉNIX POKÉMON\n${title}\n${description}`,
      attachment: fs.createReadStream(file)
    },
    threadID,
    () => fs.remove(file),
    event.messageID
  );
}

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
