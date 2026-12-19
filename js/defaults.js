window.PrinciplesApp = window.PrinciplesApp || {};

((App) => {
  "use strict";

  const DEFAULT_PRINCIPLES = [
    {
      id: "t11",
      title: "General Principle",
      icon: "sparkles",
      tone: "violet",
      subtopics: [
        {
          id: "s11_1",
          title: "11.1 Scheduling",
          items: [
            { id: "i11_1", text: "If you do not have a schedule, plan when and how to create one." },
            { id: "i11_1_upd", text: "Scheduling is not created yet—think about it." }
          ]
        },
        {
          id: "s11_2",
          title: "11.2 Daily Mindset",
          items: [
            { id: "i11_2", text: "Take an intentional break, even when thoughts are present." },
            { id: "i11_3", text: "Do one small good thing instead of wasting time." },
            { id: "i11_4", text: "Discomfort event with the thought. (Meaning needs clarification.)" },
            { id: "i11_5", text: "Be confident, disciplined, and consistent." },
            { id: "i_mxlhpxzg_3b1f", text: "Practice slow Interest Things to do" },
            { id: "i11_2_heart", text: "Earn the strength to ask for what your heart wants." }
          ]
        },
        {
          id: "s11_3",
          title: "11.3 Convince Yourself",
          items: [
            { id: "i11_6", text: "If you feel like breaking any principle, first convince yourself not to do it." }
          ]
        },
        {
          id: "s11_4",
          title: "11.4 Self-Awareness",
          items: [
            { id: "i11_7", text: "Observe your own behaviour." },
            { id: "i11_8", text: "Try to find solutions to problems." },
            { id: "i11_9", text: "Put those solutions into action." },
            { id: "i11_10", text: "Stay self-aware and conscious of whatever you are doing." }
          ]
        },
        {
          id: "s11_5",
          title: "11.5 If I Feel Bad",
          items: [
            { id: "i11_11", text: "If something goes wrong and your mind starts overthinking, do not use Instagram." },
            { id: "i11_12", text: "You can play games." },
            { id: "i11_13", text: "You can do planning." },
            { id: "i11_14", text: "You can read." },
            { id: "i11_15", text: "Avoid Instagram." },
            { id: "i11_16", text: "You can eat something." }
          ]
        }
      ]
    },
    {
      id: "t1",
      title: "Sleeping Principle",
      icon: "moon",
      tone: "indigo",
      subtopics: [
        {
          id: "s1_1",
          title: "1.1 Core Sleep Rules",
          items: [
            { id: "i1_1", text: "Going to sleep by 10:30 PM is ideal." },
            { id: "i1_2", text: "While falling asleep, focus on your breathing." },
            { id: "i1_3", text: "You must go to sleep by 11:00 PM." },
            { id: "i1_4", text: "If you have to use your phone, watch only an anime episode." },
            { id: "i1_temp_break", text: "Temp break on fixed bedtime: sleep when you feel sleepy (waking up at 5:00 AM next day will handle the cycle)." }
          ]
        },
        {
          id: "s1_3",
          title: "1.3 If I Wake Up in the Middle of the Night",
          items: [
            { id: "i1_11", text: "First, try to fall asleep again for around 1 hour. Later, reduce this waiting time to 30 minutes." },
            { id: "i1_12", text: "After that, choose something from your task list or planning list." },
            { id: "i1_13", text: "You can read, plan, brainstorm, or work on pending tasks." },
            { id: "i_mxidct8p_3qx7", text: "I think I can read book let's buy one" },
            { id: "i1_14_work", text: "If I wake up in the middle of the night, start working directly." }
          ]
        }
      ]
    },
    {
      id: "t2",
      title: "Instagram Principle",
      icon: "smartphone",
      tone: "rose",
      subtopics: [
        {
          id: "s2_1",
          title: "2.1 Mindful Usage",
          items: [
            { id: "i2_1", text: "Whenever you want to use Instagram, first decide what you will do immediately after using it." },
            { id: "i2_2", text: "Avoid scrolling through Reels." },
            { id: "i2_3", text: "If you are using Instagram anyway, focus on stories or think about posting photos." }
          ]
        }
      ]
    },
    {
      id: "t3",
      title: "Daily Journal Principle",
      icon: "book",
      tone: "peach",
      subtopics: [
        {
          id: "s3_1",
          title: "3.1 Morning Journal",
          items: [
            { id: "i3_1", text: "After waking up, check yesterday's journal." },
            { id: "i3_2", text: "Review what you decided to do yesterday and how much of it you actually followed." },
            { id: "i3_3", text: "After reviewing it, plan your entire day." }
          ]
        },
        {
          id: "s3_2",
          title: "3.2 Evening Journal",
          items: [
            { id: "i3_4", text: "After returning from the office, write your journal for the day." },
            { id: "i3_5", text: "Analyze how much time you used productively and how much time you wasted." },
            { id: "i3_6", text: "Note down the things you need to avoid." },
            { id: "i3_7", text: "If you cannot write your journal immediately because of an important and unavoidable task, complete the journal right after that task." },
            { id: "i3_8", text: "Do not use Instagram, watch videos, or play games before completing your journal." }
          ]
        },
        {
          id: "s_mxo626ir_21xe",
          title: "3.3 Daily Routine (About Notes or Journal)",
          items: [
            { id: "i_mxo62ozr_gjvl", text: "Office ke issue sone se pahle tak khatam ho jaaye" },
            { id: "i_mxo63fpj_jbby", text: "And journal bhi khatam ho jaani chahiye" }
          ]
        }
      ]
    },
    {
      id: "t4",
      title: "Friends Principle",
      icon: "users",
      tone: "sky",
      subtopics: [
        {
          id: "s4_1",
          title: "4.1 Hariom",
          items: [
            { id: "i4_1", text: "Do not avoid him." },
            { id: "i4_2", text: "Avoid unnecessary calls." },
            { id: "i4_3", text: "Talk to him whenever there is a genuine need." }
          ]
        },
        {
          id: "s4_2",
          title: "4.2 Yash",
          items: [
            { id: "i4_4", text: "If he calls, try to avoid the call." },
            { id: "i4_5", text: "Decide whether to talk based on the situation and the need." }
          ]
        },
        {
          id: "s4_3",
          title: "4.3 General Rules",
          items: [
            { id: "i4_6", text: "After going out with friends, review your pending work." },
            { id: "i4_7", text: "Then decide whether to take a break or continue working." },
            { id: "i4_8", text: "If you are already working on something, first note how much you have completed. Analyze your progress and decide what to do next." }
          ]
        }
      ]
    },
    {
      id: "t5",
      title: "Game Principle",
      icon: "gamepad",
      tone: "violet",
      subtopics: [
        {
          id: "s5_1",
          title: "5.1 Gameplay Rules & Goals",
          items: [
            { id: "i5_1", text: "You can play the racing game after returning from the office and completing your Daily Journal." },
            { id: "i5_2", text: "Decide the goals you want to achieve in the game." },
            { id: "i5_3", text: "Play the game competitively." },
            { id: "i5_4", text: "Set proper goals for your gameplay." },
            { id: "i5_5", text: "Deciding when to set goals and plan your gameplay is still pending. You can also do this in the morning." },
            { id: "i5_6", text: "Focus on clearing events in the game." }
          ]
        }
      ]
    },
    {
      id: "t6",
      title: "Show Principle",
      icon: "tv",
      tone: "amber",
      subtopics: [
        {
          id: "s6_1",
          title: "6.1 Current Status",
          items: [
            { id: "i6_1", text: "There are no specific principles for watching shows right now." },
            { id: "i6_2", text: "This is not important at the moment." },
            { id: "i6_3_onepiece", text: "I can watch One Piece after returning from the office and do my journaling while watching it." }
          ]
        },
        {
          id: "s1_2",
          title: "6.2 Bigg Boss",
          items: [
            { id: "i1_5", text: "You can watch it during dinner, around 9:00–9:30 PM." },
            { id: "i1_6", text: "Take a maximum of 20–30 minutes to eat." },
            { id: "i1_7", text: "After 9:30 PM, sit down and focus on your work." },
            { id: "i1_8", text: "You can take a 10-minute break in between." },
            { id: "i1_9", text: "After 10:30 PM, watch Bigg Boss only if you really feel like watching it." },
            { id: "i1_10", text: "If the episode is not finished by 11:00 PM, continue watching it the next day." }
          ]
        }
      ]
    },
    {
      id: "t7",
      title: "Music Principle",
      icon: "music",
      tone: "teal",
      subtopics: [
        {
          id: "s7_1",
          title: "7.1 Listening & Playlist",
          items: [
            { id: "i7_1", text: "You can listen to songs after eating." },
            { id: "i7_2", text: "Start creating your own list of songs." },
            { id: "i7_3", text: "Maintain your playlist." }
          ]
        }
      ]
    },
    {
      id: "t8",
      title: "English Practice Principle",
      icon: "globe",
      tone: "sky",
      subtopics: [
        {
          id: "s8_1",
          title: "8.1 Speaking Practice",
          items: [
            { id: "i8_1", text: "Whenever you are about to speak in Hindi, pause and try switching to English." },
            { id: "i8_2", text: "Start conversations in English." },
            { id: "i8_3", text: "You can also use English during the conversation." },
            { id: "i8_4", text: "Try to end conversations in English as well." },
            { id: "i8_5", text: "Do not force yourself right now. Improve gradually." },
            { id: "i8_6", text: "Practice English daily—even if you just do something small or read, make sure to do it." }
          ]
        }
      ]
    },
    {
      id: "t9",
      title: "Office Principle",
      icon: "laptop",
      tone: "indigo",
      subtopics: [
        {
          id: "s9_1",
          title: "9.1 Work, Learning & Communication",
          items: [
            { id: "i9_1", text: "Note down how you can improve the way you work." },
            { id: "i9_2", text: "If you need to ask Sir something or discuss something with him, and you have enough time, first think about how you would say it in English. Then go and talk to him." },
            { id: "i9_3", text: "Note down how you can optimize your work." },
            { id: "i9_4", text: "Keep track of what you learn at the office." },
            { id: "i9_5", text: "Speak only in English with Mridul." },
            { id: "i9_6", text: "Improve your English communication skills." },
            { id: "i9_7", text: "Decide which personal tasks you need to complete alongside your office work." },
            { id: "i9_8", text: "Identify your personal tasks and make sure you complete at least the important ones." },
            { id: "i_mxihpwub_n5cp", text: "I can watch YouTube video as well side by side" }
          ]
        }
      ]
    },
    {
      id: "t10",
      title: "Eating Principle",
      icon: "utensils",
      tone: "mint",
      subtopics: [
        {
          id: "s10_1",
          title: "10.1 Treats & Smoke-Free Savings",
          items: [
            { id: "i10_1", text: "Bring something to eat on Saturday or Sunday." },
            { id: "i10_2", text: "Do not smoke. Save the money you would spend on cigarettes and use it to buy something to eat on the weekend." },
            { id: "i10_3", text: "You can have chewing gum daily." },
            { id: "i10_4", text: "You can have ₹1 toffees, but spend a maximum of ₹5." }
          ]
        }
      ]
    },
    {
      id: "t12",
      title: "Saturday–Sunday Plan",
      icon: "sun",
      tone: "amber",
      subtopics: [
        {
          id: "s12_1",
          title: "12.1 Weekend Routine",
          items: [
            { id: "i12_1", text: "Wake up at 4:00 or 5:00 AM." },
            { id: "i12_2", text: "Go running and exercise." },
            { id: "i12_3", text: "Do general planning." },
            { id: "i12_4", text: "Work." },
            { id: "i12_5", text: "Decide the remaining schedule later." },
            { id: "i12_7_shwetabh", text: "Watch Shwetabh's course videos." }
          ]
        },
        {
          id: "s12_2",
          title: "12.2 Weekend Sleep Schedule",
          items: [
            { id: "i12_6", text: "Sleep timings can be flexible on weekends. If needed, you can also sleep around noon." }
          ]
        }
      ]
    },
    {
      id: "t13",
      title: "Pending Planning",
      icon: "bookmark",
      tone: "peach",
      subtopics: [
        {
          id: "s13_1",
          title: "13.1 Items to Finalize",
          items: [
            { id: "i13_1", text: "Decide the goals for the game." },
            { id: "i13_2", text: "Decide when to plan your gameplay." },
            { id: "i13_3", text: "Define the six important things." },
            { id: "i13_4", text: "Create the remaining Saturday–Sunday schedule." },
            { id: "i13_5", text: "Organize the daily schedule properly." },
            { id: "i13_6_sched", text: "Create a dedicated scheduling section to write the schedule and link these principles there as well." }
          ]
        },
        {
          id: "s_mxshw5cr_jhdh",
          title: "Reel use krne ka principle",
          items: []
        },
        {
          id: "s_mxshwf3k_ifse",
          title: "Shaant baithne ka principle",
          items: []
        },
        {
          id: "s_mxsidzr0_m4tz",
          title: "Linear ke sab ke ese rules expectations banaye ja sakte hai jo ki yaad rahenge",
          items: []
        },
        {
          id: "s_mxuj7ikn_jr6c",
          title: "Earn The strength to ask for what your heart wants",
          items: []
        }
      ]
    },
    {
      id: "t_mxo6psip_jtu6",
      title: "When messed up Displine",
      icon: "bookmark",
      tone: "amber",
      subtopics: [
        {
          id: "s_mxo6qrkq_aemp",
          title: "Comback with hardwork do extra work intense whenever you do",
          items: [
            { id: "i_mxo6re4q_avnd", text: "Need to complete and move further am" }
          ]
        },
        {
          id: "s_mxo6sauj_bek0",
          title: "Sabse important hai usko plan and adjust Krna kuki delay yo hota hi hai par agar koi next step nhi hai to peeche rah jata hai kaam",
          items: []
        }
      ]
    }
  ];

  /** Detect unmodified placeholder defaults from the initial app template. */
  function isLegacyPlaceholder(parsed) {
    return (
      Array.isArray(parsed) &&
      parsed.length === 2 &&
      parsed[0]?.id === "t1" &&
      parsed[0]?.title === "01. Core Life Philosophy" &&
      parsed[1]?.id === "t2" &&
      parsed[1]?.title === "02. Decision Making & Models"
    );
  }

  App.defaults = {
    DEFAULT_PRINCIPLES,
    isLegacyPlaceholder
  };
})(window.PrinciplesApp);
