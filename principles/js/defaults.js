window.PrinciplesApp = window.PrinciplesApp || {};

((App) => {
  "use strict";

  const DEFAULT_PRINCIPLES = [
    {
      "id": "t11",
      "title": "General Principle",
      "icon": "sparkles",
      "tone": "violet",
      "subtopics": [
        {
          "id": "s11_1",
          "title": "11.1 Scheduling",
          "items": [
            {
              "id": "i11_1",
              "text": "If you do not have a schedule, plan when and how to create one."
            },
            {
              "id": "i11_1_upd",
              "text": "Scheduling is not created yet—think about it."
            }
          ]
        },
        {
          "id": "s11_2",
          "title": "11.2 Daily Mindset",
          "items": [
            {
              "id": "i_my5cud7e_r6pz",
              "text": "Temp break on fixed bedtime: sleep when you feel sleepy (waking up at 5:00 AM next day will handle the cycle)."
            },
            {
              "id": "i_mxy39rzh_6jjs",
              "text": "Need to push for habits because bad habit itne samay mai ban chuki hai"
            },
            {
              "id": "i_mxy3ax4t_aj5u",
              "text": "And jagah ka environment ka bhi impact hai isi environment mai other work aya alag tareeke se work karne ka habit banana hoga"
            },
            {
              "id": "i11_2",
              "text": "Take an intentional break, even when thoughts are present."
            },
            {
              "id": "i11_3",
              "text": "Do one small good thing instead of wasting time."
            },
            {
              "id": "i11_4",
              "text": "Discomfort even with the thought. (Meaning needs clarification.)"
            },
            {
              "id": "i11_5",
              "text": "Be confident, disciplined, and consistent."
            },
            {
              "id": "i_mxlhpxzg_3b1f",
              "text": "Practice slow Interest Things to do"
            },
            {
              "id": "i11_2_heart",
              "text": "Earn the strength to ask for what your heart wants."
            },
            {
              "id": "i_mxy4ul5i_hf15",
              "text": "Think about the task done"
            }
          ]
        },
        {
          "id": "s11_3",
          "title": "11.3 Convince Yourself",
          "items": [
            {
              "id": "i11_6",
              "text": "If you feel like breaking any principle, first convince yourself not to do it."
            }
          ]
        },
        {
          "id": "s11_4",
          "title": "11.4 Self-Awareness",
          "items": [
            {
              "id": "i_my5d5my0_igug",
              "text": "Play game instead of anime,\nAnime ki ek bas din mai 1 episode baki game mai events behaviour thing"
            },
            {
              "id": "i11_7",
              "text": "Observe your own behaviour."
            },
            {
              "id": "i11_8",
              "text": "Try to find solutions to problems."
            },
            {
              "id": "i11_9",
              "text": "Put those solutions into action."
            },
            {
              "id": "i11_10",
              "text": "Stay self-aware and conscious of whatever you are doing."
            }
          ]
        },
        {
          "id": "s11_5",
          "title": "11.5 If I Feel Bad",
          "items": [
            {
              "id": "i11_11",
              "text": "If something goes wrong and your mind starts overthinking, do not use Instagram."
            },
            {
              "id": "i11_12",
              "text": "You can play games."
            },
            {
              "id": "i11_13",
              "text": "You can do planning."
            },
            {
              "id": "i11_14",
              "text": "You can read."
            },
            {
              "id": "i11_15",
              "text": "Avoid Instagram."
            },
            {
              "id": "i11_16",
              "text": "You can eat something."
            }
          ]
        },
        {
          "id": "s_my5b0sr2_lxvd",
          "title": "Skipping Obviously, Easy work",
          "items": [
            {
              "id": "i_my5b235o_7kob",
              "text": "Agar dusra kaam karne lagte ho to dekh lo priority"
            },
            {
              "id": "i_my5b2l6q_keja",
              "text": "Baad mai ho sakta hai kya agar ham to likh lo and baad mai hi karna"
            }
          ]
        }
      ]
    },
    {
      "id": "t1",
      "title": "Sleeping Principle",
      "icon": "moon",
      "tone": "indigo",
      "subtopics": [
        {
          "id": "s1_1",
          "title": "1.1 Core Sleep Rules",
          "items": [
            {
              "id": "i1_temp_break",
              "text": "Temp break on fixed bedtime: sleep when you feel sleepy (waking up at 5:00 AM next day will handle the cycle)."
            },
            {
              "id": "i1_1",
              "text": "Going to sleep by 10:30 PM is ideal."
            },
            {
              "id": "i1_2",
              "text": "While falling asleep, focus on your breathing."
            },
            {
              "id": "i1_3",
              "text": "You must go to sleep by 11:00 PM."
            },
            {
              "id": "i1_4",
              "text": "If you have to use your phone, watch only an anime episode."
            }
          ]
        },
        {
          "id": "s1_3",
          "title": "1.3 Midnight Wake Up",
          "items": [
            {
              "id": "i1_14_work",
              "text": "If I wake up in the middle of the night, start working directly."
            },
            {
              "id": "i1_11",
              "text": "First, try to fall asleep again for around 1 hour. Later, reduce this waiting time to 30 minutes."
            },
            {
              "id": "i1_12",
              "text": "After that, choose something from your task list or planning list."
            },
            {
              "id": "i1_13",
              "text": "You can read, plan, brainstorm, or work on pending tasks."
            },
            {
              "id": "i_mxidct8p_3qx7",
              "text": "I think I can read book let's buy one"
            },
            {
              "id": "i_my4aoyxv_qoud",
              "text": "We have shwetabh video to listen"
            },
            {
              "id": "i_my4apkjp_uwlw",
              "text": "Don't take charger with yourself"
            }
          ]
        }
      ]
    },
    {
      "id": "t2",
      "title": "Instagram Principle",
      "icon": "smartphone",
      "tone": "rose",
      "subtopics": [
        {
          "id": "s_my1xxjub_257w",
          "title": "Uninstalled Insta",
          "items": [
            {
              "id": "i_my5cz3kv_mfol",
              "text": "Yes I did"
            }
          ]
        },
        {
          "id": "s2_1",
          "title": "2.1 Mindful Usage",
          "items": [
            {
              "id": "i2_1",
              "text": "Whenever you want to use Instagram, first decide what you will do immediately after using it."
            },
            {
              "id": "i2_2",
              "text": "Avoid scrolling through Reels."
            },
            {
              "id": "i2_3",
              "text": "If you are using Instagram anyway, focus on stories or think about posting photos."
            }
          ]
        }
      ]
    },
    {
      "id": "t3",
      "title": "Daily Journal Principle",
      "icon": "book",
      "tone": "peach",
      "subtopics": [
        {
          "id": "s3_1",
          "title": "3.1 Morning Journal",
          "items": [
            {
              "id": "i3_1",
              "text": "After waking up, check yesterday's journal."
            },
            {
              "id": "i3_2",
              "text": "Review what you decided to do yesterday and how much of it you actually followed."
            },
            {
              "id": "i3_3",
              "text": "After reviewing it, plan your entire day."
            }
          ]
        },
        {
          "id": "s3_2",
          "title": "3.2 Evening Journal",
          "items": [
            {
              "id": "i3_4",
              "text": "After returning from the office, write your journal for the day."
            },
            {
              "id": "i3_5",
              "text": "Analyze how much time you used productively and how much time you wasted."
            },
            {
              "id": "i3_6",
              "text": "Note down the things you need to avoid."
            },
            {
              "id": "i3_7",
              "text": "If you cannot write your journal immediately because of an important and unavoidable task, complete the journal right after that task."
            },
            {
              "id": "i3_8",
              "text": "Do not use Instagram, watch videos, or play games before completing your journal. If needed"
            }
          ]
        },
        {
          "id": "s_mxo626ir_21xe",
          "title": "3.3 Daily Routine (About Notes or Journal)",
          "items": [
            {
              "id": "i_mxo62ozr_gjvl",
              "text": "Office ke issue sone se pahle tak khatam ho jaaye"
            },
            {
              "id": "i_mxo63fpj_jbby",
              "text": "And journal bhi khatam ho jaani chahiye"
            },
            {
              "id": "i_my5cgbf4_wrhb",
              "text": "Bad par hoke to nahi karna hai kuch bad habbit"
            }
          ]
        }
      ]
    },
    {
      "id": "t4",
      "title": "Friends Principle",
      "icon": "users",
      "tone": "sky",
      "subtopics": [
        {
          "id": "s4_1",
          "title": "4.1 Hariom",
          "items": [
            {
              "id": "i4_1",
              "text": "Do not avoid him."
            },
            {
              "id": "i4_2",
              "text": "Avoid unnecessary calls."
            },
            {
              "id": "i4_3",
              "text": "Talk to him whenever there is a genuine need."
            }
          ]
        },
        {
          "id": "s4_2",
          "title": "4.2 Yash",
          "items": [
            {
              "id": "i4_5",
              "text": "Decide whether to talk based on the situation and the need."
            }
          ]
        },
        {
          "id": "s4_3",
          "title": "4.3 General Rules",
          "items": [
            {
              "id": "i4_6",
              "text": "After going out with friends, review your pending work."
            },
            {
              "id": "i4_7",
              "text": "Then decide whether to take a break or continue working."
            },
            {
              "id": "i4_8",
              "text": "If you are already working on something, first note how much you have completed. Analyze your progress and decide what to do next."
            }
          ]
        }
      ]
    },
    {
      "id": "t5",
      "title": "Game Principle",
      "icon": "gamepad",
      "tone": "violet",
      "subtopics": [
        {
          "id": "s5_1",
          "title": "5.1 Gameplay Rules & Goals",
          "items": [
            {
              "id": "i5_1",
              "text": "You can play the racing game after returning from the office and completing your Daily Journal."
            },
            {
              "id": "i5_2",
              "text": "Decide the goals you want to achieve in the game."
            },
            {
              "id": "i5_3",
              "text": "Play the game competitively."
            },
            {
              "id": "i5_4",
              "text": "Set proper goals for your gameplay."
            },
            {
              "id": "i5_5",
              "text": "Deciding when to set goals and plan your gameplay is still pending. You can also do this in the morning."
            },
            {
              "id": "i5_6",
              "text": "Focus on clearing events in the game."
            }
          ]
        }
      ]
    },
    {
      "id": "t6",
      "title": "Show Principle",
      "icon": "tv",
      "tone": "amber",
      "subtopics": [
        {
          "id": "s_my5d83qk_kmge",
          "title": "Games better than show",
          "items": [
            {
              "id": "i_my5d8mxu_w9l8",
              "text": "New shows dekhe ja sakte gai"
            }
          ]
        },
        {
          "id": "s6_1",
          "title": "6.1 Current Status",
          "items": [
            {
              "id": "i_mxy3vo0e_bsr3",
              "text": "Start the show instead of watching trash"
            },
            {
              "id": "i6_1",
              "text": "There are no specific principles for watching shows right now."
            },
            {
              "id": "i6_2",
              "text": "This is not important at the moment."
            },
            {
              "id": "i6_3_onepiece",
              "text": "I can watch One Piece after returning from the office and do my journaling while watching it."
            }
          ]
        }
      ]
    },
    {
      "id": "t7",
      "title": "Music Principle",
      "icon": "music",
      "tone": "teal",
      "subtopics": [
        {
          "id": "s_my5d9uw2_y6af",
          "title": "Choose genre",
          "items": [
            {
              "id": "i_my5daxy4_8rfp",
              "text": "Raps, songs, bakchodi songs over romantic, love, etc"
            }
          ]
        },
        {
          "id": "s7_1",
          "title": "7.1 Listening & Playlist",
          "items": [
            {
              "id": "i7_1",
              "text": "You can listen to songs after eating."
            },
            {
              "id": "i7_2",
              "text": "Start creating your own list of songs."
            },
            {
              "id": "i7_3",
              "text": "Maintain your playlist."
            }
          ]
        }
      ]
    },
    {
      "id": "t8",
      "title": "English Practice Principle",
      "icon": "globe",
      "tone": "sky",
      "subtopics": [
        {
          "id": "s8_1",
          "title": "8.1 Speaking Practice",
          "items": [
            {
              "id": "i_mxy3zohy_kz3h",
              "text": "I have decided to daily English reading boost me"
            },
            {
              "id": "i8_1",
              "text": "Whenever you are about to speak in Hindi, pause and try switching to English."
            },
            {
              "id": "i8_2",
              "text": "Start conversations in English."
            },
            {
              "id": "i8_3",
              "text": "You can also use English during the conversation."
            },
            {
              "id": "i8_4",
              "text": "Try to end conversations in English as well."
            },
            {
              "id": "i8_5",
              "text": "Do not force yourself right now. Improve gradually."
            },
            {
              "id": "i8_6",
              "text": "Practice English daily—even if you just do something small or read, make sure to do it."
            }
          ]
        }
      ]
    },
    {
      "id": "t9",
      "title": "Office Principle",
      "icon": "laptop",
      "tone": "indigo",
      "subtopics": [
        {
          "id": "s9_1",
          "title": "9.1 Work, Learning & Communication",
          "items": [
            {
              "id": "i9_1",
              "text": "Note down how you can improve the way you work."
            },
            {
              "id": "i9_2",
              "text": "If you need to ask Sir something or discuss something with him, and you have enough time, first think about how you would say it in English. Then go and talk to him."
            },
            {
              "id": "i9_3",
              "text": "Note down how you can optimize your work."
            },
            {
              "id": "i9_4",
              "text": "Keep track of what you learn at the office."
            },
            {
              "id": "i9_5",
              "text": "Speak only in English with Mridul."
            },
            {
              "id": "i9_6",
              "text": "Improve your English communication skills."
            },
            {
              "id": "i9_7",
              "text": "Decide which personal tasks you need to complete alongside your office work."
            },
            {
              "id": "i9_8",
              "text": "Identify your personal tasks and make sure you complete at least the important ones."
            },
            {
              "id": "i_mxihpwub_n5cp",
              "text": "I can watch YouTube video as well side by side"
            },
            {
              "id": "i_my4as24o_ltk3",
              "text": "Only two task english improvement and write whatever comes in mind"
            }
          ]
        }
      ]
    },
    {
      "id": "t10",
      "title": "Eating Principle",
      "icon": "utensils",
      "tone": "mint",
      "subtopics": [
        {
          "id": "s10_1",
          "title": "10.1 Treats & Smoke-Free Savings",
          "items": [
            {
              "id": "i10_1",
              "text": "Bring something to eat on Saturday or Sunday."
            },
            {
              "id": "i10_2",
              "text": "Do not smoke. Save the money you would spend on cigarettes and use it to buy something to eat on the weekend."
            },
            {
              "id": "i10_3",
              "text": "You can have chewing gum daily."
            },
            {
              "id": "i10_4",
              "text": "You can have ₹1 toffees, but spend a maximum of ₹5."
            }
          ]
        }
      ]
    },
    {
      "id": "t12",
      "title": "Saturday–Sunday Plan",
      "icon": "sun",
      "tone": "amber",
      "subtopics": [
        {
          "id": "s12_1",
          "title": "12.1 Weekend Routine",
          "items": [
            {
              "id": "i_my5av35z_bkbz",
              "text": "Sleep timings can be flexible on weekends. If needed, you can also sleep around noon."
            },
            {
              "id": "i_my1xzmgo_d871",
              "text": "See principle notes"
            },
            {
              "id": "i12_1",
              "text": "Wake up at 4:00 or 5:00 AM."
            },
            {
              "id": "i12_2",
              "text": "Go running and exercise."
            },
            {
              "id": "i12_3",
              "text": "Do general planning."
            },
            {
              "id": "i12_4",
              "text": "Work."
            },
            {
              "id": "i12_5",
              "text": "Decide the remaining schedule later."
            },
            {
              "id": "i_my5d255s_pohx",
              "text": "Insta post and videos"
            }
          ]
        },
        {
          "id": "s_my5atmc9_sxf4",
          "title": "Shwetabh videos",
          "items": [
            {
              "id": "i_my5atzfb_luos",
              "text": "Watch Shwetabh's course videos."
            },
            {
              "id": "i_my5awhq8_ues4",
              "text": "Whole course complete ho sakta hai next time add kr dena ki kin kin ko bas dekhna hai"
            },
            {
              "id": "i_my5axd5b_pv7u",
              "text": "Mai jab bhi failure hota hai uske hisaab se shwetabh ki video use kr sakta hoo youtube mai padi huiiii later plannig"
            }
          ]
        }
      ]
    },
    {
      "id": "t_mxo6psip_jtu6",
      "title": "When messed up Displine",
      "icon": "bookmark",
      "tone": "amber",
      "subtopics": [
        {
          "id": "s_mxo6qrkq_aemp",
          "title": "Comback with hardwork do extra work intense whenever you do",
          "items": [
            {
              "id": "i_mxo6re4q_avnd",
              "text": "Need to complete and move further am"
            },
            {
              "id": "i_my34enrg_lre7",
              "text": "Read, Read, Read Read, Read, Read"
            }
          ]
        },
        {
          "id": "s_mxo6sauj_bek0",
          "title": "Sabse important hai usko plan and adjust Krna kuki delay yo hota hi hai par agar koi next step nhi hai to peeche rah jata hai kaam",
          "items": []
        }
      ]
    },
    {
      "id": "t13",
      "title": "Pending Planning",
      "icon": "bookmark",
      "tone": "peach",
      "subtopics": [
        {
          "id": "s13_1",
          "title": "13.1 Items to Finalize",
          "items": [
            {
              "id": "i_my4anedv_jn4i",
              "text": "Goal Creation has not started"
            },
            {
              "id": "i13_1",
              "text": "Decide the goals for the game."
            },
            {
              "id": "i13_2",
              "text": "Decide when to plan your gameplay."
            },
            {
              "id": "i13_4",
              "text": "Create the remaining Saturday–Sunday schedule."
            },
            {
              "id": "i13_5",
              "text": "Organize the daily schedule properly."
            },
            {
              "id": "i13_6_sched",
              "text": "Create a dedicated scheduling section to write the schedule and link these principles there as well."
            }
          ]
        },
        {
          "id": "s_mxshwf3k_ifse",
          "title": "Shaant baithne ka principle",
          "items": []
        },
        {
          "id": "s_mxsidzr0_m4tz",
          "title": "Linear ke sab ke ese rules expectations banaye ja sakte hai jo ki yaad rahenge",
          "items": []
        },
        {
          "id": "s_my3yjo0s_9l7v",
          "title": "Detachment Facta",
          "items": []
        },
        {
          "id": "s_my5co1yb_zxix",
          "title": "Custom Principle",
          "items": [
            {
              "id": "i_my5contr_dkyl",
              "text": "Kuch cheeze remove hoti hai to unko daily jarurat nahi"
            },
            {
              "id": "i_my5cpk6k_lv7i",
              "text": "Hum usko aur specific category mai rakh sakte hai taki samajh aaye open ni krna hai"
            },
            {
              "id": "i_my5cq2jv_gogz",
              "text": "Store isiliye bhi rakhe rahna hai kyuki agar dobara wo habbit aayi to unko use karunga"
            },
            {
              "id": "i_my5cqefb_0gup",
              "text": "Is tarah se banana padega"
            }
          ]
        }
      ]
    },
    {
      "id": "t_my33yf17_7wim",
      "title": "Corn_flics",
      "icon": "smartphone",
      "tone": "rose",
      "subtopics": [
        {
          "id": "s_my343pr1_rz0c",
          "title": "Reason : To fill the emptiness inside me.",
          "items": [
            {
              "id": "i_my34682z_trzd",
              "text": "it's comes because you feel empty i you find something to fill that's why"
            },
            {
              "id": "i_my34c4lj_627s",
              "text": "You are not empty"
            },
            {
              "id": "i_my34e4n6_vuck",
              "text": "Earn new thing fill that void if you feel you need it I don't think you need it"
            }
          ]
        },
        {
          "id": "s_my33zntx_z4f1",
          "title": "Distance device",
          "items": [
            {
              "id": "i_my340a27_oy8m",
              "text": "30 minute door raho don't reech to mobile"
            },
            {
              "id": "i_my341gj0_2gqr",
              "text": "No reason to go there never, without it can happened"
            },
            {
              "id": "i_my3420k3_68ls",
              "text": "Not even 1 % needed"
            },
            {
              "id": "i_my349py6_dnti",
              "text": "Read, Read, Read Read, Read, Read"
            },
            {
              "id": "i_my34a8eo_w5xr",
              "text": "Push harder, take that stress"
            }
          ]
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
