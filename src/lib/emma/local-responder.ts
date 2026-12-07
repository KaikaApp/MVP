// Réponse de secours sans IA, utilisée quand emma-chat est injoignable
// (miroir de EmmaLocalResponder côté Flutter) : mots-clés + variantes.

const pick = (choices: string[]) => choices[Math.floor(Math.random() * choices.length)];
const matches = (text: string, needles: string[]) => needles.some((n) => text.includes(n));

export function localEmmaReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (
    matches(lower, [
      "triste", "mal", "pas bien", "ne vais pas", "ne va pas", "ça ne va pas", "ca ne va pas",
      "déprime", "depression", "déprimé", "vide", "seul",
    ])
  ) {
    return pick([
      "Je suis là pour toi. 💜\n\nVeux-tu qu'on fasse un exercice de respiration ensemble, ou préfères-tu me raconter ce qui ne va pas ?",
      "Ce que tu ressens est valide. 💜 Prends le temps qu'il te faut pour le mettre en mots si tu en as envie.",
      "Merci de me faire confiance. Qu'est-ce qui pèse le plus en ce moment ?",
    ]);
  }

  if (matches(lower, ["stress", "anxieux", "anxieuse", "anxiete", "anxiété", "angoisse", "panique", "peur"])) {
    return pick([
      "Le stress peut être difficile à gérer. Essaie cet exercice : inspire pendant 4 s, retiens 4 s, expire 4 s. 🌬️",
      "On va ralentir ensemble. Pose une main sur ton ventre, sens-le se gonfler quand tu inspires doucement. 🌿",
      "L'anxiété ne fait pas de toi quelqu'un de faible. Veux-tu qu'on essaie un exercice d'ancrage 5-4-3-2-1 ?",
    ]);
  }

  if (
    matches(lower, [
      "je vais bien", "ça va bien", "ca va bien", "tout va bien", "super", "content", "heureux",
      "heureuse", "joie", "joyeux", "joyeuse",
    ])
  ) {
    return pick([
      "C'est merveilleux ! 🌸 Profitons-en : qu'est-ce qui te rend heureux·se aujourd'hui ?",
      "Ça fait du bien à lire. 💜 Qu'est-ce qui a changé pour toi récemment ?",
      "Savourer ces moments est précieux. Veux-tu l'écrire quelque part pour le relire plus tard ?",
    ]);
  }

  if (matches(lower, ["écrire", "ecrire", "note", "journal", "ecris", "écris"])) {
    return pick([
      "Écrire est un excellent moyen de prendre soin de soi. ✍️\n\nUne idée : décris un souvenir qui te fait sourire.",
      "Très belle intention. 📝 Que dirais-tu de commencer par une seule phrase, sans te juger ?",
      "Superbe ! Quel sujet te trotte le plus en tête aujourd'hui ?",
    ]);
  }

  if (matches(lower, ["respiration", "respirer", "souffle"])) {
    return "Parfait. 🌬️\n\nInstalle-toi confortablement. On va faire une cohérence cardiaque :\n\n• Inspire 5 secondes par le nez\n• Expire 5 secondes par la bouche\n• Répète pendant 2 minutes\n\nJe suis là. Dis-moi quand tu as fini.";
  }

  if (matches(lower, ["merci"])) {
    return pick(["Avec plaisir. 💜 Je suis là quand tu en as besoin.", "C'est gentil. 🌸 Prends soin de toi."]);
  }

  if (matches(lower, ["bonjour", "salut", "coucou", "hello", "hey"])) {
    return pick(["Bonjour. 🌸 Comment te sens-tu aujourd'hui ?", "Salut ! 💜 Qu'est-ce qui t'amène vers moi ?"]);
  }

  return pick([
    "Merci de partager ça avec moi. 💜\n\nN'hésite pas à me dire ce que tu ressens, je suis là pour t'écouter.",
    "Je t'écoute. Peux-tu me raconter un peu plus ?",
    "Ce que tu traverses compte. 💜 Qu'est-ce qui serait le plus aidant pour toi là, maintenant ?",
  ]);
}
