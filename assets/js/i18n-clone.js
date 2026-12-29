/**
 * Extra copy for the AI clone chat: conversations, commands and example conversations.
 * Load after i18n.js and before main.js.
 */
(function () {
  const packs = typeof window !== "undefined" && window.SAMA_I18N;
  if (!packs) return;

  Object.assign(packs.en, {
    clone_side_aria: "Conversations and pages",
    clone_side_open: "Show the side panel",
    clone_side_close: "Hide the side panel",
    clone_new: "New conversation",
    clone_search: "Search the site",
    clone_group_mine: "Conversations",
    clone_group_examples: "Examples",
    clone_commands: "Commands",
    clone_commands_aria: "Ready-made questions",
    clone_cmd_path: "/background",
    clone_cmd_projects: "/projects",
    clone_cmd_skills: "/skills",
    clone_cmd_contact: "/contact",
    clone_thought: "Thought for {seconds} s",
    clone_stop: "Stop the answer",
    clone_stopped: "Answer stopped.",
    clone_retry: "Try again",
    clone_disclaimer: "I am Samandari's AI clone. I can make mistakes, check important information.",
    clone_example_note: "Example conversation. Ask your question to continue it.",
    clone_ex_projects_title: "Your current projects",
    clone_ex_projects_q1: "What projects are you working on?",
    clone_ex_projects_a1:
      "Three projects matter most to me right now:\n\n" +
      "- **Ijwi ry'Ikirundi AI**: an open speech dataset for Kirundi, a language spoken by more than 12 million people.\n" +
      "- **Velora**: a free productivity and wellness app that works offline, built with `Flutter` and `Hive`.\n" +
      "- **E-Sama**: shop management and point of sale for businesses in Burundi.\n\n" +
      "Everything is on the [Projects](projects.html) page.",
    clone_ex_projects_q2: "Why Kirundi?",
    clone_ex_projects_a2:
      "Because no AI-ready dataset existed for it. Without data, machines simply do not see the people who speak it.\n\n" +
      "So I built a contribution platform where anyone can add sentences and audio, and the result is published on Hugging Face.",
    clone_ex_path_title: "From hospital to code",
    clone_ex_path_q1: "How did you go from medicine to software?",
    clone_ex_path_a1:
      "I spent more than 20 months in emergency medicine rotations across Burundi. Triaging patients with limited resources taught me to think in systems and to decide under pressure.\n\n" +
      "I kept those habits in software: **reliability first**, always plan for failure, and never assume perfect conditions.",
    clone_ex_path_q2: "And today?",
    clone_ex_path_a2:
      "I am an AI engineer. I founded **Ijwi ry'Ikirundi AI**, and I work on AI initiatives at Asyst Resources in Bujumbura.\n\n" +
      "The full timeline is on the [Resume](resume.html) page.",
    clone_ex_work_title: "Working with you",
    clone_ex_work_q1: "What can you build for me?",
    clone_ex_work_a1:
      "Mostly three kinds of work:\n\n" +
      "- **AI agents**: teams of agents that make decisions and act on their own.\n" +
      "- **RAG and backend**: assistants that answer from your documents, on a solid API.\n" +
      "- **Mobile apps**: Flutter apps, with or without AI inside.\n\n" +
      "The details are on the [Services](services.html) page.",
    clone_ex_work_q2: "How do we start?",
    clone_ex_work_a2:
      "Write to me from the [Contact](contact.html) page and tell me what you need in a few lines. The real Samandari reads those messages himself."
  });

  Object.assign(packs.fr, {
    clone_side_aria: "Conversations et pages",
    clone_side_open: "Afficher le panneau",
    clone_side_close: "Masquer le panneau",
    clone_new: "Nouvelle conversation",
    clone_search: "Rechercher sur le site",
    clone_group_mine: "Conversations",
    clone_group_examples: "Exemples",
    clone_commands: "Commandes",
    clone_commands_aria: "Questions prêtes",
    clone_cmd_path: "/parcours",
    clone_cmd_projects: "/projets",
    clone_cmd_skills: "/competences",
    clone_cmd_contact: "/contact",
    clone_thought: "A réfléchi {seconds} s",
    clone_stop: "Arrêter la réponse",
    clone_stopped: "Réponse arrêtée.",
    clone_retry: "Réessayer",
    clone_disclaimer: "Je suis le clone IA de Samandari. Je peux me tromper, vérifiez les infos importantes.",
    clone_example_note: "Conversation d'exemple. Posez votre question pour la continuer.",
    clone_ex_projects_title: "Tes projets en ce moment",
    clone_ex_projects_q1: "Sur quels projets travailles-tu ?",
    clone_ex_projects_a1:
      "En ce moment, trois projets comptent le plus pour moi :\n\n" +
      "- **Ijwi ry'Ikirundi AI** : un jeu de données vocal ouvert pour le kirundi, une langue parlée par plus de 12 millions de personnes.\n" +
      "- **Velora** : une application gratuite de productivité et de bien-être, qui marche sans internet. Faite avec `Flutter` et `Hive`.\n" +
      "- **E-Sama** : la gestion de boutique et le point de vente pour les commerces du Burundi.\n\n" +
      "Tout est sur la page [Projets](projects.html).",
    clone_ex_projects_q2: "Pourquoi le kirundi ?",
    clone_ex_projects_a2:
      "Parce qu'aucun jeu de données prêt pour l'IA n'existait pour cette langue. Sans données, les machines ne voient pas les gens qui la parlent.\n\n" +
      "J'ai donc créé une plateforme où chacun peut ajouter des phrases et de l'audio. Le résultat est publié sur Hugging Face.",
    clone_ex_path_title: "De l'hôpital au code",
    clone_ex_path_q1: "Comment es-tu passé de la médecine au code ?",
    clone_ex_path_a1:
      "J'ai passé plus de 20 mois en rotations de médecine d'urgence au Burundi. Trier des patients avec peu de moyens m'a appris à penser en systèmes et à décider sous pression.\n\n" +
      "J'ai gardé ces réflexes dans le logiciel : **la fiabilité d'abord**, toujours prévoir les pannes, et ne jamais supposer des conditions parfaites.",
    clone_ex_path_q2: "Et aujourd'hui ?",
    clone_ex_path_a2:
      "Je suis ingénieur IA. J'ai fondé **Ijwi ry'Ikirundi AI**, et je travaille sur des projets d'IA chez Asyst Resources à Bujumbura.\n\n" +
      "Toutes les étapes sont sur la page [Parcours](resume.html).",
    clone_ex_work_title: "Travailler avec toi",
    clone_ex_work_q1: "Que peux-tu construire pour moi ?",
    clone_ex_work_a1:
      "Surtout trois sortes de travaux :\n\n" +
      "- **Des agents IA** : des équipes d'agents qui prennent des décisions et agissent seuls.\n" +
      "- **Du RAG et du backend** : des assistants qui répondent à partir de vos documents, sur une API solide.\n" +
      "- **Des applications mobiles** : en Flutter, avec ou sans IA.\n\n" +
      "Le détail est sur la page [Services](services.html).",
    clone_ex_work_q2: "Comment on commence ?",
    clone_ex_work_a2:
      "Écrivez-moi depuis la page [Contact](contact.html) et dites-moi en quelques lignes ce qu'il vous faut. C'est le vrai Samandari qui lit ces messages."
  });
})();
