const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

const monsters = [
  { name: "Flamix", emoji: "🔥", hp: 100, attack: 18, rarity: "Commun" },
  { name: "Aquary", emoji: "🌊", hp: 120, attack: 15, rarity: "Commun" },
  { name: "Voltix", emoji: "⚡", hp: 90, attack: 23, rarity: "Rare" },
  { name: "Dragor", emoji: "🐉", hp: 160, attack: 25, rarity: "Épique" },
  { name: "Floréa", emoji: "🌸", hp: 110, attack: 17, rarity: "Rare" },
  { name: "Ombrix", emoji: "🌑", hp: 140, attack: 28, rarity: "Légendaire" }
];

module.exports = {
  config: {
    name: "pokemon",
    version: "2.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Aventure Pokémon PHÉNIX",
    guide: "{pn} | attaquer | capturer | equipe | fuir"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID } = event;
    const user = await usersData.get(senderID);
    const data = user.data || {};
    let game = data.pokemonGame || null;
    const action = (args[0] || "").toLowerCase();

    function save() {
      return usersData.set(senderID, {
        money: user.money || 0,
        data: { ...data, pokemonGame: game }
      });
    }

    function randomMonster() {
      const roll = Math.random();
      if (roll < 0.04) return monsters[5];
      if (roll < 0.14) return monsters[3];
      if (roll < 0.34) return monsters[2];
      if (roll < 0.55) return monsters[4];
      return monsters[Math.floor(Math.random() * 2)];
    }

    async function sendCard(monster, title, text) {
      const canvas = createCanvas(800, 520);
      const ctx = canvas.getContext("2d");

      const bg = ctx.createLinearGradient(0, 0, 800, 520);
      bg.addColorStop(0, "#10002b");
      bg.addColorStop(1, "#5a189a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 800, 520);

      ctx.strokeStyle = "#ffbe0b";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(20, 20, 760, 480, 30);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 48px Arial";
      ctx.fillText("🐦‍🔥 PHÉNIX MONSTER", 400, 90);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 34px Arial";
      ctx.fillText(title, 400, 155);

      ctx.font = "150px Arial";
      ctx.fillText(monster.emoji, 400, 330);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px Arial";
      ctx.fillText(monster.name, 400, 390);

      ctx.font = "24px Arial";
      ctx.fillText("❤️ PV : " + monster.hp, 400, 435);
      ctx.fillText("⚔️ ATTAQUE : " + monster.attack, 400, 470);

      const folder = path.join(__dirname, "cache");
      await fs.ensureDir(folder);

      const file = path.join(folder, `pokemon_${senderID}_${Date.now()}.png`);
      await fs.writeFile(file, canvas.toBuffer("image/png"));

      return api.sendMessage({
        body: text,
        attachment: fs.createReadStream(file)
      }, threadID, () => fs.unlink(file).catch(() => {}));
    }

    if (action === "equipe") {
      if (!game || !game.team.length) {
        return api.sendMessage("❌ Tu n'as pas encore de Pokémon. Tape !pokemon pour commencer.", threadID);
      }

      return api.sendMessage(
        "🏆 TON ÉQUIPE PHÉNIX\n\n" +
        game.team.map((p, i) =>
          `${i + 1}. ${p.emoji} ${p.name} — ❤️ ${p.hp} PV`
        ).join("\n"),
        threadID
      );
    }

    if (!game) {
      const starter = randomMonster();
      game = {
        team: [{ ...starter, hp: starter.hp }],
        wild: null,
        wins: 0
      };
      await save();

      return sendCard(
        starter,
        "TON PREMIER POKÉMON !",
        `🎉 Bienvenue dans PHÉNIX MONSTER !\n\n` +
        `Ton premier compagnon est ${starter.emoji} ${starter.name} !\n\n` +
        `Tape !pokemon pour rencontrer un Pokémon sauvage.`
      );
    }

    if (action === "fuir") {
      if (!game.wild) {
        return api.sendMessage("❌ Aucun Pokémon sauvage à fuir.", threadID);
      }
      game.wild = null;
      await save();
      return api.sendMessage("🏃 Tu as fui le combat. Tape !pokemon pour continuer.", threadID);
    }

    if (action === "capturer") {
      if (!game.wild) {
        return api.sendMessage("❌ Aucun Pokémon à capturer.", threadID);
      }

      const chance = game.wild.hp <= game.wild.maxHp / 3 ? 0.75 : 0.25;

      if (Math.random() < chance) {
        game.team.push({
          name: game.wild.name,
          emoji: game.wild.emoji,
          hp: game.wild.maxHp,
          attack: game.wild.attack,
          rarity: game.wild.rarity
        });

        const caught = game.wild.name;
        game.wild = null;
        await save();

        return api.sendMessage(
          `🎉 CAPTURE RÉUSSIE !\n\n` +
          `🐾 ${caught} rejoint ton équipe !\n` +
          `🏆 Total : ${game.team.length} Pokémon.`
          , threadID
        );
      }

      game.wild.hp = Math.max(1, game.wild.hp - 5);
      await save();

      return api.sendMessage(
        "😮 Le Pokémon s'est échappé de ta capture !\n" +
        "Affaiblis-le avec !pokemon attaquer puis réessaie.",
        threadID
      );
    }

    if (action === "attaquer") {
      if (!game.wild) {
        return api.sendMessage("❌ Aucun adversaire. Tape !pokemon pour en rencontrer un.", threadID);
      }

      const fighter = game.team[0];
      const damage = Math.floor(Math.random() * 15) + fighter.attack;
      game.wild.hp -= damage;

      if (game.wild.hp <= 0) {
        game.wins++;
        const defeated = game.wild.name;
        game.wild = null;
        await save();

        return api.sendMessage(
          `🏆 VICTOIRE !\n\n` +
          `⚔️ Tu as vaincu ${defeated} !\n` +
          `🏅 Combats gagnés : ${game.wins}\n` +
          `Tape !pokemon pour continuer l'aventure.`,
          threadID
        );
      }

      const enemyDamage = Math.floor(Math.random() * 12) + 5;
      fighter.hp = Math.max(1, fighter.hp - enemyDamage);

      await save();

      return api.sendMessage(
        `⚔️ COMBAT PHÉNIX !\n\n` +
        `${fighter.emoji} ${fighter.name} inflige ${damage} dégâts !\n` +
        `${game.wild.emoji} ${game.wild.name} a encore ${game.wild.hp} PV.\n\n` +
        `${game.wild.emoji} riposte et inflige ${enemyDamage} dégâts !\n` +
        `❤️ Tes PV : ${fighter.hp}\n\n` +
        `🎯 !pokemon capturer pour tenter une capture.`,
        threadID
      );
    }

    if (action === "soigner") {
      const fighter = game.team[0];
      fighter.hp = monsters.find(m => m.name === fighter.name).hp;
      await save();
      return api.sendMessage(`❤️ ${fighter.name} est complètement soigné !`, threadID);
    }

    if (game.wild) {
      return sendCard(
        game.wild,
        "POKÉMON SAUVAGE !",
        `⚠️ Un Pokémon sauvage apparaît !\n\n` +
        `${game.wild.emoji} ${game.wild.name}\n` +
        `❤️ PV : ${game.wild.hp}\n\n` +
        `⚔️ !pokemon attaquer\n` +
        `🎯 !pokemon capturer\n` +
        `🏃 !pokemon fuir`
      );
    }

    const wild = randomMonster();
    game.wild = { ...wild, maxHp: wild.hp };
    await save();

    return sendCard(
      wild,
      "UN ADVERSAIRE APPARAÎT !",
      `🌿 Un Pokémon sauvage arrive !\n\n` +
      `${wild.emoji} ${wild.name}\n` +
      `❤️ PV : ${wild.hp}\n` +
      `⭐ Rareté : ${wild.rarity}\n\n` +
      `⚔️ !pokemon attaquer\n` +
      `🎯 !pokemon capturer\n` +
      `🏃 !pokemon fuir`
    );
  }
};
