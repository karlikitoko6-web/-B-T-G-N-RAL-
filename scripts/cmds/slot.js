// ============================================
// 🐦‍🔥 PHÉNIX EMPIRE - SLOT DJ
// Version 1.0
// GoatBot V2
// ============================================

const sharp = require("sharp");
const { Readable } = require("stream");

const MIN_BET = 1000;
const MAX_BET = 10000;

global.temp ??= {};
global.temp.phenixSlotLocks ??= {};

const locks = global.temp.phenixSlotLocks;

// ============================================
// 🎰 SYMBOLES DU CASINO
// ============================================

const SYMBOLS = [
    { emoji: "🍒", name: "CERISES", multiplier: 2 },
    { emoji: "🔔", name: "CLOCHE", multiplier: 3 },
    { emoji: "💎", name: "DIAMANT", multiplier: 5 },
    { emoji: "👑", name: "COURONNE", multiplier: 7 },
    { emoji: "7️⃣", name: "SEPT", multiplier: 10 }
];

// ============================================
// 🎲 TIRAGE DES ROULEAUX
// ============================================

function spin() {
    return [
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
    ];
}

// ============================================
// 🏆 CALCUL DES GAINS
// ============================================

function calculateWin(reels, bet) {

    const [a, b, c] = reels;

    if (a.name === b.name && b.name === c.name) {
        return {
            win: true,
            amount: bet * a.multiplier,
            label: a.name === "SEPT"
                ? "👑 JACKPOT PHÉNIX !"
                : "🔥 TRIPLE GAGNANT !"
        };
    }

    if (
        a.name === b.name ||
        a.name === c.name ||
        b.name === c.name
    ) {
        return {
            win: true,
            amount: Math.floor(bet * 1.2),
            label: "✨ DOUBLE GAGNANT !"
        };
    }

    return {
        win: false,
        amount: 0,
        label: "💔 PAS DE COMBINAISON"
    };
}

// ============================================
// 🖼️ CRÉATION DE L'IMAGE DU JEU
// ============================================

async function createSlotImage({
    reels,
    bet,
    winnings,
    balance,
    label
}) {

    const symbols = reels.map(r => r.emoji);

    const svg = `
    <svg width="900" height="1050" xmlns="http://www.w3.org/2000/svg">

        <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#16002e"/>
                <stop offset="50%" stop-color="#39005c"/>
                <stop offset="100%" stop-color="#090018"/>
            </linearGradient>

            <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff2a6"/>
                <stop offset="50%" stop-color="#e9ad24"/>
                <stop offset="100%" stop-color="#9b5b00"/>
            </linearGradient>
        </defs>

        <rect width="900" height="1050" rx="35" fill="url(#bg)"/>

        <rect x="20" y="20" width="860" height="1010"
            rx="30" fill="none" stroke="url(#gold)" stroke-width="7"/>

        <text x="450" y="105" text-anchor="middle"
            font-size="55" font-weight="bold" fill="url(#gold)">
            🐦‍🔥 PHÉNIX EMPIRE
        </text>

        <text x="450" y="175" text-anchor="middle"
            font-size="58" font-weight="bold" fill="#ffffff">
            SLOT DJ
        </text>

        <text x="450" y="225" text-anchor="middle"
            font-size="28" fill="#e8bfff">
            CASINO • MACHINE À SOUS
        </text>

        <rect x="70" y="280" width="760" height="280"
            rx="35" fill="#080015" stroke="#e9ad24" stroke-width="8"/>

        ${symbols.map((symbol, i) => `
            <rect x="${105 + i * 245}" y="325"
                width="210" height="185" rx="25"
                fill="#2a1240" stroke="#e9ad24" stroke-width="5"/>

            <text x="${210 + i * 245}" y="455"
                text-anchor="middle" font-size="105">
                ${symbol}
            </text>
        `).join("")}

        <text x="450" y="635" text-anchor="middle"
            font-size="43" font-weight="bold" fill="url(#gold)">
            ${label}
        </text>

        <text x="450" y="710" text-anchor="middle"
            font-size="34" fill="#ffffff">
            MISE : ${bet.toLocaleString("fr-FR")} PIÈCES
        </text>

        <text x="450" y="780" text-anchor="middle"
            font-size="42" font-weight="bold" fill="#62ff9c">
            GAIN : +${winnings.toLocaleString("fr-FR")}
        </text>

        <rect x="90" y="825" width="720" height="105"
            rx="25" fill="#17052c" stroke="#e9ad24" stroke-width="4"/>

        <text x="450" y="890" text-anchor="middle"
            font-size="35" fill="#ffffff">
            👛 SOLDE : ${balance.toLocaleString("fr-FR")}
        </text>

        <text x="450" y="985" text-anchor="middle"
            font-size="28" fill="url(#gold)">
            🔥 RENAÎTRE DES CENDRES 🔥
        </text>

    </svg>`;

    return sharp(Buffer.from(svg))
        .png()
        .toBuffer();
}

// ============================================
// 🐦‍🔥 COMMANDE SLOT DJ
// ============================================

module.exports = {

    config: {
        name: "slot",
        version: "1.0.0",
        author: "PHÉNIX 🐦‍🔥",
        countDown: 5,
        role: 0,

        description: {
            fr: "Jouer à la machine à sous PHÉNIX",
            en: "Play the PHÉNIX slot machine"
        },

        category: "GAME",

        guide: {
            fr: "{pn} 1000\n{pn} info",
            en: "{pn} 1000\n{pn} info"
        }
    },

    onStart: async function ({
        message,
        event,
        args,
        usersData
    }) {

        const userID = event.senderID;

        // =================================
        // 📖 AFFICHER LES RÈGLES
        // =================================

        if (args[0] === "info") {
            return message.reply(
                `🐦‍🔥 PHÉNIX EMPIRE\n` +
                `🎰 SLOT DJ - RÈGLES\n\n` +
                `🍒 Trois cerises : x2\n` +
                `🔔 Trois cloches : x3\n` +
                `💎 Trois diamants : x5\n` +
                `👑 Trois couronnes : x7\n` +
                `7️⃣ Trois sept : JACKPOT x10\n\n` +
                `✨ Deux symboles identiques : x1,2\n\n` +
                `💰 Mise minimale : ${MIN_BET.toLocaleString("fr-FR")}\n` +
                `💰 Mise maximale : ${MAX_BET.toLocaleString("fr-FR")}\n\n` +
                `🎮 Pour jouer : !slot 1000`
            );
        }

        // =================================
        // 👛 AFFICHER LE MENU
        // =================================

        if (!args[0]) {

            const user = await usersData.get(userID);

            return message.reply(
                `╔══════════════════════════╗\n` +
                `       🐦‍🔥 PHÉNIX EMPIRE\n` +
                `          🎰 SLOT DJ\n` +
                `╚══════════════════════════╝\n\n` +
                `👑 Bienvenue au casino !\n\n` +
                `🎰 Tente ta chance avec les rouleaux.\n` +
                `💎 Trois symboles identiques peuvent rapporter gros !\n\n` +
                `💰 MISE MINIMALE : ${MIN_BET}\n` +
                `💰 MISE MAXIMALE : ${MAX_BET}\n\n` +
                `👛 TON SOLDE : ${Number(user.money || 0).toLocaleString("fr-FR")}\n\n` +
                `🎮 POUR JOUER :\n` +
                `!slot 1000\n\n` +
                `📖 RÈGLES : !slot info\n\n` +
                `🔥 RENAÎTRE DES CENDRES 🔥`
            );
        }

        // =================================
        // 💰 VÉRIFICATION DE LA MISE
        // =================================

        const bet = Number(args[0]);

        if (
            !Number.isSafeInteger(bet) ||
            bet < MIN_BET ||
            bet > MAX_BET
        ) {
            return message.reply(
                `❌ Mise incorrecte !\n\n` +
                `Minimum : ${MIN_BET} pièces\n` +
                `Maximum : ${MAX_BET} pièces\n\n` +
                `Exemple : !slot 1000`
            );
        }

        // =================================
        // 🔒 PROTECTION ANTI-DOUBLE JEU
        // =================================

        if (locks[userID]) {
            return message.reply(
                "⏳ Ton jeu est déjà en cours ! Patiente."
            );
        }

        locks[userID] = true;

        let debited = false;
        let winnings = 0;

        try {

            // =================================
            // 👛 RÉCUPÉRER LE SOLDE
            // =================================

            const user = await usersData.get(userID);

            if (!user) {
                throw new Error("Utilisateur introuvable.");
            }

            const balance = Number(user.money || 0);

            if (balance < bet) {
                return message.reply(
                    `❌ Tu n'as pas assez de pièces !\n\n` +
                    `💰 Ta mise : ${bet.toLocaleString("fr-FR")}\n` +
                    `👛 Ton solde : ${balance.toLocaleString("fr-FR")}`
                );
            }

            // =================================
            // 🎰 DÉBITER LA MISE
            // =================================

            await usersData.addMoney(userID, -bet);
            debited = true;

            // =================================
            // 🎲 FAIRE TOURNER LES ROULEAUX
            // =================================

            const reels = spin();

            const result = calculateWin(reels, bet);

            winnings = result.amount;

            // =================================
            // 💎 CRÉDITER LES GAINS
            // =================================

            if (winnings > 0) {
                await usersData.addMoney(userID, winnings);
            }

            // =================================
            // 👛 NOUVEAU SOLDE
            // =================================

            const updatedUser = await usersData.get(userID);

            const newBalance = Number(updatedUser.money || 0);

            // =================================
            // 🖼️ CRÉER L'IMAGE DU RÉSULTAT
            // =================================

            const body =
                `🐦‍🔥 PHÉNIX EMPIRE - SLOT DJ\n` +
                `━━━━━━━━━━━━━━━━━━\n\n` +
                `🎰 RÉSULTAT : ${reels.map(r => r.emoji).join(" | ")}\n\n` +
                `${result.label}\n\n` +
                `💰 Mise : ${bet.toLocaleString("fr-FR")} pièces\n` +
                `💎 Gains : +${winnings.toLocaleString("fr-FR")} pièces\n` +
                `👛 Nouveau solde : ${newBalance.toLocaleString("fr-FR")} pièces\n\n` +
                `🔥 RENAÎTRE DES CENDRES 🔥`;

            try {

                const imageBuffer = await createSlotImage({
                    reels,
                    bet,
                    winnings,
                    balance: newBalance,
                    label: result.label
                });

                return message.reply({
                    body,
                    attachment: Readable.from(imageBuffer)
                });

            }
            catch (imageError) {

                console.error(
                    "[PHENIX SLOT IMAGE ERROR]",
                    imageError
                );

                return message.reply(body);
            }

        }
        catch (error) {

            console.error(
                "[PHENIX SLOT ERROR]",
                error
            );

            // =================================
            // 🔄 REMBOURSEMENT EN CAS D'ERREUR
            // =================================

            if (debited) {

                try {

                    await usersData.addMoney(
                        userID,
                        bet - winnings
                    );

                }
                catch (refundError) {

                    console.error(
                        "[PHENIX SLOT REFUND ERROR]",
                        refundError
                    );

                }
            }

            return message.reply(
                "❌ Une erreur est survenue pendant le jeu PHÉNIX."
            );

        }
        finally {

            delete locks[userID];

        }
    }
};
