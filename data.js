const feedbacks = {
  "correct": [
    {
      "text": "「我要成為海賊王！」",
      "char": "魯夫",
      "anime": "海賊王",
      "img": "🏴‍☠️"
    },
    {
      "text": "「你是我的夥伴！」",
      "char": "魯夫",
      "anime": "海賊王",
      "img": "🤝"
    },
    {
      "text": "「真相永遠只有一個！」",
      "char": "柯南",
      "anime": "名偵探柯南",
      "img": "🔍"
    },
    {
      "text": "「哈哈哈哈！不愧是名偵探毛利小五郎！」",
      "char": "毛利小五郎",
      "anime": "名偵探柯南",
      "img": "🤣"
    },
    {
      "text": "「全集中！」",
      "char": "炭治郎",
      "anime": "鬼滅之刃",
      "img": "⚔️"
    },
    {
      "text": "「好吃！好吃！好吃！」",
      "char": "煉獄杏壽郎",
      "anime": "鬼滅之刃",
      "img": "🔥"
    },
    {
      "text": "「我要在第一線，看見世界改變的瞬間。」",
      "char": "潔世一",
      "anime": "藍色監獄",
      "img": "⚽"
    }
  ],
  "incorrect": [
    {
      "text": "「背後的傷痕是劍士的恥辱。」",
      "char": "索隆",
      "anime": "海賊王",
      "img": "🗡️"
    },
    {
      "text": "「啊咧咧～好奇怪喔～」",
      "char": "柯南",
      "anime": "名偵探柯南",
      "img": "❓"
    },
    {
      "text": "「不准哭！不要絕望！那種事現在做什麼都沒用！」",
      "char": "炭治郎",
      "anime": "鬼滅之刃",
      "img": "💧"
    },
    {
      "text": "「豬突猛進！豬突猛進！」",
      "char": "嘴平伊之助",
      "anime": "鬼滅之刃",
      "img": "🐗"
    },
    {
      "text": "「太天真了。」",
      "char": "糸師凜",
      "anime": "藍色監獄",
      "img": "🧊"
    },
    {
      "text": "「閉嘴，放馬過來，廢物。」",
      "char": "潔世一",
      "anime": "藍色監獄",
      "img": "🔥"
    }
  ]
};

const levels = [
  {
    "level": 1,
    "theme": "海賊王 (One Piece)",
    "story": "Luffy wants an absolute fortune. He sails his ship on a new course to a noble kingdom. He is a carefree pirate who loves applesauce. On the island, he finds a secret greenhouse and a big magnet. He says a true pirate will never mistreat his friends.",
    "storyTranslation": "魯夫想要一筆絕對的財富。他駕駛著船沿著新航線前往一個高貴的王國。他是個熱愛蘋果醬、無憂無慮的海賊。在島上，他發現了一間秘密溫室和一塊大磁鐵。他說真正的海賊絕對不會苛待他的朋友。",
    "words": [
      {
        "id": 1,
        "word": "absolute",
        "meaning": "絕對的",
        "mnemonic": "諧音「阿伯說路特」，阿伯說這條路特別安全，絕對沒問題！",
        "emoji": "💯",
        "chunkType": "syllable",
        "ipa": "/ˈæb.sə.lut/",
        "segments": [
          "ab",
          "so",
          "lute"
        ],
        "chunks": [
          {
            "text": "ab",
            "ipa": "æb",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "abb",
            "speakMode": "phonetic"
          },
          {
            "text": "so",
            "ipa": "sə",
            "role": "第2音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "so",
            "speakMode": "phonetic"
          },
          {
            "text": "lute",
            "ipa": "lut",
            "role": "第3音節（Magic-e長母音）",
            "roleTag": "syllable",
            "speakAs": "lute",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-lute",
        "uiNote": "ab 閉音節發 /æb/，so 弱化發 /sə/，lute 是 magic-e 發 /lut/，合起來是 absolute（絕對的）。"
      },
      {
        "id": 2,
        "word": "applesauce",
        "meaning": "蘋果醬",
        "mnemonic": "諧音「阿婆說吃」，阿婆說吃蘋果醬對身體好！",
        "emoji": "🍎",
        "chunkType": "compound",
        "ipa": "/ˈæp.əl.sɔːs/",
        "segments": [
          "apple",
          "sauce"
        ],
        "chunks": [
          {
            "text": "apple",
            "ipa": "æpəl",
            "role": "複合詞首：蘋果",
            "roleTag": "compound",
            "speakAs": "apple",
            "speakMode": "direct"
          },
          {
            "text": "sauce",
            "ipa": "sɔːs",
            "role": "複合詞尾：醬料",
            "roleTag": "compound",
            "speakAs": "sauce",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "apple+sauce",
        "uiNote": "apple（蘋果）加上 sauce（醬料），合起來就是好吃的蘋果醬（applesauce）。"
      },
      {
        "id": 3,
        "word": "carefree",
        "meaning": "無憂無慮的",
        "mnemonic": "諧音「客運免費」，搭客運免費，真是無憂無慮！",
        "emoji": "😌",
        "chunkType": "compound",
        "ipa": "/ˈkɛr.friː/",
        "segments": [
          "care",
          "free"
        ],
        "chunks": [
          {
            "text": "care",
            "ipa": "kɛr",
            "role": "複合詞首：掛念/在乎",
            "roleTag": "compound",
            "speakAs": "care",
            "speakMode": "direct"
          },
          {
            "text": "free",
            "ipa": "friː",
            "role": "複合詞尾：免除/自由",
            "roleTag": "compound",
            "speakAs": "free",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "care+free",
        "uiNote": "care（掛念、煩惱）加上 free（免除），完全沒有煩惱就是無憂無慮的（carefree）。"
      },
      {
        "id": 4,
        "word": "course",
        "meaning": "課程 / 航線",
        "mnemonic": "諧音「摳死」，這堂課程很貴，讓我心痛到摳死！",
        "emoji": "🛤️",
        "chunkType": "onset-rime",
        "ipa": "/kɔːrs/",
        "segments": [
          "c",
          "ourse"
        ],
        "chunks": [
          {
            "text": "c",
            "ipa": "k",
            "role": "首音 (onset)",
            "roleTag": "onset",
            "speakAs": "kuh",
            "speakMode": "phonetic"
          },
          {
            "text": "ourse",
            "ipa": "ɔːrs",
            "role": "韻基 (rime，our特殊R控制母音)",
            "roleTag": "rime",
            "speakAs": "ourse",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-ourse",
        "uiNote": "c 發 /k/，ourse 是 R 控制母音組合發 /ɔːrs/，c + ourse 拼出 course（課程/航線）。"
      },
      {
        "id": 5,
        "word": "fortune",
        "meaning": "財富 / 運氣",
        "mnemonic": "諧音「佛村」，來到佛村拜拜就會發大財！",
        "emoji": "💰",
        "chunkType": "syllable",
        "ipa": "/ˈfɔːr.tʃuːn/",
        "segments": [
          "for",
          "tune"
        ],
        "chunks": [
          {
            "text": "for",
            "ipa": "fɔːr",
            "role": "第1音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "for",
            "speakMode": "phonetic"
          },
          {
            "text": "tune",
            "ipa": "tʃuːn",
            "role": "第2音節（tune發音/tʃuːn/）",
            "roleTag": "syllable",
            "speakAs": "tune",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "for-",
        "uiNote": "for 是 R 控制母音發 /fɔːr/，tune 發 /tʃuːn/，合為 fortune（財富/運氣）。"
      },
      {
        "id": 6,
        "word": "greenhouse",
        "meaning": "溫室",
        "mnemonic": "綠色 (green) 的房子 (house)，用來種花草的溫室。",
        "emoji": "🪴",
        "chunkType": "compound",
        "ipa": "/ˈɡriːn.haʊs/",
        "segments": [
          "green",
          "house"
        ],
        "chunks": [
          {
            "text": "green",
            "ipa": "ɡriːn",
            "role": "複合詞首：綠色",
            "roleTag": "compound",
            "speakAs": "green",
            "speakMode": "direct"
          },
          {
            "text": "house",
            "ipa": "haʊs",
            "role": "複合詞尾：房子",
            "roleTag": "compound",
            "speakAs": "house",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "green+house",
        "uiNote": "green（綠色）加上 house（房子），綠色的房子就是種花草植物的「溫室」（greenhouse）。"
      },
      {
        "id": 7,
        "word": "kingdom",
        "meaning": "王國",
        "mnemonic": "國王 (king) 統治的地方 (dom) 就是王國。",
        "emoji": "👑",
        "chunkType": "morpheme",
        "ipa": "/ˈkɪŋ.dəm/",
        "segments": [
          "king",
          "dom"
        ],
        "chunks": [
          {
            "text": "king",
            "ipa": "kɪŋ",
            "role": "詞根：國王",
            "roleTag": "root",
            "speakAs": "king",
            "speakMode": "direct"
          },
          {
            "text": "dom",
            "ipa": "dəm",
            "role": "後綴：領地/界",
            "roleTag": "suffix",
            "speakAs": "dom",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-dom",
        "uiNote": "king（國王）加上代表領域的後綴 -dom，國王統治的疆域就是王國（kingdom）。"
      },
      {
        "id": 8,
        "word": "magnet",
        "meaning": "磁鐵",
        "mnemonic": "諧音「買個網」，買個網子來裝磁鐵！",
        "emoji": "🧲",
        "chunkType": "syllable",
        "ipa": "/ˈmæɡ.nət/",
        "segments": [
          "mag",
          "net"
        ],
        "chunks": [
          {
            "text": "mag",
            "ipa": "mæɡ",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "magg",
            "speakMode": "phonetic"
          },
          {
            "text": "net",
            "ipa": "nət",
            "role": "第2音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "net",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-et",
        "uiNote": "mag 是閉音節發 /mæɡ/，net 弱化發 /nət/，VCCV 雙音節切分拼出 magnet（磁鐵）。"
      },
      {
        "id": 9,
        "word": "mistreat",
        "meaning": "苛待 / 虐待",
        "mnemonic": "錯誤的 (mis) 對待 (treat) 別人就是苛待。",
        "emoji": "😢",
        "chunkType": "morpheme",
        "ipa": "/ˌmɪsˈtriːt/",
        "segments": [
          "mis",
          "treat"
        ],
        "chunks": [
          {
            "text": "mis",
            "ipa": "mɪs",
            "role": "前綴：錯誤、不良",
            "roleTag": "prefix",
            "speakAs": "miss",
            "speakMode": "phonetic"
          },
          {
            "text": "treat",
            "ipa": "triːt",
            "role": "詞根：對待",
            "roleTag": "root",
            "speakAs": "treat",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "mis-",
        "uiNote": "前綴 mis-（不當、錯誤）加上 treat（對待），不好好對待就是苛待、虐待（mistreat）。"
      },
      {
        "id": 10,
        "word": "noble",
        "meaning": "高貴的",
        "mnemonic": "諧音「弄破」，高貴的花瓶弄破了很可惜！",
        "emoji": "💎",
        "chunkType": "syllable",
        "ipa": "/ˈnoʊ.bəl/",
        "segments": [
          "no",
          "ble"
        ],
        "chunks": [
          {
            "text": "no",
            "ipa": "noʊ",
            "role": "第1音節（開音節長母音）",
            "roleTag": "syllable",
            "speakAs": "no",
            "speakMode": "phonetic"
          },
          {
            "text": "ble",
            "ipa": "bəl",
            "role": "第2音節（子音+le音節）",
            "roleTag": "syllable",
            "speakAs": "bəl",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ble",
        "uiNote": "no 是開音節發長音 /noʊ/，ble 是子音+le音節發 /bəl/，拼成 noble（高貴的）。"
      }
    ]
  },
  {
    "level": 2,
    "theme": "名偵探柯南 (Detective Conan)",
    "story": "Conan must operate a machine in a snowstorm. He walks with a proper style. He sees a thief try to seize a royal diamond. He will not let the thief pollute the town. The thief tries to tease Conan twice, but Conan does not wander away.",
    "storyTranslation": "柯南必須在暴風雪中操作一台機器。他以適當的風格走著。他看到一個小偷試圖抓住一顆皇家鑽石。他不會讓小偷污染這個城鎮。小偷試圖取笑柯南兩次，但柯南並沒有徘徊離開。",
    "words": [
      {
        "id": 11,
        "word": "operate",
        "meaning": "操作",
        "mnemonic": "諧音「阿婆累了」，阿婆操作機器操作到累了。",
        "emoji": "⚙️",
        "chunkType": "syllable",
        "ipa": "/ˈɑː.pə.reɪt/",
        "segments": [
          "op",
          "er",
          "ate"
        ],
        "chunks": [
          {
            "text": "op",
            "ipa": "ɑːp",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "opp",
            "speakMode": "phonetic"
          },
          {
            "text": "er",
            "ipa": "ər",
            "role": "第2音節（弱讀R控制母音）",
            "roleTag": "syllable",
            "speakAs": "er",
            "speakMode": "phonetic"
          },
          {
            "text": "ate",
            "ipa": "eɪt",
            "role": "第3音節（Magic-e長母音）",
            "roleTag": "syllable",
            "speakAs": "ate",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ate",
        "uiNote": "op 閉音節發 /ɑːp/，er 發 /ər/，ate 是 magic-e 發長音 /eɪt/，三音節 operate（操作）。"
      },
      {
        "id": 12,
        "word": "pollute",
        "meaning": "污染",
        "mnemonic": "諧音「破路特」，這條破路特別容易造成空氣污染。",
        "emoji": "🏭",
        "chunkType": "syllable",
        "ipa": "/pəˈluːt/",
        "segments": [
          "pol",
          "lute"
        ],
        "chunks": [
          {
            "text": "pol",
            "ipa": "pəl",
            "role": "第1音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "pahl",
            "speakMode": "phonetic"
          },
          {
            "text": "lute",
            "ipa": "luːt",
            "role": "第2音節（Magic-e長母音）",
            "roleTag": "syllable",
            "speakAs": "lute",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ute",
        "uiNote": "pol 弱化發 /pəl/，lute 是 magic-e 發長音 /luːt/，雙音節切分拼出 pollute（污染）。"
      },
      {
        "id": 13,
        "word": "proper",
        "meaning": "適當的",
        "mnemonic": "諧音「撲肉排」，適當的溫度才能撲上肉排煎。",
        "emoji": "✅",
        "chunkType": "syllable",
        "ipa": "/ˈprɑː.pər/",
        "segments": [
          "prop",
          "er"
        ],
        "chunks": [
          {
            "text": "prop",
            "ipa": "prɑːp",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "prop",
            "speakMode": "phonetic"
          },
          {
            "text": "er",
            "ipa": "ər",
            "role": "第2音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "er",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-er",
        "uiNote": "雙 p 從中間切開：prop 閉音節發 /prɑːp/，er 發 /ər/，拼成 proper（適當的）。"
      },
      {
        "id": 14,
        "word": "royal",
        "meaning": "皇家的",
        "mnemonic": "諧音「肉油」，皇家的人吃的肉都很油很高級。",
        "emoji": "🏰",
        "chunkType": "syllable",
        "ipa": "/ˈrɔɪ.əl/",
        "segments": [
          "roy",
          "al"
        ],
        "chunks": [
          {
            "text": "roy",
            "ipa": "rɔɪ",
            "role": "第1音節（oy雙母音）",
            "roleTag": "syllable",
            "speakAs": "roy",
            "speakMode": "phonetic"
          },
          {
            "text": "al",
            "ipa": "əl",
            "role": "第2音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "ul",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "roy-",
        "uiNote": "roy 中 oy 雙母音發 /rɔɪ/，al 弱化發 /əl/，雙音節拼成 royal（皇家的）。"
      },
      {
        "id": 15,
        "word": "seize",
        "meaning": "抓住",
        "mnemonic": "諧音「戲子」，戲子抓住了觀眾的心。",
        "emoji": "✊",
        "chunkType": "onset-rime",
        "ipa": "/siːz/",
        "segments": [
          "s",
          "eize"
        ],
        "chunks": [
          {
            "text": "s",
            "ipa": "s",
            "role": "首音 (onset)",
            "roleTag": "onset",
            "speakAs": "suh",
            "speakMode": "phonetic"
          },
          {
            "text": "eize",
            "ipa": "iːz",
            "role": "韻基 (rime，ei特殊發長音/iː/)",
            "roleTag": "rime",
            "speakAs": "eez",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-eize",
        "uiNote": "s 發 /s/，eize 特殊母音組合發長音 /iːz/，s + eize 拼出 seize（抓住）。"
      },
      {
        "id": 16,
        "word": "snowstorm",
        "meaning": "暴風雪",
        "mnemonic": "雪 (snow) 加上風暴 (storm) 就是暴風雪。",
        "emoji": "🌨️",
        "chunkType": "compound",
        "ipa": "/ˈsnoʊ.stɔːrm/",
        "segments": [
          "snow",
          "storm"
        ],
        "chunks": [
          {
            "text": "snow",
            "ipa": "snoʊ",
            "role": "複合詞首：雪",
            "roleTag": "compound",
            "speakAs": "snow",
            "speakMode": "direct"
          },
          {
            "text": "storm",
            "ipa": "stɔːrm",
            "role": "複合詞尾：暴風雨",
            "roleTag": "compound",
            "speakAs": "storm",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "snow+storm",
        "uiNote": "snow（雪）加上 storm（風暴），合起來就是暴風雪（snowstorm）。"
      },
      {
        "id": 17,
        "word": "style",
        "meaning": "風格",
        "mnemonic": "諧音「死呆鵝」，這隻死呆鵝穿衣服很有自己的風格。",
        "emoji": "🕶️",
        "chunkType": "onset-rime",
        "ipa": "/staɪl/",
        "segments": [
          "st",
          "yle"
        ],
        "chunks": [
          {
            "text": "st",
            "ipa": "st",
            "role": "輔音叢首音 (cluster onset)",
            "roleTag": "onset",
            "speakAs": "stuh",
            "speakMode": "phonetic"
          },
          {
            "text": "yle",
            "ipa": "aɪl",
            "role": "韻基 (rime，y的magic-e長母音)",
            "roleTag": "rime",
            "speakAs": "isle",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-yle",
        "uiNote": "st 輔音叢發 /st/，yle 是 y 的 magic-e 結構發長音 /aɪl/，拼出 style（風格）。"
      },
      {
        "id": 18,
        "word": "tease",
        "meaning": "取笑 / 逗弄",
        "mnemonic": "諧音「踢死」，你再取笑我，我就把你踢死！",
        "emoji": "😜",
        "chunkType": "onset-rime",
        "ipa": "/tiːz/",
        "segments": [
          "t",
          "ease"
        ],
        "chunks": [
          {
            "text": "t",
            "ipa": "t",
            "role": "首音 (onset)",
            "roleTag": "onset",
            "speakAs": "tuh",
            "speakMode": "phonetic"
          },
          {
            "text": "ease",
            "ipa": "iːz",
            "role": "韻基 (rime，ea母音隊伍長母音/iː/)",
            "roleTag": "rime",
            "speakAs": "ease",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-ease",
        "uiNote": "t 發 /t/，ease 母音隊伍 ea 發長音 /iːz/，t + ease 拼出 tease（取笑/逗弄）。"
      },
      {
        "id": 19,
        "word": "twice",
        "meaning": "兩次",
        "mnemonic": "諧音「兔蛙死」，兔子和青蛙死了兩次？這太可怕了！",
        "emoji": "✌️",
        "chunkType": "onset-rime",
        "ipa": "/twaɪs/",
        "segments": [
          "tw",
          "ice"
        ],
        "chunks": [
          {
            "text": "tw",
            "ipa": "tw",
            "role": "輔音叢首音 (cluster onset)",
            "roleTag": "onset",
            "speakAs": "twuh",
            "speakMode": "phonetic"
          },
          {
            "text": "ice",
            "ipa": "aɪs",
            "role": "韻基 (rime，magic-e長母音)",
            "roleTag": "rime",
            "speakAs": "ice",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ice",
        "uiNote": "tw 發 /tw/，ice 是 magic-e 發長母音 /aɪs/（軟音c發/s/），拼出 twice（兩次）。"
      },
      {
        "id": 20,
        "word": "wander",
        "meaning": "漫遊 / 徘徊",
        "mnemonic": "諧音「玩得」，在這裡漫遊真的玩得好開心。",
        "emoji": "🚶",
        "chunkType": "syllable",
        "ipa": "/ˈwɑːn.dər/",
        "segments": [
          "wan",
          "der"
        ],
        "chunks": [
          {
            "text": "wan",
            "ipa": "wɑːn",
            "role": "第1音節（w後a發/ɑː/）",
            "roleTag": "syllable",
            "speakAs": "wahn",
            "speakMode": "phonetic"
          },
          {
            "text": "der",
            "ipa": "dər",
            "role": "第2音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "der",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-er",
        "uiNote": "w 後的 a 常發 /ɑː/，wan 發 /wɑːn/，der 發 /dər/，拼成 wander（漫遊）。"
      }
    ]
  },
  {
    "level": 3,
    "theme": "鬼滅之刃 (Demon Slayer)",
    "story": "Tanjiro finds an actual demon near a fountain. He must not go astray, otherwise he will lose. He sees a clump of dirt and a shiny crystal. A recent friend, who is a sailor, says he would prefer to fight. They catch a demon who tries to shoplift.",
    "storyTranslation": "炭治郎在噴泉附近發現了一個真正的鬼。他絕不能誤入歧途，否則他會輸。他看到一叢泥土和一顆閃亮的冰晶。一位最近認識的水手朋友說他寧願戰鬥。他們抓住了一個試圖順手牽羊的鬼。",
    "words": [
      {
        "id": 21,
        "word": "actual",
        "meaning": "實際的 / 真正的",
        "mnemonic": "諧音「愛去喔」，你實際上有愛去喔？",
        "emoji": "🎯",
        "chunkType": "syllable",
        "ipa": "/ˈæk.tʃu.əl/",
        "segments": [
          "ac",
          "tu",
          "al"
        ],
        "chunks": [
          {
            "text": "ac",
            "ipa": "æk",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "ack",
            "speakMode": "phonetic"
          },
          {
            "text": "tu",
            "ipa": "tʃu",
            "role": "第2音節（t顎化音節）",
            "roleTag": "syllable",
            "speakAs": "choo",
            "speakMode": "phonetic"
          },
          {
            "text": "al",
            "ipa": "əl",
            "role": "第3音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "ul",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "syllable",
        "anchor": "-ual",
        "uiNote": "ac 閉音節發 /æk/，tu 顎化發 /tʃu/，al 弱讀 /əl/，三音節 actual（實際的）。"
      },
      {
        "id": 22,
        "word": "astray",
        "meaning": "迷路的 / 誤入歧途的",
        "mnemonic": "一隻 (a) 流浪狗 (stray) 迷路了。",
        "emoji": "🐕",
        "chunkType": "morpheme",
        "ipa": "/əˈstreɪ/",
        "segments": [
          "a",
          "stray"
        ],
        "chunks": [
          {
            "text": "a",
            "ipa": "ə",
            "role": "前綴：處於...狀態",
            "roleTag": "prefix",
            "speakAs": "uh",
            "speakMode": "phonetic"
          },
          {
            "text": "stray",
            "ipa": "streɪ",
            "role": "詞根：走失/迷途",
            "roleTag": "root",
            "speakAs": "stray",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "a-",
        "uiNote": "前綴 a-（處於某狀態）發 /ə/，加上 stray（迷失、流浪），拼成 astray（迷路的）。"
      },
      {
        "id": 23,
        "word": "clump",
        "meaning": "叢 / 塊",
        "mnemonic": "諧音「克隆撲」，克隆人撲向那一叢草。",
        "emoji": "🌿",
        "chunkType": "onset-rime",
        "ipa": "/klʌmp/",
        "segments": [
          "cl",
          "ump"
        ],
        "chunks": [
          {
            "text": "cl",
            "ipa": "kl",
            "role": "輔音叢首音 (cluster onset)",
            "roleTag": "onset",
            "speakAs": "kluh",
            "speakMode": "phonetic"
          },
          {
            "text": "ump",
            "ipa": "ʌmp",
            "role": "韻基 (rime，-ump家族字)",
            "roleTag": "rime",
            "speakAs": "ump",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ump",
        "uiNote": "cl 輔音叢發 /kl/，ump 是高頻韻基發 /ʌmp/（jump, pump），拼出 clump（一叢/一塊）。"
      },
      {
        "id": 24,
        "word": "crystal",
        "meaning": "水晶",
        "mnemonic": "諧音「克里斯透」，克里斯的皮膚像水晶一樣透亮。",
        "emoji": "💎",
        "chunkType": "syllable",
        "ipa": "/ˈkrɪs.təl/",
        "segments": [
          "crys",
          "tal"
        ],
        "chunks": [
          {
            "text": "crys",
            "ipa": "krɪs",
            "role": "第1音節（y發短音/ɪ/）",
            "roleTag": "syllable",
            "speakAs": "criss",
            "speakMode": "phonetic"
          },
          {
            "text": "tal",
            "ipa": "təl",
            "role": "第2音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "tul",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-tal",
        "uiNote": "crys 裡的 y 發短母音 /ɪ/（/krɪs/），tal 弱讀發 /təl/，拼成 crystal（水晶）。"
      },
      {
        "id": 25,
        "word": "fountain",
        "meaning": "噴泉",
        "mnemonic": "諧音「放天」，水柱放到天上去的噴泉。",
        "emoji": "⛲",
        "chunkType": "syllable",
        "ipa": "/ˈfaʊn.tən/",
        "segments": [
          "foun",
          "tain"
        ],
        "chunks": [
          {
            "text": "foun",
            "ipa": "faʊn",
            "role": "第1音節（ou雙母音）",
            "roleTag": "syllable",
            "speakAs": "fown",
            "speakMode": "phonetic"
          },
          {
            "text": "tain",
            "ipa": "tən",
            "role": "第2音節（-tain弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "tun",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-tain",
        "uiNote": "foun 中 ou 雙母音發 /faʊn/，tain 弱化發 /tən/（如 mountain），合為 fountain（噴泉）。"
      },
      {
        "id": 26,
        "word": "otherwise",
        "meaning": "否則",
        "mnemonic": "其他 (other) 的聰明 (wise) 方法，否則就糟了。",
        "emoji": "⚠️",
        "chunkType": "compound",
        "ipa": "/ˈʌð.ər.waɪz/",
        "segments": [
          "other",
          "wise"
        ],
        "chunks": [
          {
            "text": "other",
            "ipa": "ʌðər",
            "role": "複合詞首：其他",
            "roleTag": "compound",
            "speakAs": "other",
            "speakMode": "direct"
          },
          {
            "text": "wise",
            "ipa": "waɪz",
            "role": "複合詞尾：方式/方向",
            "roleTag": "compound",
            "speakAs": "wise",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "other+wise",
        "uiNote": "other（其他）加上 wise（方式/方向），合為複合字 otherwise（否則）。"
      },
      {
        "id": 27,
        "word": "prefer",
        "meaning": "寧願 / 更喜歡",
        "mnemonic": "諧音「撲理髮」，我寧願撲向理髮院剪頭髮。",
        "emoji": "❤️",
        "chunkType": "morpheme",
        "ipa": "/prɪˈfɜːr/",
        "segments": [
          "pre",
          "fer"
        ],
        "chunks": [
          {
            "text": "pre",
            "ipa": "prɪ",
            "role": "前綴：在...之前/優先",
            "roleTag": "prefix",
            "speakAs": "prih",
            "speakMode": "phonetic"
          },
          {
            "text": "fer",
            "ipa": "fɜːr",
            "role": "詞根：拿取/帶來",
            "roleTag": "root",
            "speakAs": "fer",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "pre-",
        "uiNote": "前綴 pre-（優先、在先）加上詞根 fer（拿取），優先選擇就是「更喜歡」（prefer）。"
      },
      {
        "id": 28,
        "word": "recent",
        "meaning": "最近的",
        "mnemonic": "諧音「日神」，最近日神天天出現，天氣真好。",
        "emoji": "📅",
        "chunkType": "syllable",
        "ipa": "/ˈriː.sənt/",
        "segments": [
          "re",
          "cent"
        ],
        "chunks": [
          {
            "text": "re",
            "ipa": "riː",
            "role": "第1音節（開音節長母音）",
            "roleTag": "syllable",
            "speakAs": "ree",
            "speakMode": "phonetic"
          },
          {
            "text": "cent",
            "ipa": "sənt",
            "role": "第2音節（c在e前軟音弱讀）",
            "roleTag": "syllable",
            "speakAs": "sent",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "re-",
        "uiNote": "re 是開音節發長音 /riː/，cent 弱讀發 /sənt/，拼成 recent（最近的）。"
      },
      {
        "id": 29,
        "word": "sailor",
        "meaning": "水手",
        "mnemonic": "航行 (sail) 的人 (or) 就是水手。",
        "emoji": "⚓",
        "chunkType": "morpheme",
        "ipa": "/ˈseɪ.lər/",
        "segments": [
          "sail",
          "or"
        ],
        "chunks": [
          {
            "text": "sail",
            "ipa": "seɪl",
            "role": "詞根：航行",
            "roleTag": "root",
            "speakAs": "sail",
            "speakMode": "direct"
          },
          {
            "text": "or",
            "ipa": "ər",
            "role": "後綴：...的人",
            "roleTag": "suffix",
            "speakAs": "er",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-or",
        "uiNote": "sail（航海、航行）加上表示職業人的後綴 -or，在海上航行的人就是水手（sailor）。"
      },
      {
        "id": 30,
        "word": "shoplift",
        "meaning": "在商店順手牽羊",
        "mnemonic": "在商店 (shop) 舉起 (lift) 東西偷走。",
        "emoji": "🛍️",
        "chunkType": "compound",
        "ipa": "/ˈʃɑːp.lɪft/",
        "segments": [
          "shop",
          "lift"
        ],
        "chunks": [
          {
            "text": "shop",
            "ipa": "ʃɑːp",
            "role": "複合詞首：商店",
            "roleTag": "compound",
            "speakAs": "shop",
            "speakMode": "direct"
          },
          {
            "text": "lift",
            "ipa": "lɪft",
            "role": "複合詞尾：拿走/提起",
            "roleTag": "compound",
            "speakAs": "lift",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "shop+lift",
        "uiNote": "shop（商店）加上 lift（拿走），在商店順手拿起東西偷走就是「順手牽羊」（shoplift）。"
      }
    ]
  },
  {
    "level": 4,
    "theme": "藍色監獄 (Blue Lock)",
    "story": "Isagi is a handsome player. He wants liberty on the field. He will observe the game to find its meaning. He hears a rumble and sees a yellow oriole. He will provide a good pass. He will not misuse the ball like a servant carrying powder.",
    "storyTranslation": "潔世一是一位英俊的球員。他想要在球場上的自由。他會觀察比賽以尋找其意義。他聽到隆隆聲並看到一隻黃鸝鳥。他會提供一個好傳球。他不會像個搬運火藥的僕人一樣濫用球。",
    "words": [
      {
        "id": 31,
        "word": "handsome",
        "meaning": "英俊的",
        "mnemonic": "手 (hand) 加上一些 (some)，擁有這些手的男人很英俊。",
        "emoji": "😎",
        "chunkType": "compound",
        "ipa": "/ˈhæn.səm/",
        "segments": [
          "hand",
          "some"
        ],
        "chunks": [
          {
            "text": "hand",
            "ipa": "hæn",
            "role": "複合詞首：手（d靜音）",
            "roleTag": "compound",
            "speakAs": "han",
            "speakMode": "phonetic"
          },
          {
            "text": "some",
            "ipa": "səm",
            "role": "複合詞尾：一些/產生...性質",
            "roleTag": "compound",
            "speakAs": "sum",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "hand+some",
        "uiNote": "hand 裡的 d 靜音發 /hæn/，some 弱化發 /səm/，組合為 handsome（英俊的）。"
      },
      {
        "id": 32,
        "word": "liberty",
        "meaning": "自由",
        "mnemonic": "諧音「李伯踢」，李伯踢球非常自由不受限。",
        "emoji": "🗽",
        "chunkType": "syllable",
        "ipa": "/ˈlɪb.ər.ti/",
        "segments": [
          "lib",
          "er",
          "ty"
        ],
        "chunks": [
          {
            "text": "lib",
            "ipa": "lɪb",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "libb",
            "speakMode": "phonetic"
          },
          {
            "text": "er",
            "ipa": "ər",
            "role": "第2音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "er",
            "speakMode": "phonetic"
          },
          {
            "text": "ty",
            "ipa": "ti",
            "role": "第3音節（字尾y發/ti/）",
            "roleTag": "syllable",
            "speakAs": "tee",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ty",
        "uiNote": "lib 閉音節發 /lɪb/，er 發 /ər/，ty 字尾發 /ti/，三音節 lib-er-ty（自由）。"
      },
      {
        "id": 33,
        "word": "meaning",
        "meaning": "意義",
        "mnemonic": "意思 (mean) 加上 ing，就是意義。",
        "emoji": "🤔",
        "chunkType": "morpheme",
        "ipa": "/ˈmiː.nɪŋ/",
        "segments": [
          "mean",
          "ing"
        ],
        "chunks": [
          {
            "text": "mean",
            "ipa": "miːn",
            "role": "詞根：意指/意思",
            "roleTag": "root",
            "speakAs": "mean",
            "speakMode": "direct"
          },
          {
            "text": "ing",
            "ipa": "ɪŋ",
            "role": "後綴：名詞後綴",
            "roleTag": "suffix",
            "speakAs": "ing",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ing",
        "uiNote": "mean（意指）加上名詞後綴 -ing，合起來就是「意義、含義」（meaning）。"
      },
      {
        "id": 34,
        "word": "misuse",
        "meaning": "濫用 / 誤用",
        "mnemonic": "錯誤的 (mis) 使用 (use) 就是濫用。",
        "emoji": "🚫",
        "chunkType": "morpheme",
        "ipa": "/ˌmɪsˈjuːs/",
        "segments": [
          "mis",
          "use"
        ],
        "chunks": [
          {
            "text": "mis",
            "ipa": "mɪs",
            "role": "前綴：錯誤、不良",
            "roleTag": "prefix",
            "speakAs": "miss",
            "speakMode": "phonetic"
          },
          {
            "text": "use",
            "ipa": "juːs",
            "role": "詞根：使用",
            "roleTag": "root",
            "speakAs": "use",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "mis-",
        "uiNote": "前綴 mis-（錯誤地）加上 use（使用），錯誤的方式使用就是「濫用/誤用」（misuse）。"
      },
      {
        "id": 35,
        "word": "observe",
        "meaning": "觀察",
        "mnemonic": "諧音「阿伯射伏」，阿伯在草叢射伏，仔細觀察獵物。",
        "emoji": "👀",
        "chunkType": "syllable",
        "ipa": "/əbˈzɜːrv/",
        "segments": [
          "ob",
          "serve"
        ],
        "chunks": [
          {
            "text": "ob",
            "ipa": "əb",
            "role": "第1音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "ubb",
            "speakMode": "phonetic"
          },
          {
            "text": "serve",
            "ipa": "zɜːrv",
            "role": "第2音節（s發/z/，er為R控制母音）",
            "roleTag": "syllable",
            "speakAs": "serve",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "ob-",
        "uiNote": "ob 弱讀發 /əb/，serve 裡的 s 濁化發 /z/、er 發 /ɜːrv/，拼成 observe（觀察）。"
      },
      {
        "id": 36,
        "word": "oriole",
        "meaning": "黃鸝鳥",
        "mnemonic": "諧音「喔哩喔」，黃鸝鳥叫聲喔哩喔哩的。",
        "emoji": "🐤",
        "chunkType": "syllable",
        "ipa": "/ˈɔːr.i.oʊl/",
        "segments": [
          "o",
          "ri",
          "ole"
        ],
        "chunks": [
          {
            "text": "o",
            "ipa": "ɔː",
            "role": "第1音節（母音）",
            "roleTag": "syllable",
            "speakAs": "or",
            "speakMode": "phonetic"
          },
          {
            "text": "ri",
            "ipa": "ri",
            "role": "第2音節（短母音/i/）",
            "roleTag": "syllable",
            "speakAs": "ree",
            "speakMode": "phonetic"
          },
          {
            "text": "ole",
            "ipa": "oʊl",
            "role": "第3音節（Magic-e長母音）",
            "roleTag": "syllable",
            "speakAs": "ole",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ole",
        "uiNote": "o 發 /ɔː/，ri 發 /ri/，ole 是 magic-e 發 /oʊl/，三音節 o-ri-ole（黃鸝鳥）。"
      },
      {
        "id": 37,
        "word": "powder",
        "meaning": "粉末",
        "mnemonic": "諧音「跑的」，跑的時候揚起了很多粉末沙塵。",
        "emoji": "💨",
        "chunkType": "syllable",
        "ipa": "/ˈpaʊ.dər/",
        "segments": [
          "pow",
          "der"
        ],
        "chunks": [
          {
            "text": "pow",
            "ipa": "paʊ",
            "role": "第1音節（ow雙母音）",
            "roleTag": "syllable",
            "speakAs": "pow",
            "speakMode": "phonetic"
          },
          {
            "text": "der",
            "ipa": "dər",
            "role": "第2音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "der",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "pow-",
        "uiNote": "pow 中 ow 雙母音發 /paʊ/（如 now），der 發 /dər/，拼成 powder（粉末）。"
      },
      {
        "id": 38,
        "word": "provide",
        "meaning": "提供",
        "mnemonic": "諧音「撲肉排的」，提供撲滿肉排的便當。",
        "emoji": "🤲",
        "chunkType": "morpheme",
        "ipa": "/prəˈvaɪd/",
        "segments": [
          "pro",
          "vide"
        ],
        "chunks": [
          {
            "text": "pro",
            "ipa": "prə",
            "role": "前綴：向前、預先",
            "roleTag": "prefix",
            "speakAs": "pro",
            "speakMode": "phonetic"
          },
          {
            "text": "vide",
            "ipa": "vaɪd",
            "role": "詞根：看見（Magic-e長母音）",
            "roleTag": "root",
            "speakAs": "vide",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ide",
        "uiNote": "前綴 pro- 弱讀發 /prə/，vide 是 magic-e 發長音 /vaɪd/，合起來是 provide（提供）。"
      },
      {
        "id": 39,
        "word": "rumble",
        "meaning": "隆隆聲",
        "mnemonic": "諧音「讓伯」，讓伯伯開這台發出隆隆聲的戰車。",
        "emoji": "🔊",
        "chunkType": "syllable",
        "ipa": "/ˈrʌm.bəl/",
        "segments": [
          "rum",
          "ble"
        ],
        "chunks": [
          {
            "text": "rum",
            "ipa": "rʌm",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "rumm",
            "speakMode": "phonetic"
          },
          {
            "text": "ble",
            "ipa": "bəl",
            "role": "第2音節（子音+le音節）",
            "roleTag": "syllable",
            "speakAs": "bəl",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ble",
        "uiNote": "rum 是閉音節發 /rʌm/，ble 是 consonant-le 發 /bəl/，拼成 rumble（隆隆聲）。"
      },
      {
        "id": 40,
        "word": "servant",
        "meaning": "僕人",
        "mnemonic": "諧音「蛇煩他」，僕人打掃時有蛇煩他。",
        "emoji": "🧹",
        "chunkType": "syllable",
        "ipa": "/ˈsɜːr.vənt/",
        "segments": [
          "ser",
          "vant"
        ],
        "chunks": [
          {
            "text": "ser",
            "ipa": "sɜːr",
            "role": "第1音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "ser",
            "speakMode": "phonetic"
          },
          {
            "text": "vant",
            "ipa": "vənt",
            "role": "第2音節（弱讀音節）",
            "roleTag": "syllable",
            "speakAs": "vunt",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "ser-",
        "uiNote": "ser 是 R 控制母音發 /sɜːr/，vant 弱讀發 /vənt/，拼成 servant（僕人）。"
      }
    ]
  },
  {
    "level": 5,
    "theme": "海賊王 (One Piece)",
    "story": "Zoro sees a boat sputter on the surface of the water. He walks to an old temple full of cobweb. He finds an awful enemy but stays gentle like an egret. He wants to adopt a new sword. He fights for the union of his friends, not for wealth.",
    "storyTranslation": "索隆看到一艘船在水面上劈啪作響。他走向一座滿是蜘蛛網的古老寺廟。他遇到一個可怕的敵人，但他像白鷺一樣保持溫和。他想要領養（獲得）一把新劍。他為朋友們的聯合而戰，而不是為了財富。",
    "words": [
      {
        "id": 41,
        "word": "sputter",
        "meaning": "劈啪作響",
        "mnemonic": "諧音「死吧特」，機器死吧特地發出劈啪作響的聲音。",
        "emoji": "💥",
        "chunkType": "syllable",
        "ipa": "/ˈspʌt.ər/",
        "segments": [
          "sput",
          "ter"
        ],
        "chunks": [
          {
            "text": "sput",
            "ipa": "spʌt",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "sputt",
            "speakMode": "phonetic"
          },
          {
            "text": "ter",
            "ipa": "tər",
            "role": "第2音節（R控制母音）",
            "roleTag": "syllable",
            "speakAs": "ter",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-er",
        "uiNote": "雙寫 t 從中間切開：sput 閉音節發 /spʌt/，ter 發 /tər/，拼成 sputter（劈啪作響）。"
      },
      {
        "id": 42,
        "word": "surface",
        "meaning": "表面",
        "mnemonic": "在...之上 (sur) 的臉 (face)，就是表面。",
        "emoji": "🌊",
        "chunkType": "morpheme",
        "ipa": "/ˈsɜːr.fɪs/",
        "segments": [
          "sur",
          "face"
        ],
        "chunks": [
          {
            "text": "sur",
            "ipa": "sɜːr",
            "role": "前綴：在...之上",
            "roleTag": "prefix",
            "speakAs": "sur",
            "speakMode": "phonetic"
          },
          {
            "text": "face",
            "ipa": "fɪs",
            "role": "詞根：臉/表面",
            "roleTag": "root",
            "speakAs": "fis",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "sur-",
        "uiNote": "前綴 sur-（在...之上）發 /sɜːr/，face 弱讀發 /fɪs/，合為 surface（表面）。"
      },
      {
        "id": 43,
        "word": "temple",
        "meaning": "寺廟",
        "mnemonic": "諧音「天婆」，天上的老婆婆住在寺廟裡。",
        "emoji": "⛩️",
        "chunkType": "syllable",
        "ipa": "/ˈtɛm.pəl/",
        "segments": [
          "tem",
          "ple"
        ],
        "chunks": [
          {
            "text": "tem",
            "ipa": "tɛm",
            "role": "第1音節（閉音節）",
            "roleTag": "syllable",
            "speakAs": "temm",
            "speakMode": "phonetic"
          },
          {
            "text": "ple",
            "ipa": "pəl",
            "role": "第2音節（子音+le音節）",
            "roleTag": "syllable",
            "speakAs": "pəl",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ple",
        "uiNote": "tem 是閉音節發 /tɛm/，ple 是 consonant-le 發 /pəl/，拼成 temple（寺廟）。"
      },
      {
        "id": 44,
        "word": "union",
        "meaning": "聯合 / 聯盟",
        "mnemonic": "諧音「由你恩」，由你恩准我們組成聯盟。",
        "emoji": "🤝",
        "chunkType": "syllable",
        "ipa": "/ˈjuːn.jən/",
        "segments": [
          "u",
          "nion"
        ],
        "chunks": [
          {
            "text": "u",
            "ipa": "juː",
            "role": "第1音節（開音節長母音）",
            "roleTag": "syllable",
            "speakAs": "you",
            "speakMode": "phonetic"
          },
          {
            "text": "nion",
            "ipa": "njən",
            "role": "第2音節（-nion發/njən/）",
            "roleTag": "syllable",
            "speakAs": "nyun",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "u-",
        "uiNote": "u 是開音節發長母音字母名 /juː/，nion 發 /njən/（如 onion），合為 union（聯合）。"
      },
      {
        "id": 45,
        "word": "wealth",
        "meaning": "財富",
        "mnemonic": "諧音「威爾斯」，威爾斯親王擁有巨大的財富。",
        "emoji": "💰",
        "chunkType": "onset-rime",
        "ipa": "/wɛlθ/",
        "segments": [
          "w",
          "ealth"
        ],
        "chunks": [
          {
            "text": "w",
            "ipa": "w",
            "role": "首音 (onset)",
            "roleTag": "onset",
            "speakAs": "wuh",
            "speakMode": "phonetic"
          },
          {
            "text": "ealth",
            "ipa": "ɛlθ",
            "role": "韻基 (rime，ea發短音/ɛ/加lth尾音)",
            "roleTag": "rime",
            "speakAs": "elth",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ealth",
        "uiNote": "w 發 /w/，ealth 韻基中 ea 發短音 /ɛlθ/（如 health），拼出 wealth（財富）。"
      },
      {
        "id": 46,
        "word": "adopt",
        "meaning": "領養 / 採用",
        "mnemonic": "諧音「阿達普」，阿達普叔叔領養了一隻狗。",
        "emoji": "🐶",
        "chunkType": "morpheme",
        "ipa": "/əˈdɑːpt/",
        "segments": [
          "a",
          "dopt"
        ],
        "chunks": [
          {
            "text": "a",
            "ipa": "ə",
            "role": "前綴：朝向/採取",
            "roleTag": "prefix",
            "speakAs": "uh",
            "speakMode": "phonetic"
          },
          {
            "text": "dopt",
            "ipa": "dɑːpt",
            "role": "詞根：選擇（來自 opt）",
            "roleTag": "root",
            "speakAs": "dahpt",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-opt",
        "uiNote": "字首 a 弱讀發 /ə/，dopt 閉音節發 /dɑːpt/（來自 opt 選擇），拼成 adopt（領養/採用）。"
      },
      {
        "id": 47,
        "word": "awful",
        "meaning": "可怕的 / 糟糕的",
        "mnemonic": "諧音「喔否」，喔否！這真是太糟糕了！",
        "emoji": "😱",
        "chunkType": "morpheme",
        "ipa": "/ˈɔː.fəl/",
        "segments": [
          "aw",
          "ful"
        ],
        "chunks": [
          {
            "text": "aw",
            "ipa": "ɔː",
            "role": "詞根：敬畏/可怕（來自 awe）",
            "roleTag": "root",
            "speakAs": "aw",
            "speakMode": "phonetic"
          },
          {
            "text": "ful",
            "ipa": "fəl",
            "role": "後綴：充滿...的",
            "roleTag": "suffix",
            "speakAs": "ful",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ful",
        "uiNote": "aw（來自 awe 恐懼）發 /ɔː/，加上形容詞後綴 -ful 發 /fəl/，拼成 awful（可怕的）。"
      },
      {
        "id": 48,
        "word": "cobweb",
        "meaning": "蜘蛛網",
        "mnemonic": "蜘蛛 (cob) 織的網 (web)。",
        "emoji": "🕸️",
        "chunkType": "compound",
        "ipa": "/ˈkɑːb.wɛb/",
        "segments": [
          "cob",
          "web"
        ],
        "chunks": [
          {
            "text": "cob",
            "ipa": "kɑːb",
            "role": "複合詞首：蜘蛛",
            "roleTag": "compound",
            "speakAs": "cob",
            "speakMode": "direct"
          },
          {
            "text": "web",
            "ipa": "wɛb",
            "role": "複合詞尾：網",
            "roleTag": "compound",
            "speakAs": "web",
            "speakMode": "direct"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "cob+web",
        "uiNote": "cob（古英語：蜘蛛）加上 web（網），蜘蛛結的網就是「蜘蛛網」（cobweb）。"
      },
      {
        "id": 49,
        "word": "egret",
        "meaning": "白鷺",
        "mnemonic": "諧音「一哥特」，一哥特別喜歡看白鷺鷥。",
        "emoji": "🦤",
        "chunkType": "syllable",
        "ipa": "/ˈiː.ɡrət/",
        "segments": [
          "e",
          "gret"
        ],
        "chunks": [
          {
            "text": "e",
            "ipa": "iː",
            "role": "第1音節（開音節長母音）",
            "roleTag": "syllable",
            "speakAs": "ee",
            "speakMode": "phonetic"
          },
          {
            "text": "gret",
            "ipa": "ɡrət",
            "role": "第2音節（gr輔音叢+弱讀閉音節）",
            "roleTag": "syllable",
            "speakAs": "grett",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "e-",
        "uiNote": "e 是開音節發長音 /iː/，gret 由輔音叢 gr 開頭發 /ɡrət/，拼成 egret（白鷺）。"
      },
      {
        "id": 50,
        "word": "gentle",
        "meaning": "溫和的",
        "mnemonic": "諧音「建投」，建投大哥其實個性很溫和。",
        "emoji": "🌸",
        "chunkType": "syllable",
        "ipa": "/ˈdʒɛn.təl/",
        "segments": [
          "gen",
          "tle"
        ],
        "chunks": [
          {
            "text": "gen",
            "ipa": "dʒɛn",
            "role": "第1音節（軟音g在e前發/dʒ/）",
            "roleTag": "syllable",
            "speakAs": "jen",
            "speakMode": "phonetic"
          },
          {
            "text": "tle",
            "ipa": "təl",
            "role": "第2音節（子音+le音節）",
            "roleTag": "syllable",
            "speakAs": "təl",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-tle",
        "uiNote": "g 在 e 前發軟音 /dʒ/，gen 發 /dʒɛn/，tle 是 consonant-le 發 /təl/，拼成 gentle（溫和的）。"
      }
    ]
  },
  {
    "level": 6,
    "theme": "名偵探柯南 (Detective Conan)",
    "story": "Conan will limit the time to find the metal. He sees a moral thief take the hollow sweat shirt. The thief has a steady run. It does occur to Conan that the thief will run whenever he can. It is usual for Conan to catch him.",
    "storyTranslation": "柯南將限制尋找金屬的時間。他看到一個有道德的小偷拿走了中空的排汗衫。小偷有著穩定的跑步步伐。柯南突然想到，小偷無論何時都會盡可能地跑。柯南抓住他是很平常的事。",
    "words": [
      {
        "id": 51,
        "word": "hollow",
        "chunkType": "syllable",
        "ipa": "/ˈhɑːloʊ/",
        "segments": [
          "hol",
          "low"
        ],
        "chunks": [
          {
            "text": "hol",
            "ipa": "hɑl",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "hol",
            "speakMode": "phonetic"
          },
          {
            "text": "low",
            "ipa": "loʊ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "low",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-ow",
        "uiNote": "hol 發 /hɑl/，low 中 ow 發長母音 /loʊ/。",
        "meaning": "中空的",
        "mnemonic": "諧音「哈囉」，對著中空的洞穴喊哈囉會有回音。",
        "emoji": "🕳️"
      },
      {
        "id": 52,
        "word": "limit",
        "chunkType": "syllable",
        "ipa": "/ˈlɪmɪt/",
        "segments": [
          "lim",
          "it"
        ],
        "chunks": [
          {
            "text": "lim",
            "ipa": "lɪm",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "lim",
            "speakMode": "phonetic"
          },
          {
            "text": "it",
            "ipa": "ɪt",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "it",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "lim-",
        "uiNote": "lim 發短母音 /lɪm/，it 發短母音 /ɪt/。",
        "meaning": "限制",
        "mnemonic": "諧音「李密特」，李密特被限制不能出門。",
        "emoji": "🛑"
      },
      {
        "id": 53,
        "word": "metal",
        "chunkType": "syllable",
        "ipa": "/ˈmɛtəl/",
        "segments": [
          "met",
          "al"
        ],
        "chunks": [
          {
            "text": "met",
            "ipa": "mɛt",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "met",
            "speakMode": "phonetic"
          },
          {
            "text": "al",
            "ipa": "əl",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "al",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-al",
        "uiNote": "met 發短母音 /mɛt/，al 弱化發 /əl/。",
        "meaning": "金屬",
        "mnemonic": "諧音「美頭」，美麗的頭盔是用金屬做的。",
        "emoji": "🛡️"
      },
      {
        "id": 54,
        "word": "moral",
        "chunkType": "syllable",
        "ipa": "/ˈmɔːrəl/",
        "segments": [
          "mor",
          "al"
        ],
        "chunks": [
          {
            "text": "mor",
            "ipa": "mɔːr",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "mor",
            "speakMode": "phonetic"
          },
          {
            "text": "al",
            "ipa": "əl",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "al",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-or",
        "uiNote": "mor 帶 r 控制母音發 /mɔːr/，al 弱化發 /əl/。",
        "meaning": "道德的",
        "mnemonic": "諧音「摸肉」，隨便摸肉是不道德的行為。",
        "emoji": "😇"
      },
      {
        "id": 55,
        "word": "occur",
        "chunkType": "syllable",
        "ipa": "/əˈkɜːr/",
        "segments": [
          "oc",
          "cur"
        ],
        "chunks": [
          {
            "text": "oc",
            "ipa": "ək",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "oc",
            "speakMode": "phonetic"
          },
          {
            "text": "cur",
            "ipa": "kɜːr",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "cur",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-ur",
        "uiNote": "oc 弱化發 /ək/，cur 帶 r 控制母音發重音 /kɜːr/。",
        "meaning": "發生 / 突然想到",
        "mnemonic": "諧音「阿克」，阿克突然想到事情發生了。",
        "emoji": "💡"
      },
      {
        "id": 56,
        "word": "steady",
        "chunkType": "morpheme",
        "ipa": "/ˈstɛdi/",
        "segments": [
          "stead",
          "y"
        ],
        "chunks": [
          {
            "text": "stead",
            "ipa": "stɛd",
            "role": "root",
            "roleTag": "root",
            "speakAs": "stead",
            "speakMode": "phonetic"
          },
          {
            "text": "y",
            "ipa": "i",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "y",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-y",
        "uiNote": "stead 中 ea 特殊發短母音 /ɛ/，字尾後綴 -y 發長母音 /i/。",
        "meaning": "穩定的",
        "mnemonic": "諧音「死爹地」，雖然死爹地很難過，但情緒要保持穩定。",
        "emoji": "⚖️"
      },
      {
        "id": 57,
        "word": "sweat",
        "chunkType": "onset-rime",
        "ipa": "/swɛt/",
        "segments": [
          "sw",
          "eat"
        ],
        "chunks": [
          {
            "text": "sw",
            "ipa": "sw",
            "role": "cluster onset",
            "roleTag": "onset",
            "speakAs": "sw",
            "speakMode": "phonetic"
          },
          {
            "text": "eat",
            "ipa": "ɛt",
            "role": "rime（ea 特殊發短音 /ɛ/）",
            "roleTag": "rime",
            "speakAs": "eat",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "exception",
        "anchor": "-eat",
        "uiNote": "sw 子音叢發 /sw/，eat 在此特殊發短母音 /ɛt/。",
        "meaning": "汗水",
        "mnemonic": "諧音「死威特」，死威特流了滿身汗水。",
        "emoji": "💦"
      },
      {
        "id": 58,
        "word": "thief",
        "chunkType": "onset-rime",
        "ipa": "/θiːf/",
        "segments": [
          "th",
          "ief"
        ],
        "chunks": [
          {
            "text": "th",
            "ipa": "θ",
            "role": "digraph onset",
            "roleTag": "onset",
            "speakAs": "th",
            "speakMode": "phonetic"
          },
          {
            "text": "ief",
            "ipa": "iːf",
            "role": "rime（ie 發長音 /iː/）",
            "roleTag": "rime",
            "speakAs": "ief",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "digraph",
        "anchor": "th-",
        "uiNote": "th 是二合子音發清音 /θ/，ief 中 ie 發長母音 /iː/。",
        "meaning": "小偷",
        "mnemonic": "諧音「媳婦」，媳婦抓到了一個小偷。",
        "emoji": "🦹"
      },
      {
        "id": 59,
        "word": "usual",
        "chunkType": "syllable",
        "ipa": "/ˈjuːʒuəl/",
        "segments": [
          "u",
          "su",
          "al"
        ],
        "chunks": [
          {
            "text": "u",
            "ipa": "juː",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "u",
            "speakMode": "phonetic"
          },
          {
            "text": "su",
            "ipa": "ʒu",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "su",
            "speakMode": "phonetic"
          },
          {
            "text": "al",
            "ipa": "əl",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "al",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-al",
        "uiNote": "u 發長母音 /juː/，su 濁化發 /ʒu/，al 弱化發 /əl/。",
        "meaning": "平常的",
        "mnemonic": "諧音「有酒喔」，有酒喔，這就是我平常的快樂。",
        "emoji": "🔁"
      },
      {
        "id": 60,
        "word": "whenever",
        "chunkType": "compound",
        "ipa": "/wɛnˈɛvər/",
        "segments": [
          "when",
          "ever"
        ],
        "chunks": [
          {
            "text": "when",
            "ipa": "wɛn",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "when",
            "speakMode": "phonetic"
          },
          {
            "text": "ever",
            "ipa": "ɛvər",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "ever",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "when-",
        "uiNote": "複合字拆成 when（何時）+ ever（無論/總是），合起來為無論何時。",
        "meaning": "無論何時",
        "mnemonic": "何時 (when) 加上 ever，就是無論何時。",
        "emoji": "🕒"
      }
    ]
  },
  {
    "level": 7,
    "theme": "鬼滅之刃 (Demon Slayer)",
    "story": "Inosuke runs farther to a location at midnight. He runs with straight motion to catch a bloodhound. He smells a bad odor. He wants glory and is honest. Is there anything amiss? No!",
    "storyTranslation": "伊之助在午夜跑到更遠的一個地點。他以直線運動奔跑去抓一隻尋血獵犬。他聞到一股難聞的氣味。他想要榮耀並且很誠實。有什麼不對勁的嗎？沒有！",
    "words": [
      {
        "id": 61,
        "word": "amiss",
        "chunkType": "morpheme",
        "ipa": "/əˈmɪs/",
        "segments": [
          "a",
          "miss"
        ],
        "chunks": [
          {
            "text": "a",
            "ipa": "ə",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "a",
            "speakMode": "phonetic"
          },
          {
            "text": "miss",
            "ipa": "mɪs",
            "role": "root",
            "roleTag": "root",
            "speakAs": "miss",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "a-",
        "uiNote": "前綴 a- 弱化發 /ə/，字根 miss 發短母音 /mɪs/。",
        "meaning": "不對勁的",
        "mnemonic": "一個 (a) 錯失 (miss)，一定有哪裡不對勁。",
        "emoji": "🤨"
      },
      {
        "id": 62,
        "word": "bloodhound",
        "chunkType": "compound",
        "ipa": "/ˈblʌdhaʊnd/",
        "segments": [
          "blood",
          "hound"
        ],
        "chunks": [
          {
            "text": "blood",
            "ipa": "blʌd",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "blood",
            "speakMode": "phonetic"
          },
          {
            "text": "hound",
            "ipa": "haʊnd",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "hound",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "blood-",
        "uiNote": "複合字拆成 blood（血液）+ hound（獵犬），合起來是尋血獵犬。",
        "meaning": "尋血獵犬",
        "mnemonic": "血 (blood) 加上獵犬 (hound)。",
        "emoji": "🐕‍🦺"
      },
      {
        "id": 63,
        "word": "concern",
        "chunkType": "morpheme",
        "ipa": "/kənˈsɜːrn/",
        "segments": [
          "con",
          "cern"
        ],
        "chunks": [
          {
            "text": "con",
            "ipa": "kən",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "con",
            "speakMode": "phonetic"
          },
          {
            "text": "cern",
            "ipa": "sɜːrn",
            "role": "root",
            "roleTag": "root",
            "speakAs": "cern",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-ern",
        "uiNote": "前綴 con- 弱化發 /kən/，cern 中 c 軟化發 /s/，er 發 /ɜːrn/。",
        "meaning": "關心 / 擔憂",
        "mnemonic": "諧音「看神」，大家看神明，都很關心國泰民安。",
        "emoji": "😟"
      },
      {
        "id": 64,
        "word": "farther",
        "chunkType": "morpheme",
        "ipa": "/ˈfɑːrðər/",
        "segments": [
          "far",
          "ther"
        ],
        "chunks": [
          {
            "text": "far",
            "ipa": "fɑːr",
            "role": "root",
            "roleTag": "root",
            "speakAs": "far",
            "speakMode": "phonetic"
          },
          {
            "text": "ther",
            "ipa": "ðər",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "ther",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "far-",
        "uiNote": "字根 far 發 /fɑːr/，後綴 ther 中 th 發濁音 /ð/，er 發 /ər/。",
        "meaning": "更遠地",
        "mnemonic": "遠的 (far) 加上 ther，就是更遠地。",
        "emoji": "🔭"
      },
      {
        "id": 65,
        "word": "glory",
        "chunkType": "syllable",
        "ipa": "/ˈɡlɔːri/",
        "segments": [
          "glo",
          "ry"
        ],
        "chunks": [
          {
            "text": "glo",
            "ipa": "ɡlɔː",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "glo",
            "speakMode": "phonetic"
          },
          {
            "text": "ry",
            "ipa": "ri",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "ry",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "glo-",
        "uiNote": "glo 發 /ɡlɔː/，字尾 ry 發長母音 /ri/。",
        "meaning": "榮耀",
        "mnemonic": "諧音「哥蘿莉」，哥哥保護蘿莉，獲得榮耀。",
        "emoji": "🏆"
      },
      {
        "id": 66,
        "word": "honest",
        "chunkType": "syllable",
        "ipa": "/ˈɑːnɪst/",
        "segments": [
          "hon",
          "est"
        ],
        "chunks": [
          {
            "text": "hon",
            "ipa": "ɑːn",
            "role": "syllable（h 靜音）",
            "roleTag": "syllable",
            "speakAs": "hon",
            "speakMode": "phonetic"
          },
          {
            "text": "est",
            "ipa": "ɪst",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "est",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "exception",
        "anchor": "hon-",
        "uiNote": "h 靜音不發音！hon 發 /ɑːn/，est 弱化發 /ɪst/。",
        "meaning": "誠實的",
        "mnemonic": "諧音「阿尼斯特」，阿尼斯特是個誠實的好孩子。",
        "emoji": "👼"
      },
      {
        "id": 67,
        "word": "location",
        "chunkType": "syllable",
        "ipa": "/loʊˈkeɪʃən/",
        "segments": [
          "lo",
          "ca",
          "tion"
        ],
        "chunks": [
          {
            "text": "lo",
            "ipa": "loʊ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "lo",
            "speakMode": "phonetic"
          },
          {
            "text": "ca",
            "ipa": "keɪ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "ca",
            "speakMode": "phonetic"
          },
          {
            "text": "tion",
            "ipa": "ʃən",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "tion",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-tion",
        "uiNote": "lo 開音節發 /loʊ/，ca 發長音 /keɪ/，常見後綴 -tion 發 /ʃən/。",
        "meaning": "地點",
        "mnemonic": "諧音「漏K神」，漏掉K神的地點在哪裡？",
        "emoji": "📍"
      },
      {
        "id": 68,
        "word": "midnight",
        "chunkType": "compound",
        "ipa": "/ˈmɪdnaɪt/",
        "segments": [
          "mid",
          "night"
        ],
        "chunks": [
          {
            "text": "mid",
            "ipa": "mɪd",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "mid",
            "speakMode": "phonetic"
          },
          {
            "text": "night",
            "ipa": "naɪt",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "night",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "mid-",
        "uiNote": "複合字拆成 mid（中間）+ night（夜晚），night 中 igh 發長母音 /aɪ/。",
        "meaning": "午夜",
        "mnemonic": "中間 (mid) 的夜晚 (night)。",
        "emoji": "🕛"
      },
      {
        "id": 69,
        "word": "motion",
        "chunkType": "syllable",
        "ipa": "/ˈmoʊʃən/",
        "segments": [
          "mo",
          "tion"
        ],
        "chunks": [
          {
            "text": "mo",
            "ipa": "moʊ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "mo",
            "speakMode": "phonetic"
          },
          {
            "text": "tion",
            "ipa": "ʃən",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "tion",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-tion",
        "uiNote": "mo 開音節發長音 /moʊ/，常見後綴 -tion 發 /ʃən/。",
        "meaning": "運動 / 動作",
        "mnemonic": "諧音「摸神」，摸神明的動作很輕柔。",
        "emoji": "🏃"
      },
      {
        "id": 70,
        "word": "odor",
        "chunkType": "syllable",
        "ipa": "/ˈoʊdər/",
        "segments": [
          "o",
          "dor"
        ],
        "chunks": [
          {
            "text": "o",
            "ipa": "oʊ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "o",
            "speakMode": "phonetic"
          },
          {
            "text": "dor",
            "ipa": "dər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "dor",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-or",
        "uiNote": "o 開音節發長音 /oʊ/，dor 帶 r 控制母音發 /dər/。",
        "meaning": "氣味",
        "mnemonic": "諧音「嘔的」，聞到嘔吐的氣味。",
        "emoji": "👃"
      }
    ]
  },
  {
    "level": 8,
    "theme": "藍色監獄 (Blue Lock)",
    "story": "Reo wants to prevent a tangle. He will reduce his pause and run straight to score. He moves his thigh. He hits the ball like a silkworm weaving silk, flying like vapor. He will not scatter the team and will not get a wound.",
    "storyTranslation": "玲王想要防止糾纏。他會減少暫停並直線奔跑去得分。他移動他的大腿。他像春蠶吐絲一樣擊球，像蒸氣一樣飛翔。他不會讓隊伍分散，也不會受傷。",
    "words": [
      {
        "id": 71,
        "word": "pause",
        "chunkType": "onset-rime",
        "ipa": "/pɔːz/",
        "segments": [
          "p",
          "ause"
        ],
        "chunks": [
          {
            "text": "p",
            "ipa": "p",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "puh",
            "speakMode": "phonetic"
          },
          {
            "text": "ause",
            "ipa": "ɔːz",
            "role": "rime（au 發 /ɔː/，se 濁化發 /z/）",
            "roleTag": "rime",
            "speakAs": "pause",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-ause",
        "uiNote": "p 首音發 /p/，ause 中 au 發母音 /ɔː/，se 濁化發 /z/。",
        "meaning": "暫停",
        "mnemonic": "諧音「跑死」，跑死了，快點暫停休息。",
        "emoji": "⏸️"
      },
      {
        "id": 72,
        "word": "prevent",
        "chunkType": "morpheme",
        "ipa": "/prɪˈvɛnt/",
        "segments": [
          "pre",
          "vent"
        ],
        "chunks": [
          {
            "text": "pre",
            "ipa": "prɪ",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "pre",
            "speakMode": "phonetic"
          },
          {
            "text": "vent",
            "ipa": "vɛnt",
            "role": "root",
            "roleTag": "root",
            "speakAs": "vent",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "pre-",
        "uiNote": "前綴 pre- 發 /prɪ/，字根 vent 發短母音 /vɛnt/。",
        "meaning": "預防 / 防止",
        "mnemonic": "諧音「撲理糞」，撲向清理糞便，防止臭味。",
        "emoji": "🛡️"
      },
      {
        "id": 73,
        "word": "reduce",
        "chunkType": "morpheme",
        "ipa": "/rɪˈduːs/",
        "segments": [
          "re",
          "duce"
        ],
        "chunks": [
          {
            "text": "re",
            "ipa": "rɪ",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "re",
            "speakMode": "phonetic"
          },
          {
            "text": "duce",
            "ipa": "duːs",
            "role": "root（magic-e）",
            "roleTag": "root",
            "speakAs": "duce",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "re-",
        "uiNote": "前綴 re- 發 /rɪ/，字根 duce 是 magic-e 結構發 /duːs/。",
        "meaning": "減少",
        "mnemonic": "諧音「里丟死」，把垃圾往外丟，減少家裡垃圾。",
        "emoji": "📉"
      },
      {
        "id": 74,
        "word": "scatter",
        "chunkType": "syllable",
        "ipa": "/ˈskætər/",
        "segments": [
          "scat",
          "ter"
        ],
        "chunks": [
          {
            "text": "scat",
            "ipa": "skæt",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "scat",
            "speakMode": "phonetic"
          },
          {
            "text": "ter",
            "ipa": "tər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "ter",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-er",
        "uiNote": "scat 發短母音 /skæt/，雙寫 t 切開，ter 帶 r 控制母音發 /tər/。",
        "meaning": "分散 / 散開",
        "mnemonic": "諧音「死蓋特」，死蓋特把大家分散開來了。",
        "emoji": "🎆"
      },
      {
        "id": 75,
        "word": "silkworm",
        "chunkType": "compound",
        "ipa": "/ˈsɪlkwɜːrm/",
        "segments": [
          "silk",
          "worm"
        ],
        "chunks": [
          {
            "text": "silk",
            "ipa": "sɪlk",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "silk",
            "speakMode": "phonetic"
          },
          {
            "text": "worm",
            "ipa": "wɜːrm",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "worm",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "silk-",
        "uiNote": "複合字拆成 silk（絲綢）+ worm（蟲），合起來為蠶。",
        "meaning": "蠶",
        "mnemonic": "絲綢 (silk) 蟲 (worm) 就是蠶寶寶。",
        "emoji": "🐛"
      },
      {
        "id": 76,
        "word": "straight",
        "chunkType": "onset-rime",
        "ipa": "/streɪt/",
        "segments": [
          "str",
          "aight"
        ],
        "chunks": [
          {
            "text": "str",
            "ipa": "str",
            "role": "cluster onset",
            "roleTag": "onset",
            "speakAs": "str",
            "speakMode": "phonetic"
          },
          {
            "text": "aight",
            "ipa": "eɪt",
            "role": "rime（aigh 發長音 /eɪ/，gh 靜音）",
            "roleTag": "rime",
            "speakAs": "ate",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-aight",
        "uiNote": "str 是三子音叢發 /str/，aight 中 gh 靜音，整體發長母音 /eɪt/。",
        "meaning": "直的",
        "mnemonic": "諧音「死墜特」，直直地死命墜落。",
        "emoji": "📏"
      },
      {
        "id": 77,
        "word": "tangle",
        "chunkType": "syllable",
        "ipa": "/ˈtæŋɡəl/",
        "segments": [
          "tan",
          "gle"
        ],
        "chunks": [
          {
            "text": "tan",
            "ipa": "tæŋ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "tan",
            "speakMode": "phonetic"
          },
          {
            "text": "gle",
            "ipa": "ɡəl",
            "role": "syllable（consonant-le）",
            "roleTag": "syllable",
            "speakAs": "gle",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-le",
        "uiNote": "tan 在 g 前同化發 /tæŋ/，gle 符合子音-le 定律發 /ɡəl/。",
        "meaning": "糾纏",
        "mnemonic": "諧音「探戈」，跳探戈的時候腳糾纏在一起。",
        "emoji": "🧶"
      },
      {
        "id": 78,
        "word": "thigh",
        "chunkType": "onset-rime",
        "ipa": "/θaɪ/",
        "segments": [
          "th",
          "igh"
        ],
        "chunks": [
          {
            "text": "th",
            "ipa": "θ",
            "role": "digraph onset",
            "roleTag": "onset",
            "speakAs": "th",
            "speakMode": "phonetic"
          },
          {
            "text": "igh",
            "ipa": "aɪ",
            "role": "rime（igh 發長音 /aɪ/，gh 靜音）",
            "roleTag": "rime",
            "speakAs": "eye",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "digraph",
        "anchor": "-igh",
        "uiNote": "th 是二合子音發清音 /θ/，igh 組合中 gh 靜音發長母音 /aɪ/。",
        "meaning": "大腿",
        "mnemonic": "諧音「塞」，褲子太緊，大腿塞不進去。",
        "emoji": "🦵"
      },
      {
        "id": 79,
        "word": "vapor",
        "chunkType": "syllable",
        "ipa": "/ˈveɪpər/",
        "segments": [
          "va",
          "por"
        ],
        "chunks": [
          {
            "text": "va",
            "ipa": "veɪ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "va",
            "speakMode": "phonetic"
          },
          {
            "text": "por",
            "ipa": "pər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "por",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-or",
        "uiNote": "va 開音節發長音 /veɪ/，por 帶 r 控制母音發 /pər/。",
        "meaning": "蒸氣",
        "mnemonic": "諧音「飛婆」，會飛的婆婆變成蒸氣消失了。",
        "emoji": "💨"
      },
      {
        "id": 80,
        "word": "wound",
        "chunkType": "onset-rime",
        "ipa": "/wuːnd/",
        "segments": [
          "w",
          "ound"
        ],
        "chunks": [
          {
            "text": "w",
            "ipa": "w",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "w",
            "speakMode": "phonetic"
          },
          {
            "text": "ound",
            "ipa": "uːnd",
            "role": "rime（ou 發長音 /uː/）",
            "roleTag": "rime",
            "speakAs": "wound",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-ound",
        "uiNote": "w 首音發 /w/，ound 在此發 /uːnd/（注意傷口讀 /wuːnd/，非 wind 過去式）。",
        "meaning": "傷口",
        "mnemonic": "諧音「問的」，不要問別人的傷口會痛嗎。",
        "emoji": "🩹"
      }
    ]
  },
  {
    "level": 9,
    "theme": "海賊王 (One Piece)",
    "story": "Sanji wants to capture a mink. He will conduct a tour. He makes a perfume with a good scent. He is a godfather to his friends. He will not let a murder happen. A private person joined him. He keeps his pants loose for oneself.",
    "storyTranslation": "香吉士想要捕獲一隻水貂。他將進行一場巡遊。他製作了一款帶有香味的香水。他是朋友們的教父。他不會讓謀殺發生。一個私密的人加入了他們。為了他自己，他讓褲子保持寬鬆。",
    "words": [
      {
        "id": 81,
        "word": "anew",
        "chunkType": "morpheme",
        "ipa": "/əˈnuː/",
        "segments": [
          "a",
          "new"
        ],
        "chunks": [
          {
            "text": "a",
            "ipa": "ə",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "a",
            "speakMode": "phonetic"
          },
          {
            "text": "new",
            "ipa": "nuː",
            "role": "root",
            "roleTag": "root",
            "speakAs": "new",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "a-",
        "uiNote": "前綴 a- 弱化發 /ə/，字根 new 中 ew 發長音 /nuː/。",
        "meaning": "重新",
        "mnemonic": "一個 (a) 新的 (new) 開始就是重新。",
        "emoji": "🔄"
      },
      {
        "id": 82,
        "word": "capture",
        "chunkType": "syllable",
        "ipa": "/ˈkæptʃər/",
        "segments": [
          "cap",
          "ture"
        ],
        "chunks": [
          {
            "text": "cap",
            "ipa": "kæp",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "cap",
            "speakMode": "phonetic"
          },
          {
            "text": "ture",
            "ipa": "tʃər",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "ture",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ture",
        "uiNote": "cap 發短母音 /kæp/，常見後綴 -ture 固定發 /tʃər/。",
        "meaning": "捕捉",
        "mnemonic": "諧音「蓋破車」，用蓋破車的帆布捕捉獵物。",
        "emoji": "🕸️"
      },
      {
        "id": 83,
        "word": "conduct",
        "chunkType": "morpheme",
        "ipa": "/kənˈdʌkt/",
        "segments": [
          "con",
          "duct"
        ],
        "chunks": [
          {
            "text": "con",
            "ipa": "kən",
            "role": "prefix",
            "roleTag": "prefix",
            "speakAs": "con",
            "speakMode": "phonetic"
          },
          {
            "text": "duct",
            "ipa": "dʌkt",
            "role": "root",
            "roleTag": "root",
            "speakAs": "duct",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "prefix",
        "anchor": "con-",
        "uiNote": "前綴 con- 弱化發 /kən/，字根 duct 短母音發 /dʌkt/。",
        "meaning": "進行 / 指揮",
        "mnemonic": "諧音「康達特」，康達特指揮了一場音樂會。",
        "emoji": "🎼"
      },
      {
        "id": 84,
        "word": "fiber",
        "chunkType": "syllable",
        "ipa": "/ˈfaɪbər/",
        "segments": [
          "fi",
          "ber"
        ],
        "chunks": [
          {
            "text": "fi",
            "ipa": "faɪ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "fi",
            "speakMode": "phonetic"
          },
          {
            "text": "ber",
            "ipa": "bər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "ber",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-er",
        "uiNote": "fi 開音節發長音 /faɪ/，ber 帶 r 控制母音發 /bər/。",
        "meaning": "纖維",
        "mnemonic": "諧音「肥伯」，肥伯吃了好多富含纖維的地瓜。",
        "emoji": "🌾"
      },
      {
        "id": 85,
        "word": "godfather",
        "chunkType": "compound",
        "ipa": "/ˈɡɑːdfɑːðər/",
        "segments": [
          "god",
          "father"
        ],
        "chunks": [
          {
            "text": "god",
            "ipa": "ɡɑːd",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "god",
            "speakMode": "phonetic"
          },
          {
            "text": "father",
            "ipa": "fɑːðər",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "father",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "god-",
        "uiNote": "複合字拆成 god（神）+ father（父親），合起來是教父。",
        "meaning": "教父",
        "mnemonic": "神 (god) 一樣的父親 (father)。",
        "emoji": "🎩"
      },
      {
        "id": 86,
        "word": "joined",
        "chunkType": "morpheme",
        "ipa": "/dʒɔɪnd/",
        "segments": [
          "join",
          "ed"
        ],
        "chunks": [
          {
            "text": "join",
            "ipa": "dʒɔɪn",
            "role": "root",
            "roleTag": "root",
            "speakAs": "join",
            "speakMode": "phonetic"
          },
          {
            "text": "ed",
            "ipa": "d",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "duh",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ed",
        "uiNote": "字根 join 中 oi 發 /ɔɪ/，過去式後綴 -ed 濁化發 /d/。",
        "meaning": "加入",
        "mnemonic": "諧音「九音」，他加入了九音合唱團。",
        "emoji": "➕"
      },
      {
        "id": 87,
        "word": "loose",
        "chunkType": "onset-rime",
        "ipa": "/luːs/",
        "segments": [
          "l",
          "oose"
        ],
        "chunks": [
          {
            "text": "l",
            "ipa": "l",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "l",
            "speakMode": "phonetic"
          },
          {
            "text": "oose",
            "ipa": "uːs",
            "role": "rime（oo 發長音 /uː/，se 清音發 /s/）",
            "roleTag": "rime",
            "speakAs": "loose",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-oose",
        "uiNote": "l 首音發 /l/，oose 中 oo 發長音 /uː/，se 發清音 /s/（與 lose /luːz/ 區別）。",
        "meaning": "鬆的",
        "mnemonic": "諧音「魯蛇」，魯蛇穿著鬆鬆垮垮的衣服。",
        "emoji": "👖"
      },
      {
        "id": 88,
        "word": "mink",
        "chunkType": "onset-rime",
        "ipa": "/mɪŋk/",
        "segments": [
          "m",
          "ink"
        ],
        "chunks": [
          {
            "text": "m",
            "ipa": "m",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "m",
            "speakMode": "phonetic"
          },
          {
            "text": "ink",
            "ipa": "ɪŋk",
            "role": "rime（高頻韻基 -ink）",
            "roleTag": "rime",
            "speakAs": "ink",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ink",
        "uiNote": "m 首音發 /m/，ink 是常見高頻韻基發 /ɪŋk/。",
        "meaning": "水貂",
        "mnemonic": "諧音「明克」，明克買了一件水貂皮草。",
        "emoji": "🦦"
      },
      {
        "id": 89,
        "word": "murder",
        "chunkType": "syllable",
        "ipa": "/ˈmɜːrdər/",
        "segments": [
          "mur",
          "der"
        ],
        "chunks": [
          {
            "text": "mur",
            "ipa": "mɜːr",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "mur",
            "speakMode": "phonetic"
          },
          {
            "text": "der",
            "ipa": "dər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "der",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-ur",
        "uiNote": "mur 帶 r 控制母音發重音 /mɜːr/，der 發弱音 /dər/。",
        "meaning": "謀殺",
        "mnemonic": "諧音「馬的」，馬的！發生謀殺案了！",
        "emoji": "🔪"
      },
      {
        "id": 90,
        "word": "oneself",
        "chunkType": "compound",
        "ipa": "/wʌnˈsɛlf/",
        "segments": [
          "one",
          "self"
        ],
        "chunks": [
          {
            "text": "one",
            "ipa": "wʌn",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "one",
            "speakMode": "phonetic"
          },
          {
            "text": "self",
            "ipa": "sɛlf",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "self",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "-self",
        "uiNote": "複合字拆成 one（一個人）+ self（自己），合起來是自己。",
        "meaning": "自己",
        "mnemonic": "一個人 (one) 自己 (self)。",
        "emoji": "👤"
      }
    ]
  },
  {
    "level": 10,
    "theme": "鬼滅之刃 (Demon Slayer)",
    "story": "Tengen wants his team to skyrocket in power. He gives a regular task. They climb a sturdy zigzag wall. They carry a volume of weapons. They use a private scent to find the enemy anew.",
    "storyTranslation": "音柱宇髓天元想要他的隊伍力量猛漲。他給了一個常規的任務。他們爬上一堵堅固的之字形牆。他們攜帶了大量的武器。他們重新使用私密的氣味來尋找敵人。",
    "words": [
      {
        "id": 91,
        "word": "perfume",
        "chunkType": "syllable",
        "ipa": "/ˈpɜːrfjuːm/",
        "segments": [
          "per",
          "fume"
        ],
        "chunks": [
          {
            "text": "per",
            "ipa": "pɜːr",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "per",
            "speakMode": "phonetic"
          },
          {
            "text": "fume",
            "ipa": "fjuːm",
            "role": "syllable（magic-e）",
            "roleTag": "syllable",
            "speakAs": "fume",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ume",
        "uiNote": "per 帶 r 控制母音發 /pɜːr/，fume 符合 magic-e 結構發 /fjuːm/。",
        "meaning": "香水",
        "mnemonic": "諧音「潑糞」，千萬別把香水噴得像潑糞一樣濃！",
        "emoji": "🧴"
      },
      {
        "id": 92,
        "word": "private",
        "chunkType": "syllable",
        "ipa": "/ˈpraɪvət/",
        "segments": [
          "pri",
          "vate"
        ],
        "chunks": [
          {
            "text": "pri",
            "ipa": "praɪ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "pri",
            "speakMode": "phonetic"
          },
          {
            "text": "vate",
            "ipa": "vət",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "vate",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "pri-",
        "uiNote": "pri 開音節發長母音 /praɪ/，vate 弱化發 /vət/。",
        "meaning": "私人的",
        "mnemonic": "諧音「普來維特」，普來維特上等兵有私人的秘密。",
        "emoji": "🔒"
      },
      {
        "id": 93,
        "word": "regular",
        "chunkType": "syllable",
        "ipa": "/ˈrɛɡjələr/",
        "segments": [
          "reg",
          "u",
          "lar"
        ],
        "chunks": [
          {
            "text": "reg",
            "ipa": "rɛɡ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "reg",
            "speakMode": "phonetic"
          },
          {
            "text": "u",
            "ipa": "jə",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "u",
            "speakMode": "phonetic"
          },
          {
            "text": "lar",
            "ipa": "lər",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "lar",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "suffix",
        "anchor": "-ar",
        "uiNote": "reg 發短母音 /rɛɡ/，u 弱化發 /jə/，lar 帶 r 控制母音發 /lər/。",
        "meaning": "規律的 / 常規的",
        "mnemonic": "諧音「雷古拉」，雷古拉怪獸會規律地出現。",
        "emoji": "📅"
      },
      {
        "id": 94,
        "word": "scent",
        "chunkType": "onset-rime",
        "ipa": "/sɛnt/",
        "segments": [
          "sc",
          "ent"
        ],
        "chunks": [
          {
            "text": "sc",
            "ipa": "s",
            "role": "digraph onset（c 靜音）",
            "roleTag": "onset",
            "speakAs": "s",
            "speakMode": "phonetic"
          },
          {
            "text": "ent",
            "ipa": "ɛnt",
            "role": "rime",
            "roleTag": "rime",
            "speakAs": "ent",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "digraph",
        "anchor": "sc-",
        "uiNote": "sc 是特殊二合字母發 /s/（c 靜音），ent 發短母音 /ɛnt/。",
        "meaning": "氣味 / 香味",
        "mnemonic": "諧音「仙特」，神仙特別香的氣味。",
        "emoji": "👃"
      },
      {
        "id": 95,
        "word": "skyrocket",
        "chunkType": "compound",
        "ipa": "/ˈskaɪrɑːkɪt/",
        "segments": [
          "sky",
          "rocket"
        ],
        "chunks": [
          {
            "text": "sky",
            "ipa": "skaɪ",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "sky",
            "speakMode": "phonetic"
          },
          {
            "text": "rocket",
            "ipa": "rɑːkɪt",
            "role": "compound",
            "roleTag": "compound",
            "speakAs": "rocket",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "compound",
        "anchor": "sky-",
        "uiNote": "複合字拆成 sky（天空）+ rocket（火箭），合起來為飛漲、猛升。",
        "meaning": "飛漲 / 猛升",
        "mnemonic": "像天空 (sky) 中的火箭 (rocket) 一樣一飛衝天。",
        "emoji": "🚀"
      },
      {
        "id": 96,
        "word": "sturdy",
        "chunkType": "syllable",
        "ipa": "/ˈstɜːrdi/",
        "segments": [
          "stur",
          "dy"
        ],
        "chunks": [
          {
            "text": "stur",
            "ipa": "stɜːr",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "stur",
            "speakMode": "phonetic"
          },
          {
            "text": "dy",
            "ipa": "di",
            "role": "suffix",
            "roleTag": "suffix",
            "speakAs": "dy",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "r-controlled",
        "anchor": "-ur",
        "uiNote": "stur 帶 r 控制母音發 /stɜːr/，字尾 dy 發 /di/。",
        "meaning": "堅固的",
        "mnemonic": "諧音「死特弟」，特弟雖然死了但意志很堅固。",
        "emoji": "🧱"
      },
      {
        "id": 97,
        "word": "task",
        "chunkType": "onset-rime",
        "ipa": "/tæsk/",
        "segments": [
          "t",
          "ask"
        ],
        "chunks": [
          {
            "text": "t",
            "ipa": "t",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "t",
            "speakMode": "phonetic"
          },
          {
            "text": "ask",
            "ipa": "æsk",
            "role": "rime（高頻韻基 -ask）",
            "roleTag": "rime",
            "speakAs": "ask",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ask",
        "uiNote": "t 首音發 /t/，ask 是常見高頻韻基發短音 /æsk/。",
        "meaning": "任務",
        "mnemonic": "諧音「踏死克」，任務是踏死克隆人。",
        "emoji": "📋"
      },
      {
        "id": 98,
        "word": "tour",
        "chunkType": "onset-rime",
        "ipa": "/tʊr/",
        "segments": [
          "t",
          "our"
        ],
        "chunks": [
          {
            "text": "t",
            "ipa": "t",
            "role": "onset",
            "roleTag": "onset",
            "speakAs": "t",
            "speakMode": "phonetic"
          },
          {
            "text": "our",
            "ipa": "ʊr",
            "role": "rime（our 特殊發 /ʊr/）",
            "roleTag": "rime",
            "speakAs": "our",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "vowel-team",
        "anchor": "-our",
        "uiNote": "t 首音發 /t/，our 在此特殊發 /ʊr/。",
        "meaning": "旅遊",
        "mnemonic": "諧音「兔兒」，帶著兔兒去旅遊。",
        "emoji": "🧳"
      },
      {
        "id": 99,
        "word": "volume",
        "chunkType": "syllable",
        "ipa": "/ˈvɑːljuːm/",
        "segments": [
          "vol",
          "ume"
        ],
        "chunks": [
          {
            "text": "vol",
            "ipa": "vɑːl",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "vol",
            "speakMode": "phonetic"
          },
          {
            "text": "ume",
            "ipa": "juːm",
            "role": "syllable（magic-e）",
            "roleTag": "syllable",
            "speakAs": "ume",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "magic-e",
        "anchor": "-ume",
        "uiNote": "vol 發短母音 /vɑːl/，ume 符合 magic-e 結構發 /juːm/。",
        "meaning": "音量 / 體積",
        "mnemonic": "諧音「哇林」，哇！林子裡的音量好大！",
        "emoji": "🔊"
      },
      {
        "id": 100,
        "word": "zigzag",
        "chunkType": "syllable",
        "ipa": "/ˈzɪɡzæɡ/",
        "segments": [
          "zig",
          "zag"
        ],
        "chunks": [
          {
            "text": "zig",
            "ipa": "zɪɡ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "zig",
            "speakMode": "phonetic"
          },
          {
            "text": "zag",
            "ipa": "zæɡ",
            "role": "syllable",
            "roleTag": "syllable",
            "speakAs": "zag",
            "speakMode": "phonetic"
          }
        ],
        "memoryAnchorType": "word-family",
        "anchor": "-ag",
        "uiNote": "zig 發 /zɪɡ/，zag 發 /zæɡ/，疊詞押韻形成之字形。",
        "meaning": "之字形",
        "mnemonic": "諧音「機個扎格」，機車扎進了之字形的巷子。",
        "emoji": "⚡"
      }
    ]
  }
];
