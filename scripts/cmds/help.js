# commandes.py
import ast
import base64
import json
import operator
import os
import random
import secrets
import string
import urllib.request
from datetime import datetime

try:
    from google import genai
    from google.genai import types
    GEMINI_DISPONIBLE = True
except ImportError:
    GEMINI_DISPONIBLE = False

LIGNE_VERTE = "🟩━━━━━━━━━━━━━━━━━━━━🟩"

# ==========================================
# CONFIGURATION DU CERVEAU GEMINI
# ==========================================
MODELE_CERVEAU_GEMINI = "gemini-4-hydrogen"
MODELE_IMAGE_GEMINI = "gemini-nano-banana-2.1"

def _client_gemini():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not GEMINI_DISPONIBLE:
        return None, "❌ Module `google-genai` manquant. Lance : `pip install --upgrade google-genai`"
    if not api_key:
        return None, "❌ Variable `GEMINI_API_KEY` manquante dans l'environnement."
    return genai.Client(api_key=api_key), None

def parler_avec_gemini(question, auteur="Membre"):
    client, erreur = _client_gemini()
    if erreur:
        return erreur
    try:
        reponse = client.models.generate_content(
            model=MODELE_CERVEAU_GEMINI,
            contents=f"Utilisateur {auteur} demande : {question}",
            config=types.GenerateContentConfig(
                system_instruction=(
                    "Tu es le cerveau intelligent d'un bot de groupe francophone. "
                    "Réponds en français, de manière claire, utile, naturelle et pas trop longue."
                ),
                temperature=0.7,
            ),
        )
        return reponse.text or "🤖 Gemini n'a rien renvoyé."
    except Exception as e:
        return f"❌ Erreur Gemini : {e}"

def generer_image_gemini(prompt):
    client, erreur = _client_gemini()
    if erreur:
        return None, erreur
    try:
        reponse = client.models.generate_content(
            model=MODELE_IMAGE_GEMINI,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
            ),
        )
        for candidat in (reponse.candidates or []):
            for part in (candidat.content.parts or []):
                if getattr(part, "inline_data", None) and part.inline_data.data:
                    data = part.inline_data.data
                    if isinstance(data, str):
                        data = base64.b64decode(data)
                    return data, None
        return None, "❌ Aucune image n'a été générée pour cette demande."
    except Exception as e:
        return None, f"❌ Erreur génération d'image Gemini : {e}"

# ==========================================
# MÉMOIRE DU BOT
# ==========================================
AVERTISSEMENTS = {}
MUTES = set()
BANNIS = set()
SIGNALEMENTS = []
SOLDES = {}
INVENTAIRE = {}
DERNIER_DAILY = {}
NOTES = {}
ETAT = {"verrouille": False}

QUIZ_ACTIF = {}
OTAKU_ACTIF = {}
DEVINETTE_ACTIF = {"nombre": None, "essais": 0}
SONDAGE_ACTIF = {"question": "", "options": [], "votes": [], "votants": set()}
GOW_JOUEURS = {}

ENNEMIS_GOW = [
    ("Draugr de Midgard", 55, 10, 40),
    ("Troll des Glaces", 90, 15, 70),
    ("Valkyrie Déchue", 130, 20, 110),
    ("Baldur l'Invulnérable", 170, 24, 160),
    ("Zeus Roi de l'Olympe", 220, 30, 250),
    ("Odin le Père de Tout", 280, 35, 400),
]

OTAKU_SECOURS = [
    {"nom": "Naruto Uzumaki", "alias": ["naruto", "uzumaki"], "indice": "Ninja blond de Konoha qui rêve de devenir Hokage.", "image": None},
    {"nom": "Monkey D. Luffy", "alias": ["luffy"], "indice": "Pirate au chapeau de paille qui veut devenir le Roi des Pirates.", "image": None},
    {"nom": "Satoru Gojo", "alias": ["gojo", "satoru"], "indice": "Exorciste aux yeux bleus et bandeau noir dans Jujutsu Kaisen.", "image": None},
    {"nom": "Son Goku", "alias": ["goku", "kakarot"], "indice": "Guerrier Saiyan de Dragon Ball adepte du Kamehameha.", "image": None},
]

BOUTIQUE = {
    "vip": 500,
    "bouclier": 300,
    "couronne": 1000,
    "badge": 150,
}

BLAGUES = [
    "Pourquoi les plongeurs plongent-ils toujours en arrière ? Parce que sinon ils tombent dans le bateau !",
    "Que fait une fraise sur un cheval ? Tagada !",
    "Pourquoi un ordinateur n'attrape jamais froid ? Parce qu'il a un pare-feu !",
    "Quel est le comble pour un électricien ? De ne pas être au courant.",
    "Pourquoi les poissons détestent-ils l'ordinateur ? À cause de la souris et du net !",
]

CITATIONS = [
    "« Le succès, c'est tomber sept fois et se relever huit fois. »",
    "« La discipline est le pont entre les objectifs et leur réalisation. »",
    "« Ne remets pas à demain ce que tu peux faire aujourd'hui. »",
    "« Petit à petit, l'oiseau fait son nid. »",
    "« L'échec est simplement l'occasion de recommencer plus intelligemment. »",
]

VERITES = [
    "Quel est ton plus grand rêve dans la vie ?",
    "Quelle est la chose la plus drôle qui te soit arrivée cette année ?",
    "Quel talent aimerais-tu avoir instantanément ?",
    "Quelle est ta plus grande fierté ?",
]

ACTIONS = [
    "Envoie un compliment sincère à la dernière personne qui a parlé !",
    "Raconte une blague dans le chat maintenant !",
    "Écris ton prochain message entièrement en MAJUSCULES !",
    "Donne une bonne citation motivante au groupe !",
]

QUESTIONS_QUIZ = [
    {"q": "Quelle est la capitale de la RDC ?\nA) Lubumbashi  B) Kinshasa  C) Goma", "r": "b", "d": "Kinshasa est la capitale de la RDC."},
    {"q": "Combien font 12 x 12 ?\nA) 124  B) 144  C) 164", "r": "b", "d": "12 x 12 = 144."},
    {"q": "Quel langage utilise l'extension .py ?\nA) Java  B) PHP  C) Python", "r": "c", "d": ".py correspond à Python."},
    {"q": "Combien y a-t-il de continents sur Terre ?\nA) 5  B) 6  C) 7", "r": "c", "d": "Il y a 7 continents."},
]

# ==========================================
# CALCULATRICE SÉCURISÉE & OUTILS
# ==========================================
OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
    ast.USub: operator.neg,
}

def calcul_securise(expression):
    def _eval(node):
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            if isinstance(node.op, ast.Pow) and isinstance(node.right, ast.Constant) and abs(node.right.value) > 50:
                raise ValueError("Exposant trop grand")
            return OPS[type(node.op)](_eval(node.left), _eval(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in OPS:
            return OPS[type(node.op)](_eval(node.operand))
        raise ValueError("Expression invalide")

    arbre = ast.parse(expression.strip(), mode="eval")
    return _eval(arbre.body)

def get_solde(nom):
    return SOLDES.setdefault(nom, 100)

def _chercher_personnage_otaku():
    page = random.randint(1, 3)
    url = f"https://api.jikan.moe/v4/top/characters?page={page}&limit=25"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "BotGroupe/2.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            donnees = json.loads(resp.read().decode("utf-8"))
        liste = donnees.get("data", [])
        if liste:
            perso = random.choice(liste)
            nom = perso.get("name", "Inconnu")
            alias = [a.lower() for a in perso.get("nicknames", [])]
            alias += [p.strip(" ,.").lower() for p in nom.replace(",", " ").split() if len(p.strip(" ,.")) >= 3]
            image_url = perso.get("images", {}).get("jpg", {}).get("image_url")
            favorites = perso.get("favorites", 0)
            indice = f"Popularité MyAnimeList : {favorites:,} favoris • Première lettre : *{nom[0]}*"
            return {"nom": nom, "alias": list(set(alias)), "indice": indice, "image": image_url}
    except Exception:
        pass
    return random.choice(OTAKU_SECOURS)

def _get_gow(nom):
    return GOW_JOUEURS.setdefault(nom, {
        "niveau": 1, "xp": 0, "pv": 100, "pv_max": 100, "rage": 0, "ennemi": None
    })

# ==========================================
# MENUS HELP & RÈGLEMENT (AVEC LIGNES VERTES)
# ==========================================
HELP_COMPLET = f"""🤖 *MENU GÉNÉRAL DU BOT (63 COMMANDES)*
{LIGNE_VERTE}
🧠 *CERVEAU IA GEMINI & IMAGES*
• !ia <question>     • !gemini <question>
• !imagine <image>
{LIGNE_VERTE}
📌 *GÉNÉRAL & INFOS*
• !help [1 à 7]      • !regles      • !ping
• !info              • !heure       • !profil
• !top               • !signaler
{LIGNE_VERTE}
🛡️ *MODÉRATION & ADMIN*
• !warn              • !warns       • !resetwarns
• !mute              • !unmute      • !kick
• !ban               • !unban       • !lock
• !unlock            • !annonce     • !voirsignalements
{LIGNE_VERTE}
💰 *ÉCONOMIE & BOUTIQUE*
• !solde             • !daily       • !travailler
• !payer             • !voler       • !pari
• !boutique          • !acheter
{LIGNE_VERTE}
🎮 *JEUX, OTAKU & GOD OF WAR*
• !otaku             • !repotaku    • !gow [combat|attaque|rage|soin]
• !cupidon           • !quiz        • !reponse
• !pfc               • !pileouface  • !de
• !devinette         • !deviner     • !blague
• !citation          • !verite      • !action
{LIGNE_VERTE}
💬 *SOCIAL & SONDAGES*
• !salut             • !merci       • !applaudir
• !calin             • !compatibilite
• !sondage           • !voter
{LIGNE_VERTE}
🛠️ *OUTILS & NOTES*
• !calcul            • !choisir     • !motdepasse
• !inverser          • !majuscule   • !minuscule
• !compter           • !note        • !notes
• !convertir
{LIGNE_VERTE}
💡 Tape `!help 1` à `!help 7` pour les détails d'une section !"""

HELP_PAGES = {
    "1": f"""📌 *CATÉGORIE 1 : GÉNÉRAL & INFOS*
{LIGNE_VERTE}
• !help [1-7]     → Afficher le menu ou une page
• !regles         → Lire le règlement du groupe
• !ping           → Tester la réponse du bot
• !info           → Infos et statistiques du bot
• !heure          → Date et heure actuelles
• !profil         → Voir ton profil (rôle, warns, pièces)
• !top            → Classement des membres les plus riches
• !signaler <nom> <raison> → Signaler un comportement
{LIGNE_VERTE}
Tape `!help 2` pour la suite.""",

    "2": f"""🛡️ *CATÉGORIE 2 : MODÉRATION & ADMIN*
{LIGNE_VERTE}
• !warn <nom> [raison] → Avertir un membre
• !warns [nom]         → Voir les avertissements
• !resetwarns <nom>    → Remettre à zéro les warns
• !mute <nom>          → Mettre en sourdine
• !unmute <nom>        → Retirer la sourdine
• !kick <nom>          → Exclure un membre
• !ban <nom>           → Bannir un membre
• !unban <nom>         → Débannir un membre
• !lock / !unlock      → Verrouiller / déverrouiller le bot
• !annonce <texte>     → Publier une annonce officielle
• !voirsignalements    → Lire la liste des signalements
{LIGNE_VERTE}
Tape `!help 3` pour la suite.""",

    "3": f"""💰 *CATÉGORIE 3 : ÉCONOMIE & BOUTIQUE*
{LIGNE_VERTE}
• !solde              → Voir tes pièces et objets
• !daily              → Bonus du jour (+150 💰)
• !travailler         → Travailler pour gagner des pièces
• !payer <nom> <nb>   → Envoyer des pièces à un membre
• !voler <nom>        → Tenter un vol risqué
• !pari <montant>     → Miser à pile ou face (x2 ou 0)
• !boutique           → Voir les objets à acheter
• !acheter <objet>    → Acheter un objet (vip, bouclier...)
{LIGNE_VERTE}
Tape `!help 4` pour la suite.""",

    "4": f"""🎮 *CATÉGORIE 4 : JEUX, OTAKU & GOD OF WAR*
{LIGNE_VERTE}
• !otaku             → Quiz Otaku avec image du perso !
• !repotaku <nom>    → Deviner le personnage (+50 💰)
• !gow               → Voir ton Kratos & commandes God of War
• !gow combat        → Affronter un dieu / monstre
• !gow attaque       → Frapper à la Hache Léviathan
• !gow rage          → Activer la Rage de Sparte (50+ Rage)
• !gow soin          → Se soigner (-20 💰)
• !cupidon <a b>     → Match amoureux Cupidon 💘
• !quiz / !reponse   → Quiz culture générale
• !pfc / !pileouface / !de / !devinette / !deviner
• !blague / !citation / !verite / !action
{LIGNE_VERTE}
Tape `!help 5` pour la suite.""",

    "5": f"""💬 *CATÉGORIE 5 : SOCIAL & SONDAGES*
{LIGNE_VERTE}
• !salut [nom]       → Saluer le groupe ou un membre
• !merci <nom>       → Remercier quelqu'un
• !applaudir <nom>   → Féliciter un membre
• !calin <nom>       → Envoyer un câlin virtuel
• !compatibilite a b → Tester la compatibilité (%)
• !sondage Q | A | B → Créer un sondage
• !voter <numéro>    → Voter dans le sondage actif
{LIGNE_VERTE}
Tape `!help 6` pour la suite.""",

    "6": f"""🛠️ *CATÉGORIE 6 : OUTILS & NOTES*
{LIGNE_VERTE}
• !calcul <expr>     → Calculer (ex: !calcul 25*4)
• !choisir a | b | c → Choisir une option au hasard
• !motdepasse [long] → Générer un mot de passe fort
• !inverser <texte>  → Inverser un texte
• !majuscule <texte> → Mettre en MAJUSCULES
• !minuscule <texte> → Mettre en minuscules
• !compter <texte>   → Compter mots et caractères
• !note / !notes     → Sauvegarder / lire tes notes
• !convertir <v> <t> → km_m, m_km, kg_g, c_f, f_c
{LIGNE_VERTE}
Tape `!help 7` pour la suite.""",

    "7": f"""🧠 *CATÉGORIE 7 : CERVEAU IA GEMINI*
{LIGNE_VERTE}
• !ia <question>      → Poser n'importe quelle question à Gemini
• !gemini <question>  → Même chose (cerveau Gemini)
• !imagine <prompt>   → Générer une image par IA Gemini
{LIGNE_VERTE}
Tape `!help` pour revenir au menu principal.""",
}

REGLES_TEXTE = f"""📜 *RÈGLEMENT OFFICIEL DU GROUPE*
{LIGNE_VERTE}
1️⃣ *Respect obligatoire* : aucune insulte, provocation ou menace.
2️⃣ *Zéro spam* : pas de messages en boucle ni de majuscules abusives.
3️⃣ *Pas de pub sauvage* : liens commerciaux interdits sans accord admin.
{LIGNE_VERTE}
4️⃣ *Contenu sain* : aucun contenu choquant, violent ou illégal.
5️⃣ *Pas d'arnaques* : phishing, faux gains ou liens suspects = ban direct.
6️⃣ *Sujet du groupe* : restez respectueux du thème des discussions.
7️⃣ *Modération* : respectez toujours les décisions des administrateurs.
{LIGNE_VERTE}
⚠️ *BARÈME DES SANCTIONS*
• 1er écart → Avertissement (`!warn`)
• 2e écart  → Mise en sourdine (`!mute`)
• 3e écart  → Exclusion / Bannissement (`!ban`)
{LIGNE_VERTE}
✅ En participant ici, vous acceptez ce règlement."""

# ==========================================
# MOTEUR PRINCIPAL (AVEC SUPPORT TEXTE + IMAGE)
# ==========================================
def _rep(texte, image_url=None, image_bytes=None):
    return {"texte": texte, "image_url": image_url, "image_bytes": image_bytes}

def traiter_commande_complete(message, auteur="Membre", est_admin=False):
    msg = message.strip()
    if not msg.startswith(("!", "/")):
        return None

    morceaux = msg[1:].split(maxsplit=1)
    if not morceaux:
        return None

    cmd = morceaux[0].lower()
    args = morceaux[1].strip() if len(morceaux) > 1 else ""

    if ETAT["verrouille"] and not est_admin and cmd not in ("help", "aide", "menu", "regles", "reglement"):
        return _rep(f"🔒 Le bot est temporairement verrouillé par un administrateur.\n{LIGNE_VERTE}")

    # --- 0. CERVEAU GEMINI & IMAGINE ---
    if cmd in ("ia", "gemini"):
        if not args:
            return _rep(f"🧠 Usage : `!ia Pose ta question ici`\n{LIGNE_VERTE}")
        return _rep(f"🧠 *GEMINI RÉPOND :*\n{LIGNE_VERTE}\n{parler_avec_gemini(args, auteur)}\n{LIGNE_VERTE}")

    if cmd == "imagine":
        if not args:
            return _rep(f"🎨 Usage : `!imagine un guerrier samouraï sous la pluie néon`\n{LIGNE_VERTE}")
        img_bytes, err = generer_image_gemini(args)
        if err:
            return _rep(err)
        return _rep(f"🎨 *IMAGE GÉNÉRÉE PAR GEMINI*\n{LIGNE_VERTE}\n📝 Prompt : {args}", image_bytes=img_bytes)

    # --- 1. GÉNÉRAL ---
    if cmd in ("help", "aide", "menu"):
        c = args.lower()
        correspondances = {
            "general": "1", "admin": "2", "mod": "2",
            "economie": "3", "eco": "3", "jeux": "4",
            "otaku": "4", "gow": "4", "fun": "4",
            "social": "5", "outils": "6", "ia": "7", "gemini": "7"
        }
        c = correspondances.get(c, c)
        if not c or c == "tout":
            return _rep(HELP_COMPLET)
        if c in HELP_PAGES:
            return _rep(HELP_PAGES[c])
        return _rep(f"❌ Page inconnue. Tape `!help` ou `!help 1` à `!help 7`.\n{LIGNE_VERTE}")

    if cmd in ("regles", "reglement", "rules"):
        return _rep(REGLES_TEXTE)

    if cmd == "ping":
        return _rep(f"🏓 Pong ! Bot opérationnel.\n{LIGNE_VERTE}")

    if cmd == "info":
        return _rep(f"🤖 *Bot Modulaire v3.0 (Cerveau Gemini)*\n{LIGNE_VERTE}\n• 63+ commandes actives\n• Membres actifs : {len(SOLDES)}\n• Tape `!help` pour tout voir.")

    if cmd == "heure":
        return _rep(f"🕒 {datetime.now().strftime('%d/%m/%Y à %H:%M:%S')}\n{LIGNE_VERTE}")

    if cmd == "profil":
        nb = len(AVERTISSEMENTS.get(auteur, []))
        solde = get_solde(auteur)
        objets = ", ".join(INVENTAIRE.get(auteur, [])) or "Aucun"
        statut = "Muet 🔇" if auteur in MUTES else "Actif ✅"
        role = "Administrateur 🛡️" if est_admin else "Membre 👤"
        gow = _get_gow(auteur)
        return _rep(
            f"👤 *PROFIL DE {auteur.upper()}*\n{LIGNE_VERTE}\n"
            f"• Rôle : {role}\n• Statut : {statut}\n"
            f"• Pièces : {solde} 💰\n• Objets : {objets}\n"
            f"• God of War : Niv.{gow['niveau']} ⚔️\n"
            f"• Avertissements : {nb}/3\n{LIGNE_VERTE}"
        )

    if cmd == "top":
        get_solde(auteur)
        classement = sorted(SOLDES.items(), key=lambda x: x[1], reverse=True)[:10]
        lignes = [f"{i+1}. *{nom}* — {pts} 💰" for i, (nom, pts) in enumerate(classement)]
        return _rep(f"🏆 *CLASSEMENT DES MEMBRES*\n{LIGNE_VERTE}\n" + "\n".join(lignes) + f"\n{LIGNE_VERTE}")

    if cmd == "signaler":
        parts = args.split(maxsplit=1)
        if len(parts) < 2:
            return _rep("Usage : `!signaler <nom> <raison>`")
        SIGNALEMENTS.append(f"{auteur} a signalé {parts[0]} : {parts[1]}")
        return _rep(f"🚨 Signalement enregistré contre *{parts[0]}*. Un admin va vérifier.\n{LIGNE_VERTE}")

    # --- 2. MODÉRATION ---
    if cmd == "warn":
        if not est_admin:
            return _rep("⛔ Réservé aux administrateurs.")
        if not args:
            return _rep("Usage : `!warn <nom> [raison]`")
        parts = args.split(maxsplit=1)
        cible, raison = parts[0], (parts[1] if len(parts) > 1 else "Non-respect du règlement")
        AVERTISSEMENTS.setdefault(cible, []).append(raison)
        total = len(AVERTISSEMENTS[cible])
        res = f"⚠️ *{cible}* averti ({total}/3)\n{LIGNE_VERTE}\n📝 Raison : {raison}"
        if total >= 3:
            BANNIS.add(cible)
            res += f"\n🚫 3/3 atteint : *{cible}* doit être banni !"
        return _rep(res)

    if cmd == "warns":
        cible = args.split()[0] if args else auteur
        liste = AVERTISSEMENTS.get(cible, [])
        if not liste:
            return _rep(f"✅ *{cible}* n'a aucun avertissement.")
        details = "\n".join(f"{i+1}. {r}" for i, r in enumerate(liste))
        return _rep(f"⚠️ *Avertissements de {cible} ({len(liste)}/3)*\n{LIGNE_VERTE}\n{details}")

    if cmd == "resetwarns":
        if not est_admin:
            return _rep("⛔ Réservé aux administrateurs.")
        if not args:
            return _rep("Usage : `!resetwarns <nom>`")
        cible = args.split()[0]
        AVERTISSEMENTS.pop(cible, None)
        return _rep(f"🧹 Avertissements de *{cible}* effacés.")

    if cmd == "mute":
        if not est_admin:
            return _rep("⛔ Réservé aux administrateurs.")
        if not args:
            return _rep("Usage : `!mute <nom>`")
        cible = args.split()[0]
        MUTES.add(cible)
        return _rep(f"🔇 *{cible}* est maintenant en sourdine.")

    if cmd == "unmute":
        if not est_admin:
            return _rep("⛔ Réservé aux administrateurs.")
        if not args:
            return _rep("Usage : `!unmute <nom>`")
        cible = a
