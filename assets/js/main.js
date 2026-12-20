/* Nonagni David portfolio · main.js
   English lives in the HTML; the French copy is the FR dictionary below.
   This file never listens to scroll events. Its own motion uses IntersectionObserver and CSS;
   the scroll scenes come from AOS and GSAP ScrollTrigger, served from assets/vendor and loaded
   after the page, only when the visitor has not asked for reduced motion. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Copy ───────────────────────────────────────────────── */
  const PHRASES = {
    en: ['retrieval assistants.', 'recommendation systems.', 'n8n automations.', 'data pipelines.', 'fast websites.'],
    fr: ['des assistants RAG.', 'des systèmes de recommandation.', 'des automatisations n8n.', 'des pipelines de données.', 'des sites web rapides.'],
  };

  const FR = {
    skip: 'Aller au contenu',
    loading: 'Chargement',
    brandLabel: 'Nonagni David, retour en haut',
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    navLabel: 'Principale',
    navWork: 'Projets',
    navExpertise: 'Expertise',
    navAbout: 'À propos',
    navContact: 'Contact',
    navCta: 'Me contacter',

    heroRole: 'Ingénieur IA/ML',
    heroTitle: 'Concevoir des systèmes. Automatiser le travail.',
    heroLeadPrefix: 'Je conçois ',
    heroPrimary: 'Me contacter',
    heroSecondary: 'Voir mes projets',

    introLabel: 'Présentation',
    statement: "Je conçois des systèmes d'IA et des automatisations qui retirent le travail répétitif des mains des équipes : des assistants qui répondent à partir de vos propres documents, des modèles mesurés face à des références solides, des workflows qui mènent une tâche de l'entrée au résultat final, et les sites web qui mettent le tout entre les mains des gens.",

    expertiseEyebrow: 'Expertise',
    expertiseTitle: 'Mes domaines.',
    exp1Title: 'Applications LLM et recherche augmentée (RAG)',
    exp1Text: "Des assistants qui répondent à partir d'un ensemble de documents défini au lieu de deviner. Je découpe et vectorise les sources, je les stocke dans une base vectorielle et je branche un modèle qui répond à partir de ce qu'il a retrouvé, derrière un chat web ou un bot Telegram.",
    exp1Link: "Voir l'assistant de veille",
    exp2Title: 'Machine learning et recommandation',
    exp2Text: "Des modèles qui classent, catégorisent et prédisent, évalués sur des données mises de côté avant qu'on s'y fie. Je soigne les parties ingrates : des découpages propres, des références difficiles à battre, et le dire quand un modèle ne les bat pas.",
    exp2Link: "Voir l'étude de recommandation",
    exp3Title: 'Automatisation de workflows',
    exp3Text: "Des pipelines qui mènent une tâche récurrente de l'entrée au résultat final, pour que personne n'ait à recopier des données d'un onglet à l'autre. Un webhook ou un dossier en entrée, des agents IA au milieu, un document, un fichier ou un message en sortie.",
    exp3Link: "Voir l'automatisation ERP",
    exp4Title: 'Données et web',
    exp4Text: "Nettoyage, analyse et tableaux de bord d'un côté ; des sites rapides et responsive de l'autre. L'essentiel de mon travail web est écrit à la main en HTML, SCSS et JavaScript, pensé pour charger vite et bien se lire sur téléphone.",
    exp4Link: 'Voir les sites web',

    workEyebrow: 'Projets',
    workTitle: 'Projets choisis.',
    workLead: "De vrais projets, avec ce qui a marché et ce qui n'a pas marché. Les concepts et propositions qui n'ont jamais été commandés sont indiqués comme tels.",
    groupAi: 'IA, données et automatisation',
    groupWeb: 'Sites web',
    readCase: "Lire l'étude de cas",
    tagResearch: 'Recherche',
    tagPrototype: 'Prototype',
    tagOpenSource: 'Open source',
    tagCompany: 'Projet en entreprise',
    tagPersonal: 'Projet personnel',
    statusImplemented: 'Implémenté',
    statusPublishedWorkflow: 'Workflow publié',
    anonymousNote: "L'identité du projet et les données de l'entreprise sont confidentielles. Les illustrations présentent l'implémentation technique.",

    ragAvif: 'assets/img/work/strategic-rag-fr-800.avif 800w, assets/img/work/strategic-rag-fr-1600.avif 1600w',
    ragSrc: 'assets/img/work/strategic-rag-fr-800.webp',
    ragWebp: 'assets/img/work/strategic-rag-fr-800.webp 800w, assets/img/work/strategic-rag-fr-1600.webp 1600w',
    ragAlt: "Schéma d'architecture montrant l'indexation des sources, la recherche hybride et les réponses sourcées",
    ragMetric: 'signaux de recherche, lexical et vectoriel',
    ragTitle: 'Assistant de veille stratégique',
    ragSub: 'Un système RAG qui recherche les articles collectés, reclasse les preuves et produit des réponses et rapports sourcés avec des modèles hébergés localement.',
    ragRole: 'Ingénierie RAG et intégration de modèles',
    ragContext: "Une plateforme de veille stratégique collecte des articles de sources externes. Les analystes doivent pouvoir interroger ces contenus, retrouver les preuves pertinentes et produire des rapports rattachant chaque affirmation à ses sources.",
    ragB1: "Un pipeline d'ingestion et d'indexation qui découpe les articles en segments, calcule les embeddings Qwen3 via un service de modèles FastAPI local et les stocke dans PostgreSQL avec pgvector.",
    ragB2: 'Une recherche hybride, lexicale et vectorielle, suivie d’un reclassement adapté au métier qui sélectionne les preuves transmises au modèle de génération.',
    ragB3: 'Un pipeline de réponse avec Gemma qui fournit les références des sources et réutilise les preuves retrouvées pour produire des rapports PDF détaillés.',
    ragFigure: "La couche de recherche combine les contenus indexés et la question de l'utilisateur, reclasse les résultats, puis transmet à Gemma le contexte et les références des sources.",
    ragOutcome: "Le module implémenté relie la collecte d'articles, la recherche hybride et l'inférence locale à une interface de chat stratégique. Il conserve les sources des requêtes pour assurer la traçabilité. L'accent est mis sur la génération fondée sur les preuves et la reproductibilité de la recherche.",

    crawlerAvif: 'assets/img/work/intelligence-crawler-fr-800.avif 800w, assets/img/work/intelligence-crawler-fr-1600.avif 1600w',
    crawlerSrc: 'assets/img/work/intelligence-crawler-fr-800.webp',
    crawlerWebp: 'assets/img/work/intelligence-crawler-fr-800.webp 800w, assets/img/work/intelligence-crawler-fr-1600.webp 1600w',
    crawlerAlt: "Schéma du pipeline de données montrant la collecte d'articles, l'enrichissement NLP et la déduplication",
    crawlerMetric: 'familles de sources, des flux RSS aux réseaux sociaux',
    crawlerTitle: 'Crawler intelligent et enrichissement de données',
    crawlerSub: 'Un pipeline Python qui collecte des articles de sources multiples, élimine les doublons et extrait entités, thèmes et sentiments pour la veille stratégique.',
    crawlerRole: 'Ingénierie des pipelines de données et du NLP',
    crawlerContext: "La veille stratégique dépend de la collecte d'informations récentes issues de sources variées. Ces données hétérogènes peuvent contenir des articles en double, des métadonnées incomplètes et des contenus de qualité inégale.",
    crawlerB1: 'Des collecteurs pour flux RSS, API d’actualité, pages web ciblées et sources sociales, avec Python, Scrapy et une extraction par navigateur selon les besoins.',
    crawlerB2: 'Une couche de traitement pour filtrer les doublons, évaluer la fraîcheur et la qualité, extraire les entités nommées, les thèmes, les sentiments et les métadonnées géographiques.',
    crawlerB3: 'Une intégration par API qui transmet les contenus collectés à la plateforme de veille, avec des contrôles de santé et un suivi des performances des crawlers.',
    crawlerFigure: 'Les collecteurs sont découplés du traitement NLP. Plusieurs formats de sources peuvent ainsi produire des données enrichies et dédupliquées pour la même API.',
    crawlerOutcome: "Un service de collecte modulaire qui fournit des articles enrichis à la plateforme de veille stratégique. Le dépôt comprend des vérifications de l'intégration API, de l'état du service, des délais d'exécution et de la recherche multilingue.",

    erpAvif: 'assets/img/work/business-erp-fr-800.avif 800w, assets/img/work/business-erp-fr-1600.avif 1600w',
    erpSrc: 'assets/img/work/business-erp-fr-800.webp',
    erpWebp: 'assets/img/work/business-erp-fr-800.webp 800w, assets/img/work/business-erp-fr-1600.webp 1600w',
    erpAlt: "Schéma d'architecture des workflows IA reliant les entrées, la validation humaine et un ERP",
    erpMetric: 'critères de recette CRM conformes en développement',
    erpTitle: "Automatisation des processus métier par l'IA",
    erpSub: "Une intégration ERP événementielle qui qualifie les prospects, génère des documents, surveille les projets et prépare les actions contrôlées d'un assistant.",
    erpRole: 'Intégration ERP, automatisation et IA',
    erpStatus: 'Workflows principaux implémentés, assistant en préproduction',
    erpContext: "Une entreprise de services doit coordonner les demandes commerciales, les propositions, les contrats et le suivi des projets dans un ERP partagé. Les tâches récurrentes de gestion documentaire et de CRM peuvent être déclenchées par des événements structurés et assistées par l'IA.",
    erpB1: 'Des workflows n8n reliés à Odoo pour qualifier les prospects, préparer les documents commerciaux et surveiller les projets, avec des sorties IA structurées.',
    erpB2: "Un socle commun pour les appels à l'IA, le suivi des coûts, la reprise des événements et les alertes d'exploitation.",
    erpB3: 'Un assistant conversationnel Telegram qui respecte les droits d’accès aux documents et exige une confirmation explicite avant les actions d’écriture proposées.',
    erpFigure: "Les formulaires, documents et messages déclenchent des workflows n8n qui relient le traitement IA à Odoo, avec une validation humaine des actions proposées par l'assistant.",
    erpOutcome: "La recette CRM en développement a relevé 24 critères conformes et deux critères supplémentaires à valider par une personne. L'assistant dispose de vérifications hors ligne et de premiers essais en préproduction. Sa recette complète en conditions réelles reste à réaliser.",

    jobsAvif: 'assets/img/work/job-alerts-fr-800.avif 800w, assets/img/work/job-alerts-fr-1600.avif 1600w',
    jobsSrc: 'assets/img/work/job-alerts-fr-800.webp',
    jobsWebp: 'assets/img/work/job-alerts-fr-800.webp 800w, assets/img/work/job-alerts-fr-1600.webp 1600w',
    jobsAlt: "Graphique comparant les scores F1 de Qwen et GLiNER sur neuf CV fictifs, et pipeline d'alertes emploi",
    jobsScore: '88,2 %',
    jobsMetric: 'de score F1 pour l’extraction de faits de CV avec un modèle local',
    jobsTitle: 'Alertes emploi intelligentes',
    jobsSub: "Une automatisation personnelle qui collecte des offres, les rapproche de profils modifiables extraits de CV et envoie les alertes pertinentes sur Telegram.",
    jobsStatus: 'Déployé, collecte et livraison activées',
    jobsContext: "Les offres d'emploi publiées dans les chaînes WhatsApp passent facilement inaperçues. Je voulais un service capable de collecter les nouvelles annonces, de les rapprocher de profils de recherche individuels et d'alerter les personnes concernées.",
    jobsB1: 'Une collecte planifiée toutes les 15 minutes, avec points de reprise persistants, déduplication et reprises indépendantes des envois.',
    jobsB2: "Un formulaire privé qui extrait localement des informations structurées d'un CV et permet à la personne de corriger son profil. Le CV d'origine est supprimé après extraction.",
    jobsB3: 'Un benchmark comparant Qwen3.5 0.8B et GLiNER2.5 sur neuf CV fictifs, en français, en anglais et bilingues, suivi d’un pipeline de rapprochement et de livraison sur Telegram.',
    jobsFigure: "À gauche, les scores F1 d'extraction comparés sur neuf CV fictifs. À droite, les profils extraits alimentent le pipeline de rapprochement et d'alertes.",
    jobsOutcome: "Sur le corpus fictif, Qwen a atteint 88,2 % de F1 contre 78,4 % pour GLiNER, avec une latence CPU médiane de 12,07 s contre 0,69 s. Qwen a correctement retrouvé 11 des 13 fiches d'expérience professionnelle complètes. Le modèle le plus précis a été choisi pour l'extraction des profils, et la collecte planifiée et la livraison ont été activées en décembre 2026.",
    jobsNote: 'Le graphique présente les résultats du benchmark sur les CV fictifs. Aucun CV personnel ni contenu réel des chaînes emploi n’est affiché.',

    socialAvif: 'assets/img/work/social-publishing-fr-800.avif 800w, assets/img/work/social-publishing-fr-1600.avif 1600w',
    socialSrc: 'assets/img/work/social-publishing-fr-800.webp',
    socialWebp: 'assets/img/work/social-publishing-fr-800.webp 800w, assets/img/work/social-publishing-fr-1600.webp 1600w',
    socialAlt: 'Schéma du workflow de publication avec calendrier, génération de brouillons, validation et publication sur Facebook et LinkedIn',
    socialMetric: 'workflows de développement pour la publication planifiée',
    socialTitle: "Publication sur les réseaux sociaux assistée par l'IA",
    socialSub: 'Un workflow éditorial pour générer textes et visuels, obtenir une validation humaine et planifier les publications sur deux réseaux sociaux.',
    socialRole: "Ingénierie des workflows et gestion de l'état d'exécution",
    socialContext: "Préparer et publier des posts à partir d'un calendrier éditorial nécessite du contenu, des visuels, une validation et une planification fiable. Les révisions et les échecs partiels doivent être récupérables sans publier deux fois le même post.",
    socialB1: 'Sept workflows n8n initiaux, ensuite regroupés en un seul, qui préparent un texte en français et un visuel, demandent la validation d’une révision enregistrée et planifient les contenus approuvés.',
    socialB2: 'Un modèle PostgreSQL persistant des tâches et des révisions, avec des liens de validation à durée limitée et une nouvelle approbation après régénération.',
    socialB3: 'Des résultats de publication distincts pour Facebook et LinkedIn, avec reprise des mises à jour du calendrier et des notifications.',
    socialFigure: 'Le calendrier éditorial déclenche la génération des brouillons. Toute révision repasse par la validation avant la publication planifiée et la livraison.',
    socialCanvasAlt: 'Capture du véritable workflow n8n consolidé, avec neuf étapes identifiées par des couleurs et leurs connexions',
    socialCanvasCaption: 'Le workflow n8n consolidé, organisé en neuf étapes, du routage du calendrier à la validation, à la publication et aux états terminaux.',
    socialBranchAlt: "Capture de la branche n8n de génération d'images avec les chemins de génération ou de réutilisation, de calcul d'empreinte et de préparation du visuel",
    socialBranchCaption: "Vue détaillée de la branche image dans n8n. Le workflow génère un visuel ou réutilise un fichier privé existant, calcule son empreinte et associe ses métadonnées à la publication.",
    viewScreenshot: 'Voir la capture en grand',
    socialOutcome: "Un test de concurrence local a relevé 20 tâches prises en charge par deux workers sans doublon. Le workflow consolidé est désormais publié dans n8n, avec des évolutions dans le brouillon de l'éditeur. La publication réelle de bout en bout reste à vérifier.",

    recsysAlt: "Page du tableau de bord de l'étude montrant l'audit des résultats du modèle hybride",
    recsysMetric: "des lectures portent sur des articles de moins d'un jour",
    recsysTitle: 'Recommandation hybride pour une plateforme de contenu en entreprise',
    recsysSub: "Cinq approches comparées sur 72 312 interactions réelles. La plus simple l'a emporté, et l'audit explique pourquoi.",
    langappMetric: 'lignes de questions-réponses construites à la main',
    langappTitle: "LangApp, un assistant d'apprentissage du duala et du bassa",
    langappSub: 'Un chatbot à recherche augmentée qui répond aux questions sur deux langues camerounaises à partir d’un petit corpus soigné.',
    invoiceMetric: 'champs lus sur chaque image : date, fournisseur, montant',
    invoiceTitle: 'Classeur de factures',
    invoiceSub: 'Déposez des photos de factures dans un dossier. Gemini lit chacune, l’outil la renomme et la classe, puis rédige un rapport de dépenses.',

    statusLive: 'En ligne',
    statusConcept: 'Concept',
    statusProposal: 'Proposition',
    codeOnGithub: 'Code sur GitHub',
    flashartAlt: "Page d'accueil de Flashart : Flashart Digital Studio",
    flashartText: 'Site pour une agence créative à Douala : 50 pages, dont 14 pages de projets, écrites en HTML et SCSS avec Bootstrap, des carrousels Swiper et un formulaire de contact en PHP.',
    exploraAlt: "Page d'accueil d'Explora SARL : des fondations sûres pour des projets durables",
    exploraText: "Site pour un bureau d'études géotechniques, conçu dans Figma et construit en site statique rapide : accueil, services, à propos et contact.",
    messagerAlt: 'Page concept du Messager : un message culinaire pour vos sens',
    messagerText: "Proposition de refonte pour un restaurant de Douala : une page avec l'histoire, le menu, une galerie, les salons privés et les réservations, réalisée avec Tailwind et GSAP.",
    okukoAlt: 'Page concept Okuko : 100 % camer',
    okukoText: "Site concept pour une marque de fast-food camerounaise : une seule page affirmée avec l'histoire, le menu et les réservations, réalisée avec Tailwind et GSAP.",
    nskAlt: 'Page de la proposition NSK Service : construire avec rigueur, livrer avec excellence',
    nskText: 'Proposition de site pour une entreprise de construction et de rénovation, en français et en anglais, avec services, projets et demande de devis. Présentée, non commandée.',

    chqEyebrow: 'Communauté',
    chqRole: 'Co-fondateur et CTO',
    chqLead: 'CodingHQ est une communauté tech et un studio web à Douala. Nous aidons les développeurs à se préparer au monde professionnel grâce à des bootcamps, des meetups, du mentorat et une conférence annuelle.',
    chqText: "Je l'ai co-fondée et je dirige la partie technique, des projets clients du studio au mentorat des développeurs de la communauté.",
    ccText: "CodeConnect est notre conférence d'ingénierie logicielle, et je fais partie de l'équipe qui l'organise. La quatrième édition s'est tenue les 28 et 29 novembre 2026 au Krystal Palace à Douala, sur le thème Engineering Done Right : une journée de conférences, puis une journée Builders Connect.",
    stat1: 'Éditions de CodeConnect',
    stat2: 'Participants en 2025, contre 70 à la première édition',
    stat3: "Inscriptions pour l'édition 2026",
    photosLabel: 'Photos de CodeConnect 2026',
    ccQuestionAlt: 'Une participante debout pose une question dans la grande salle comble de CodeConnect 2026',
    ccTeamAlt: "L'équipe d'organisation en t-shirt CodeConnect qui célèbre la fin de la soirée",
    ccBuildersAlt: 'Des participants qui travaillent un problème en petits groupes pendant Builders Connect',
    ccCrowdAlt: 'Photo de groupe des participants devant le Krystal Palace à Douala',

    aboutEyebrow: 'À propos',
    aboutTitle: 'À propos.',
    portraitAlt: 'Portrait de Nonagni David',
    about1: "Je suis David Nonagni, ingénieur IA/ML basé à Douala, au Cameroun. Je conçois des assistants à recherche augmentée, des modèles de recommandation et de classification, des automatisations, et les interfaces web qui les entourent.",
    about2: "J'aime les problèmes où les données doivent être nettoyées avant qu'on puisse leur faire confiance, et où la réponse honnête est parfois que la référence la plus simple l'emporte. Je préfère livrer un petit système qui fonctionne et qui est documenté plutôt qu'une démo qui ne marche qu'une fois.",
    about3: "En dehors des projets clients, je co-dirige CodingHQ. Je lis aussi de la vulgarisation scientifique, je joue au basket et j'écoute énormément de musique.",
    factBase: 'Basé à',
    factLang: 'Langues',
    factLangValue: 'Français (langue maternelle), anglais (courant)',
    factFocus: 'Spécialités',
    factFocusValue: 'RAG, recommandation, automatisation, données',
    factOpen: 'Ouvert à',
    factOpenValue: "Projets d'IA, d'automatisation et de données",

    processEyebrow: 'Méthode',
    processTitle: 'Ma méthode.',
    step1: 'Comprendre',
    step1Text: "On part de la façon dont le travail se fait aujourd'hui : qui le fait, avec quels outils, où vivent les données et à quoi ressemble un bon résultat. Je le consigne dans un court cahier des charges pour qu'on s'accorde sur le problème avant de construire quoi que ce soit.",
    step2: 'Préparer',
    step2Text: "Je choisis l'approche la plus simple capable de répondre au besoin, je précise ce qu'elle ne fera pas et je fixe une référence à battre. Pour un projet d'IA, cela veut dire décider dès le départ comment les résultats seront mesurés.",
    step3: 'Construire',
    step3Text: 'Je construis par petites étapes et je partage tôt des versions qui fonctionnent, sur de vrais exemples plutôt que sur des slides, pour que les problèmes apparaissent tant qu’ils coûtent peu à corriger.',
    step4: 'Transmettre',
    step4Text: "Des tests sur des cas réels, une documentation courte et une prise en main avec les personnes qui vont l'utiliser. Vous gardez le code, les comptes et le savoir-faire.",

    stackEyebrow: 'Outils',
    stackLead: 'Les outils avec lesquels je travaille, regroupés par usage.',
    stackAi: 'IA et machine learning',
    stackData: 'Données',
    stackAuto: 'Automatisation et back-end',
    stackWeb: 'Web',
    stackMobile: 'Mobile',
    stackTools: 'Design et outils du quotidien',
    telegramBots: 'Bots Telegram',

    faqTitle: 'Questions.',
    faqLead: 'Une autre question ?',
    faqAsk: 'Posez-la-moi directement.',
    q1: 'Sur quels types de projets travaillez-vous ?',
    a1: "Des assistants IA qui répondent à partir de vos propres documents, des modèles de recommandation et de classification, des automatisations qui suppriment les étapes répétitives, de l'analyse de données et des tableaux de bord, et des sites web. Si des données doivent devenir une décision ou un document fini, c'est sans doute un bon point de départ.",
    q2: 'Travaillez-vous à distance ?',
    a2: 'Oui. Je suis basé à Douala, au Cameroun (UTC+1), et je travaille sur place comme à distance.',
    q3: 'Dans quelles langues travaillez-vous ?',
    a3: 'Français et anglais, à l’oral comme dans les livrables : interfaces, documentation et rapports.',
    q4: 'Comment démarre un projet ?',
    a4: "Par un message qui décrit la tâche et les données concernées. Je réponds par des questions, puis par un court cahier des charges écrit : périmètre, approche, mesure des résultats et calendrier. Rien n'est construit avant qu'on se soit mis d'accord dessus.",
    q5: 'Puis-je voir le code ?',
    a5: "Les dépôts publics sont liés sur chaque projet. Les autres sont privés parce qu'ils appartiennent à un client ou contiennent des données qui ne peuvent pas être partagées ; je peux vous les présenter lors d'un appel.",

    contactTitle: 'Parlons-en.',
    contactLead: 'Dites-moi sur quoi vous travaillez, ce qui vous ralentit et où se trouvent les données.',
    footerNav: 'Sur cette page',
    footerElsewhere: 'Ailleurs',
    backToTop: 'Retour en haut ↑',

    close: 'Fermer',
    pipeline: 'Pipeline',
    metaRole: 'Rôle',
    metaData: 'Données',
    metaStatus: 'Statut',
    hContext: 'Contexte',
    hBuilt: 'Ce que j’ai construit',
    hOutcome: 'Résultat',
    privateRepo: 'Le code est dans un dépôt privé. Je peux vous le présenter lors d’un appel.',
    soloRole: 'Tout, en solo',

    recsysRole: 'Données, modèles, évaluation, tableau de bord',
    recsysData: 'CI&T DeskDrop : 3 122 articles, 72 312 interactions, 1 895 utilisateurs',
    recsysContext: "Une plateforme de contenu interne doit suggérer des articles aux employés. Pour étudier le problème sur des comportements réels, j'ai utilisé DeskDrop, un jeu de données public qui couvre un an de partage et de lecture d'articles dans une entreprise.",
    recsysB1: 'Un audit et un nettoyage des données : événements en double ou contradictoires, contenus supprimés, et un découpage temporel entraînement, validation et test.',
    recsysB2: "Cinq systèmes de recommandation sur les mêmes candidats : une référence chronologique, du filtrage collaboratif (ALS), du filtrage par contenu avec des embeddings SBERT et FAISS, et deux hybrides à pondération fixe et apprise.",
    recsysB3: 'Des expériences suivies dans MLflow, la logique dans un package Python couvert par 52 tests, un service FastAPI et un tableau de bord Streamlit qui rejoue chaque résultat.',
    recsysCorpusAlt: "Graphiques du tableau de bord : les lectures se concentrent sur les articles très récents, et le catalogue se renouvelle plus vite que les utilisateurs",
    recsysCaption: 'La page corpus du tableau de bord : la plupart des lectures ont lieu dans la journée qui suit la publication.',
    recsysOutcome1: "La première comparaison donnait les hybrides gagnants. L'audit a montré que les modèles ne classaient pas les mêmes candidats, et que le gain venait d'un artefact de normalisation. Une fois le protocole corrigé et les hypothèses pré-enregistrées, la récence est arrivée en tête.",
    recsysOutcome2: "Les données l'expliquent : 61,9 % des interactions portent sur un article de moins de 24 heures, et 89,5 % des cibles du test sont des articles jamais vus à l'entraînement, si bien que les signaux collaboratifs n'ont jamais le temps de se former. Un gain mesuré en validation ne s'est pas non plus répliqué sur le jeu de test mis de côté, et c'est exactement pour cela qu'il l'avait été.",

    langappRole: 'En solo : données, pipeline, bots',
    langappStatus: 'Prototype fonctionnel, en pause',
    langappContext: "Le duala et le bassa ont très peu de ressources numériques, et les chatbots généralistes répondent mal aux questions à leur sujet. Je voulais voir jusqu'où la recherche augmentée pouvait aller avec un petit corpus constitué à la main.",
    langappF1: 'Des paires de questions-réponses en duala et en bassa, plus un lexique anglais-bassa',
    langappF2: 'Découpées en blocs de 1 000 caractères avec 200 caractères de chevauchement',
    langappF3: 'Vectorisées avec mistral-embed et stockées dans Chroma',
    langappF4: 'Les 10 blocs les plus proches vont à un modèle Mistral, qui répond à partir d’eux',
    langappF5: 'Servi dans un chat web Flask et un bot Telegram',
    langappBuilt: "Le corpus compte environ 3 100 lignes, générées et nettoyées avec de petits scripts Python. Le pipeline vit dans Langflow, et les deux interfaces appellent le même flux : le bot et le chat web se comportent donc toujours de la même façon.",
    langappOutcome: "Un prototype fonctionnel qui répond à partir de son corpus dans les deux interfaces. Il est en pause pour l'instant ; la prochaine étape est un jeu de données plus large construit à partir de dictionnaires.",
    langappAlt: "Le chat web de LangApp, sous le nom Project Luma, en attente d'une question",
    langappCaption: 'La page du chat web. Elle envoie chaque question au flux Langflow via son API.',

    invoiceContext: "La comptabilité commence par une pile de factures et de reçus sans ordre particulier, photographiés ou scannés, avec des noms de fichiers qui ne disent rien.",
    invoiceF1: 'Les images de factures arrivent dans un dossier d’entrée',
    invoiceF2: 'Gemini lit chaque image avec un prompt structuré',
    invoiceF3: 'La date, le fournisseur et le montant sont extraits',
    invoiceF4: 'Le fichier est renommé date_fournisseur_montant et déplacé dans le dossier traité',
    invoiceF5: 'Un rapport de dépenses CSV est produit pour tout le lot',
    invoiceBuilt: "Le même module central alimente une application Streamlit, pour traiter un lot et télécharger le rapport, et un script en ligne de commande pour le même travail.",
    invoiceOutcome: 'Un petit outil complet qui transforme un dossier d’images en archive triée et en tableur. Le code est public.',

    metaPages: 'Pages',
    flashartTitle: 'Flashart, un site de 50 pages pour une agence créative',
    flashartRole: 'Intégration, contenus et SEO technique',
    flashartPages: '50, dont 14 pages de projets',
    flashartContext: "Flashart est une agence de création et de communication à Douala qui travaille l'image de marque, la vidéo, le web et le marketing. Elle avait besoin d'un seul site pour présenter chacun de ses services et un large portfolio de projets.",
    flashartB1: "Une page pour chaque service de l'agence, plus les pages d'accueil, à propos, équipe, blog et contact.",
    flashartB2: '14 pages de projets, et une grille qui les filtre par type de travail : création, production, tech et marketing.',
    flashartB3: 'Un blog qui charge ses articles depuis un fichier JSON, et un formulaire de contact en PHP qui vérifie chaque champ et explique ce qui manque.',
    flashartB4: 'Du SEO technique : un titre et une description sur chaque page, un sitemap et un fichier robots, et le HTTPS avec des URL propres configurés dans le .htaccess.',
    flashartGridAlt: 'La grille de projets de Flashart : des filtres création, production, tech et marketing au-dessus des cartes de projets',
    flashartCaption: 'La grille de projets de la version 2025, avec ses filtres par type de travail.',
    flashartOutcome: "Le site a été mis en ligne sur flashart-agency.com en juillet 2025. Cette adresse affiche aujourd'hui un nouveau design : les images ci-dessus viennent de ma version 2025.",

    exploraTitle: 'Explora SARL, de Figma au site statique',
    exploraRole: 'Design et intégration',
    exploraPages: '4 : accueil, services, à propos, contact',
    exploraContext: "Explora est un bureau d'études géotechniques au Cameroun. Il réalise des études de sol, teste les matériaux de construction et contrôle la qualité sur les chantiers, et il lui fallait un site qui explique ces services à ses clients.",
    exploraBuilt1: "J'ai d'abord dessiné les quatre pages dans Figma : accueil, services, à propos et contact.",
    exploraBuilt2: "Je les ai ensuite construites en site statique, en HTML, CSS et JavaScript sans framework, pour que les pages se chargent vite et soient faciles à héberger. Le site a aussi un sitemap, un fichier robots et sa propre page d'erreur.",
    exploraFigmaAlt: 'Les quatre maquettes de pages Explora côte à côte : accueil, services, à propos et contact',
    exploraCaption: 'Les quatre maquettes dans Figma. De gauche à droite : accueil, services, à propos et contact.',
    exploraOutcome: 'Le site est en ligne sur explorasarl.com.',

    messagerTitle: 'Le Messager, une proposition de refonte pour un restaurant',
    messagerContext: "Le Messager est un restaurant de Douala. J'ai réalisé ce concept en une page pour montrer à quoi pourrait ressembler une refonte de son site.",
    messagerBuilt: "Une page avec l'histoire du restaurant, un menu réparti en entrées, plats, desserts et cocktails, les salons privés, une galerie et les réservations. On peut passer du français à l'anglais, et GSAP anime l'écran de chargement et le défilement.",
    messagerMenuAlt: 'La section menu du Messager : des plats avec photos et prix en FCFA sur un fond bleu profond',
    messagerCaption: 'La section menu, avec un onglet pour chaque service.',
    messagerOutcome: 'Une page concept, pas un site commandé. Le code est public.',

    okukoTitle: 'Okuko, un site concept pour une marque de fast-food',
    okukoContext: "Okuko est un concept de marque de fast-food camerounaise : une page affirmée qui raconte l'histoire et mène vite au menu.",
    okukoBuilt: "Le menu se filtre par catégorie (plats, accompagnements et boissons), et chaque plat peut aller dans un panier de commande. La page a aussi un formulaire de réservation, un sélecteur français et anglais, un bandeau défilant et des animations GSAP au défilement. Le panier et les formulaires fonctionnent seulement dans le navigateur et n'envoient rien.",
    okukoMenuAlt: "Le menu d'Okuko : des cartes de plats avec photos et prix en FCFA sous les filtres de catégorie",
    okukoCaption: 'Le menu, filtré par catégorie, avec un bouton d’ajout sur chaque plat.',
    okukoOutcome: 'Un site concept, pas un site commandé. Le code est public.',

    nskTitle: 'NSK Service, une proposition de site',
    nskPages: '5 : accueil, services, projets, à propos, contact',
    nskContext: "NSK Service est une entreprise de construction, de suivi de chantier et de rénovation au Cameroun. J'ai préparé une proposition pour son nouveau site.",
    nskBuilt: 'Cinq pages : accueil, services, projets, à propos et contact, avec une demande de devis. Chaque page existe en français et en anglais.',
    nskCaption: "La page d'accueil de la proposition.",
    nskOutcome: "Présenté à l'entreprise, mais pas commandé.",
    invoiceAlt: 'Le tableau de bord du classeur de factures : une boîte d’entrée vide, trois factures archivées et la date, le fournisseur et le montant lus sur chacune',
    invoiceCaption: 'Le tableau de bord Streamlit après un passage sur trois factures d’exemple : la boîte d’entrée est vide et le rapport liste ce que Gemini a lu.',
  };

  /* The English copy is read from the page once, so switching back restores it exactly. */
  const EN = {};
  const textNodes = [...document.querySelectorAll('[data-i18n]')];
  const attrNodes = [...document.querySelectorAll('[data-i18n-attr]')];
  textNodes.forEach(el => { EN[el.dataset.i18n] ??= el.textContent; });
  const attrPairs = el => el.dataset.i18nAttr.split(';').map(p => p.split(':'));
  attrNodes.forEach(el => attrPairs(el).forEach(([attr, key]) => { EN[key] ??= el.getAttribute(attr); }));
  EN.menuClose = 'Close menu';

  let lang = 'en';
  const t = key => (lang === 'fr' ? FR[key] : EN[key]) ?? EN[key];

  /* ── Typewriter ─────────────────────────────────────────── */
  const tw = document.querySelector('[data-typewriter]');
  let twTimer, twIndex = 0, twChar = 0, twDeleting = false;
  function typewriter() {
    const list = PHRASES[lang];
    const phrase = list[twIndex % list.length];
    twChar += twDeleting ? -1 : 1;
    tw.textContent = phrase.slice(0, twChar);
    let delay = twDeleting ? 42 : 72;
    if (!twDeleting && twChar === phrase.length) { delay = 1800; twDeleting = true; }
    else if (twDeleting && twChar === 0) { twDeleting = false; twIndex++; delay = 420; }
    twTimer = setTimeout(typewriter, delay);
  }
  function restartTypewriter() {
    if (!tw) return;
    clearTimeout(twTimer);
    twIndex = 0; twChar = 0; twDeleting = false;
    if (reduceMotion) { tw.textContent = PHRASES[lang][0]; return; }
    tw.textContent = '';
    typewriter();
  }

  /* ── Language ───────────────────────────────────────────── */
  function setLang(next) {
    lang = next;
    root.lang = lang;
    /* Only touch what changes, so loading in English does not re-lay out the whole page */
    textNodes.forEach(el => { const v = t(el.dataset.i18n); if (el.textContent !== v) el.textContent = v; });
    attrNodes.forEach(el => attrPairs(el).forEach(([attr, key]) => { const v = t(key); if (el.getAttribute(attr) !== v) el.setAttribute(attr, v); }));
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => {
      btn.textContent = lang === 'en' ? 'FR' : 'EN';
      btn.lang = lang === 'en' ? 'fr' : 'en';
      btn.setAttribute('aria-label', lang === 'en' ? 'FR, passer en français' : 'EN, switch to English');
    });
    syncMenuLabel();
    restartTypewriter();
    /* French runs longer than English: scroll scenes re-measure their trigger points */
    window.ScrollTrigger?.refresh();
    window.AOS?.refresh();
    try { localStorage.setItem('preferredLang', lang); } catch (e) {}
    try {
      const url = new URL(location.href);
      if (url.searchParams.get('lang') !== lang) { url.searchParams.set('lang', lang); history.replaceState(null, '', url); }
    } catch (e) {}
  }
  function initialLang() {
    try {
      const param = new URLSearchParams(location.search).get('lang');
      if (param === 'fr' || param === 'en') return param;
      const saved = localStorage.getItem('preferredLang');
      if (saved === 'fr' || saved === 'en') return saved;
      return (navigator.language || '').startsWith('en') ? 'en' : 'fr';
    } catch (e) { return 'fr'; }
  }
  document.querySelectorAll('[data-lang-toggle]').forEach(btn =>
    btn.addEventListener('click', () => setLang(lang === 'en' ? 'fr' : 'en')));

  /* ── Preloader: once per session ────────────────────────── */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    if (root.classList.contains('no-loader')) { preloader.remove(); return; }
    const cube = document.getElementById('cube'), lid = document.getElementById('lid'), base = document.getElementById('base');
    const LID = [
      [[-3,3,3],[-3,-3,3],[3,-3,3],[3,3,3],[-3,3,3],[-3,3,1],[-3,-3,1],[3,-3,1],[3,-3,3]],
      [[3,1,3],[-3,1,3],[-3,1,1]], [[3,-1,3],[-3,-1,3],[-3,-1,1]], [[-3,-3,3],[-3,-3,1]],
      [[-1,-3,1],[-1,-3,3],[-1,3,3]], [[1,-3,1],[1,-3,3],[1,3,3]],
    ];
    const BASE = [
      [[-3,3,1],[3,3,1],[3,-3,1],[-3,-3,1],[-3,3,1],[-3,3,-3],[-3,-3,-3],[3,-3,-3],[3,-3,1]],
      [[1,-3,-3],[1,-3,1],[1,1,1],[-3,1,1],[-3,1,-3]], [[-1,-3,-3],[-1,-3,1],[-1,-1,1],[-3,-1,1],[-3,-1,-3]],
      [[-3,-3,-3],[-3,-3,1]], [[-3,3,-1],[-3,-3,-1],[3,-3,-1]],
    ];
    const u = 4;
    const project = (groups, a) => groups.map(g => g.map(([x, y, z]) => [
      (x * Math.cos(a) - y * Math.sin(a)) * u + 30,
      (x * -Math.sin(a) - y * Math.cos(a) - z * Math.SQRT2) * u / Math.sqrt(3) + 30,
    ]));
    const toPath = c => 'M' + JSON.stringify(c).replace(/]],\[\[/g, 'M').replace(/],\[/g, 'L').slice(3, -3);
    const easing = x => (2 - Math.cos(Math.PI * x)) % 2 * Math.PI / 4;
    let time = 0, running = true;
    (function tick() {
      if (!running) return;
      time = (time + 1 / 30) % 3;
      cube.style.transform = `rotate(${Math.floor(time) * 120}deg)`;
      lid.setAttribute('d', toPath(project(LID, easing(time))));
      requestAnimationFrame(tick);
    })();
    base.setAttribute('d', toPath(project(BASE, Math.PI / 4)));
    setTimeout(() => {
      running = false;
      try { sessionStorage.setItem('ndLoaded', '1'); } catch (e) {}
      preloader.style.transition = 'opacity 360ms ease';
      preloader.style.opacity = '0';
      preloader.style.pointerEvents = 'none';
      setTimeout(() => preloader.remove(), 380);
    }, 150);
  }

  /* ── Hero pointer spotlight ─────────────────────────────── */
  function initSpotlight() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    let frame = 0, x = 0, y = 0;
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mouse-x', `${x - r.left}px`);
        hero.style.setProperty('--mouse-y', `${y - r.top}px`);
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      hero.style.setProperty('--mouse-x', '-999px');
      hero.style.setProperty('--mouse-y', '-999px');
    });
  }

  /* ── Header state, mobile menu, active link ─────────────── */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const main = document.getElementById('main');
  const navLinks = [...document.querySelectorAll('.site-nav a')];
  let topSentinel = null;

  function syncMenuLabel() {
    if (toggle) toggle.setAttribute('aria-label', t(header.classList.contains('is-open') ? 'menuClose' : 'menuOpen'));
  }
  function setMenu(open, { focus = true } = {}) {
    header.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    main.inert = open;
    document.querySelectorAll('dialog').forEach(d => { d.inert = open; });
    syncMenuLabel();
    if (open && focus) navLinks[0]?.focus();
    if (!open && focus) toggle.focus();
  }

  function initHeader() {
    const hero = document.querySelector('.hero');
    /* at-top: the page has not moved; on-hero: the header still overlaps the hero */
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:12px;pointer-events:none';
    document.body.prepend(sentinel);
    topSentinel = sentinel;
    new IntersectionObserver(([e]) => header.classList.toggle('at-top', e.isIntersecting)).observe(sentinel);
    if (hero) {
      new IntersectionObserver(([e]) => header.classList.toggle('on-hero', e.isIntersecting),
        { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
    }

    if (toggle) {
      toggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
      header.querySelector('.site-menu').addEventListener('click', e => {
        if (e.target.closest('a')) setMenu(false, { focus: false });
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && header.classList.contains('is-open')) setMenu(false);
      });
      matchMedia('(min-width: 1081px)').addEventListener('change', e => {
        if (e.matches && header.classList.contains('is-open')) setMenu(false, { focus: false });
      });
    }

    /* The link of the section crossing the middle band of the viewport is active */
    const byId = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const sections = [...byId.keys()].map(id => document.getElementById(id)).filter(Boolean);
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => {
          const on = a === byId.get(e.target.id);
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ── Case-study dialogs ─────────────────────────────────── */
  function initDialogs() {
    document.querySelectorAll('[data-dialog]').forEach(btn => {
      const dialog = document.getElementById(btn.dataset.dialog);
      if (!dialog || typeof dialog.showModal !== 'function') return;
      btn.addEventListener('click', () => { dialog.showModal(); dialog.scrollTop = 0; });
    });
    document.querySelectorAll('dialog').forEach(dialog => {
      dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
      /* A click on the backdrop lands on the dialog element itself */
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    });
    /* Links pointing at a case (#work-recsys) open it too */
    document.querySelectorAll('a[href^="#work-"]').forEach(a => a.addEventListener('click', () => {
      const card = document.querySelector(a.getAttribute('href'));
      const opener = card?.querySelector('[data-dialog]');
      if (opener) setTimeout(() => opener.focus({ preventScroll: true }), 600);
    }));
  }

  /* ── Counters ───────────────────────────────────────────── */
  function initCounters() {
    if (reduceMotion) return;
    const seen = new WeakSet();
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      /* The first report is the starting state: a number already on screen stays put */
      const first = !seen.has(e.target);
      seen.add(e.target);
      if (first && e.isIntersecting) { io.unobserve(e.target); return; }
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, end = Number(el.dataset.count), start = performance.now(), dur = 1400;
      el.textContent = '0';
      (function step(now) {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(start);
    }), { threshold: 0.6 });
    /* The final value stays in the HTML until the count starts, so it is never stuck at 0 */
    document.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  }

  /* ── Scroll motion: AOS and GSAP ─────────────────────────── */
  /* Elements marked data-aos in the HTML fade in through AOS. GSAP ScrollTrigger runs the scenes
     AOS cannot: masked titles, screenshot wipes, the process progress bar, the contact band.
     Both libraries are self-hosted and fetched once the page has loaded, so they never delay the
     first paint. With reduced motion nothing is fetched, and the page is complete without them. */
  const VENDOR = 'assets/vendor/';
  const breathe = () => new Promise(r => setTimeout(r, 0));
  const fetchAsset = (tag, attrs) => new Promise((resolve, reject) => {
    const el = Object.assign(document.createElement(tag), attrs, { onload: resolve, onerror: reject });
    document.head.append(el);
  });

  function initMotion() {
    if (reduceMotion || !topSentinel) return;
    let started = false;
    const start = async () => {
      try {
        await fetchAsset('script', { src: VENDOR + 'aos.min.js' });
        await fetchAsset('script', { src: VENDOR + 'gsap.min.js' });
        await fetchAsset('script', { src: VENDOR + 'ScrollTrigger.min.js' });
      } catch (e) { return; }
      /* The setup pauses between steps (breathe), so a tap made meanwhile is answered at once */
      /* Real section heights first, so trigger points are measured against the final layout */
      root.classList.add('cv-all');
      const vh = innerHeight;
      const onScreen = el => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0; };
      /* Whatever is already on screen has been seen: it is not hidden again to be revealed */
      document.querySelectorAll('[data-aos]').forEach(el => { if (onScreen(el)) el.removeAttribute('data-aos'); });
      try { await fetchAsset('link', { rel: 'stylesheet', href: VENDOR + 'aos.min.css' }); } catch (e) { return; }
      root.classList.add('motion-on');
      window.AOS.init({ once: true, duration: 700, easing: 'ease-out-cubic', offset: 40 });
      await breathe();
      initScenes(onScreen);
    };
    /* Everything animated sits below the hero, so the libraries are fetched when the visitor first
       scrolls (the header sentinel leaves the viewport), or at once on a page opened mid-way. A
       visitor who only reads the hero never downloads them. */
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      start();
    });
    io.observe(topSentinel);
  }

  async function initScenes(onScreen) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    const ease = 'power3.out';
    const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true });
    /* One job per element. Each scene measures the page when it is created, which adds up to most
       of a second on a slow phone, so the jobs run nearest-first in slices of about 40ms with a
       pause between slices: a tap is never kept waiting. An element the reader reaches before its
       job has run is already on screen by then and simply stays as it is. An element above the
       viewport (after a deep link to #contact, say) has been passed, so it gets no reveal either:
       creating a one-shot trigger that is already past makes ScrollTrigger 3.15 kill it in the
       middle of a refresh, which throws. */
    const jobs = [];
    const reached = el => onScreen(el) || el.getBoundingClientRect().bottom <= 0;
    const add = (sel, scene, always = false) => document.querySelectorAll(sel).forEach(el =>
      jobs.push({ top: el.getBoundingClientRect().top, run: () => { if (always || !reached(el)) scene(el); } }));

    /* Section titles rise out of a mask, the way the name does in the hero */
    add('.section-head h2, .contact h2', h => gsap.fromTo(h, { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 35 }, {
      clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 1, ease, scrollTrigger: once(h.parentElement, 'top 88%'),
      onComplete: () => gsap.set(h, { clearProps: 'clipPath,transform' }),
    }));

    /* Screenshots open from the bottom edge of their mat and settle into place */
    add('.case-media picture, .site-media picture', pic => {
      const img = pic.querySelector('img');
      gsap.timeline({ scrollTrigger: once(pic.parentElement), onComplete: () => gsap.set([pic, img], { clearProps: 'clipPath,transform' }) })
        .fromTo(pic, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.out' }, 0)
        .fromTo(img, { yPercent: 14 }, { yPercent: 0, duration: 1.3, ease }, 0);
    });

    /* The orange marker over each group of work draws itself */
    add('.group-title', el => gsap.fromTo(el, { '--bar': 0 }, { '--bar': 1, duration: 1.1, ease, scrollTrigger: once(el) }));

    /* Process: the bar follows the reader through the four steps and lights each number */
    add('.steps', steps => {
      const items = [...steps.children];
      const light = p => items.forEach((li, i) => li.classList.toggle('is-lit', p > i / items.length));
      gsap.fromTo(steps, { '--progress': 0 }, {
        '--progress': 1, ease: 'none',
        scrollTrigger: { trigger: steps, start: 'top 80%', end: 'bottom 55%', scrub: 0.6,
          onUpdate: self => light(self.progress), onRefresh: self => light(self.progress) },
      });
    }, true);

    /* Each group of tools arrives as one staggered line */
    add('.tool-grid', grid => gsap.fromTo(grid.children, { opacity: 0, y: 14 }, {
      opacity: 1, y: 0, duration: 0.5, ease, stagger: 0.035, scrollTrigger: once(grid, 'top 92%'),
      onComplete() { gsap.set(this.targets(), { clearProps: 'opacity,transform' }); },
    }));

    /* Photos drift a little inside their frames */
    add('.photo-strip img, .portrait img', img => gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: img.closest('li, .portrait'), start: 'top bottom', end: 'bottom top', scrub: true },
    }), true);

    /* The contact band fills up from the bottom as it comes into view */
    add('#contact', contact => gsap.fromTo(contact, { '--wipe': 0 }, {
      '--wipe': 1, ease: 'none', scrollTrigger: { trigger: contact, start: 'top bottom', end: 'top 40%', scrub: 0.5 },
    }));

    /* The footer wordmark climbs into place */
    add('.site-footer', footer => gsap.fromTo(footer.querySelectorAll('.footer-wordmark span'), { yPercent: 70 }, {
      yPercent: 0, ease: 'none', stagger: 0.12,
      scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    }), true);

    jobs.sort((x, y) => Math.abs(x.top) - Math.abs(y.top));
    let slice = performance.now();
    for (const job of jobs) {
      job.run();
      if (performance.now() - slice > 40) { await breathe(); slice = performance.now(); }
    }
    root.classList.add('scenes-on');
  }

  /* ── In-page links ───────────────────────────────────────── */
  /* Sections skip layout until they come near the viewport (content-visibility in main.css). An
     anchor jump needs real heights, so the first one lays out the whole page before scrolling. */
  function initAnchors() {
    const layoutAll = () => root.classList.add('cv-all');
    if (location.hash.length > 1) layoutAll();
    document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) layoutAll(); }, true);
  }

  /* ── Boot ───────────────────────────────────────────────── */
  initAnchors();
  initPreloader();
  initSpotlight();
  initHeader();
  initDialogs();
  initCounters();
  setLang(initialLang());
  initMotion();
})();
