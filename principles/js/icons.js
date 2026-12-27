window.PrinciplesApp = window.PrinciplesApp || {};

((App) => {
  "use strict";

  const ICONS = {
    moon: {
      label: "Sleep",
      paths: [{ d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }]
    },
    smartphone: {
      label: "Digital",
      paths: [
        { tag: "rect", width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2" },
        { d: "M12 18h.01" }
      ]
    },
    book: {
      label: "Journal",
      paths: [
        { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" },
        { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" }
      ]
    },
    users: {
      label: "People",
      paths: [
        { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" },
        { tag: "circle", cx: "9", cy: "7", r: "4" },
        { d: "M22 21v-2a4 4 0 0 0-3-3.87" },
        { d: "M16 3.13a4 4 0 0 1 0 7.75" }
      ]
    },
    gamepad: {
      label: "Games",
      paths: [
        { d: "M6 12h4" },
        { d: "M8 10v4" },
        { d: "M15 13h.01" },
        { d: "M18 11h.01" },
        { tag: "rect", width: "20", height: "12", x: "2", y: "6", rx: "2" }
      ]
    },
    tv: {
      label: "Media",
      paths: [
        { tag: "rect", width: "20", height: "15", x: "2", y: "7", rx: "2", ry: "2" },
        { d: "m17 2-5 5-5-5" }
      ]
    },
    music: {
      label: "Music",
      paths: [
        { d: "M9 18V5l12-2v13" },
        { tag: "circle", cx: "6", cy: "18", r: "3" },
        { tag: "circle", cx: "18", cy: "16", r: "3" }
      ]
    },
    globe: {
      label: "Language",
      paths: [
        { tag: "circle", cx: "12", cy: "12", r: "10" },
        { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" },
        { d: "M2 12h20" }
      ]
    },
    laptop: {
      label: "Work",
      paths: [
        { d: "M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" }
      ]
    },
    utensils: {
      label: "Nutrition",
      paths: [
        { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" },
        { d: "M7 2v20" },
        { d: "M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" }
      ]
    },
    sparkles: {
      label: "Mindset",
      paths: [
        { d: "m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" }
      ]
    },
    sun: {
      label: "Weekend",
      paths: [
        { tag: "circle", cx: "12", cy: "12", r: "4" },
        { d: "M12 2v2" },
        { d: "M12 20v2" },
        { d: "m4.93 4.93 1.41 1.41" },
        { d: "m17.66 17.66 1.41 1.41" },
        { d: "M2 12h2" },
        { d: "M20 12h2" },
        { d: "m6.34 17.66-1.41 1.41" },
        { d: "m19.07 4.93-1.41 1.41" }
      ]
    },
    bookmark: {
      label: "Plan",
      paths: [
        { d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" }
      ]
    },
    compass: {
      label: "Principles",
      paths: [
        { tag: "circle", cx: "12", cy: "12", r: "10" },
        { tag: "polygon", points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" }
      ]
    },
    heart: {
      label: "Health",
      paths: [
        { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" }
      ]
    },
    target: {
      label: "Goals",
      paths: [
        { tag: "circle", cx: "12", cy: "12", r: "10" },
        { tag: "circle", cx: "12", cy: "12", r: "6" },
        { tag: "circle", cx: "12", cy: "12", r: "2" }
      ]
    }
  };

  const TONES = {
    sky: { label: "Sky", bg: "#E6F2FA", fg: "#256D9B" },
    violet: { label: "Violet", bg: "#EFEAFB", fg: "#6D48B2" },
    peach: { label: "Peach", bg: "#FCECE3", fg: "#C95A25" },
    mint: { label: "Mint", bg: "#E3F5EB", fg: "#277E52" },
    indigo: { label: "Indigo", bg: "#E8ECFB", fg: "#3F58B5" },
    amber: { label: "Amber", bg: "#FDF3DE", fg: "#B57315" },
    rose: { label: "Rose", bg: "#FCE9F0", fg: "#BD3E6D" },
    teal: { label: "Teal", bg: "#E2F5F4", fg: "#1E7B78" }
  };

  const DEFAULT_MATCHERS = [
    { match: /sleep|🌙/i, icon: "moon", tone: "indigo" },
    { match: /instagram|phone|📱/i, icon: "smartphone", tone: "rose" },
    { match: /journal|diary|📝/i, icon: "book", tone: "peach" },
    { match: /friend|people|👫/i, icon: "users", tone: "sky" },
    { match: /game|play|🎮/i, icon: "gamepad", tone: "violet" },
    { match: /show|watch|tv|📺/i, icon: "tv", tone: "amber" },
    { match: /music|song|🎵/i, icon: "music", tone: "teal" },
    { match: /english|language|🇬🇧/i, icon: "globe", tone: "sky" },
    { match: /office|work|💻/i, icon: "laptop", tone: "indigo" },
    { match: /eat|food|🍬/i, icon: "utensils", tone: "mint" },
    { match: /general|mind|🧠/i, icon: "sparkles", tone: "violet" },
    { match: /saturday|sunday|weekend|🏃/i, icon: "sun", tone: "amber" },
    { match: /pending|plan|📌/i, icon: "bookmark", tone: "peach" }
  ];

  const TONE_KEYS = Object.keys(TONES);

  /** Strip leading numbering (e.g., "01. ") and legacy decorative trailing emojis for sleek display. */
  function formatTopicDisplayTitle(title) {
    return title
      .replace(/^\d{1,2}\.\s+/, "")
      .replace(/\s*(?:🌙|📱|📝|👫|🎮|📺|🎵|🇬🇧|💻|🍬|🧠|🏃|📌)\s*$/u, "")
      .trim();
  }

  function resolveTopicAppearance(topic, index = 0) {
    if (topic.icon && ICONS[topic.icon] && topic.tone && TONES[topic.tone]) {
      return {
        iconKey: topic.icon,
        toneKey: topic.tone,
        icon: ICONS[topic.icon],
        tone: TONES[topic.tone]
      };
    }

    const title = topic.title || "";
    for (const entry of DEFAULT_MATCHERS) {
      if (entry.match.test(title)) {
        const iconKey = topic.icon && ICONS[topic.icon] ? topic.icon : entry.icon;
        const toneKey = topic.tone && TONES[topic.tone] ? topic.tone : entry.tone;
        return {
          iconKey,
          toneKey,
          icon: ICONS[iconKey],
          tone: TONES[toneKey]
        };
      }
    }

    const fallbackIconKey = topic.icon && ICONS[topic.icon] ? topic.icon : "compass";
    const fallbackToneKey =
      topic.tone && TONES[topic.tone] ? topic.tone : TONE_KEYS[index % TONE_KEYS.length];

    return {
      iconKey: fallbackIconKey,
      toneKey: fallbackToneKey,
      icon: ICONS[fallbackIconKey],
      tone: TONES[fallbackToneKey]
    };
  }

  App.icons = {
    ICONS,
    TONES,
    formatTopicDisplayTitle,
    resolveTopicAppearance
  };
})(window.PrinciplesApp);
