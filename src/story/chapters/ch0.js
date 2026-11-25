/**
 * Prologue — based on the short story „Изпращам те с усмивка“
 * (“I See You Off with a Smile”) by Atanas Papucharov, Sofia 2018.
 * The original text is downloadable from the “About the creators” page.
 * Kept as written; only two typos fixed, the grandfather named Aurel, and
 * a closing bridge to the book added. English translation for the game.
 *
 * Paragraphs with `kind: 'verse'` are shown in italics, line by line.
 */
import { L } from "../helpers.js";

const verse = (bg, en) => ({ ...L(bg, en), kind: "verse" });

export default {
  id: "ch0",
  number: 0,
  title: L("Изпращам те с усмивка", "I See You Off with a Smile"),
  topic: L(
    "Пролог. По разказа на Атанас Папучаров",
    "Prologue. After the short story by Atanas Papucharov",
  ),
  start: "ch0-start",
  passages: {
    "ch0-start": {
      text: [
        L(
          "И до днес всички си мислят, че не съм бил на погребението. Не са ме и насилвали да ходя. Всъщност в близост до гробището строяха жилищен блок и аз се промъкнах покрай пазача. Качих се на покрива и наблюдавах отвисоко случващото се със стар немски бинокъл. Добих усещането на снайперист. Леон – воайорът на смъртта. Спомням си за тогава...",
          "To this day everyone thinks I wasn’t at the funeral. Nobody forced me to go, either. In fact they were building a block of flats near the cemetery, and I slipped past the watchman. I climbed onto the roof and watched it all from above through an old German pair of binoculars. I felt like a sniper. Leon — the voyeur of death. I remember it now...",
        ),
      ],
      choices: [
        {
          text: L("Вдигни бинокъла", "Raise the binoculars"),
          to: "ch0-coffin",
        },
      ],
    },

    "ch0-coffin": {
      text: [
        L(
          "Ковчегът е отворен. Дядо спи като на сцена. Около него в полукръг са наредени най-близките, всеки със свещичка в ръка. Общо, седем човека. Отзад скупчени във фигура с неопределима форма, стоят останалите приятели и познати. Започвам да броя и тях. Стигам до 15 и се отказвам, но има поне още толкова. Церемонията започва.",
          "The coffin is open. Grandpa sleeps as if on a stage. Around him, in a semicircle, stand the closest ones, each holding a little candle. Seven people in all. Behind them, huddled into a shape with no shape, stand the other friends and acquaintances. I start counting them too. I get to 15 and give up, but there are at least as many more. The ceremony begins.",
        ),
        L(
          "Скръбни слова. Напевно молитвено прощение. Черно.",
          "Mournful words. A chanted prayer of farewell. Black.",
        ),
      ],
      choices: [
        {
          text: L("Задръж дъха си", "Hold your breath"),
          to: "ch0-laugh",
          effects: { flags: { heldBreath: true } },
        },
        {
          text: L("Свали бинокъла за миг", "Lower the binoculars for a moment"),
          to: "ch0-laugh",
        },
      ],
    },

    "ch0-laugh": {
      text: [
        L(
          "Изведнъж прихвам да се смея като ненормален. Винаги ми се случва на погребения. Затова и не ходя. Не знам, коравосърдечен ли съм или смахнат? Просто като че ли несъзнателно се изваждам от контекста и поглеждам отстрани. Всичко започва да ми изглежда театрално и нереално. Сълзите на опечалените, сякаш са от стъкло, имат смисъл не по-голям от смолата на порязано дърво. Мъртвецът, все едно е заспал и всеки момент ще скочи и ще извика: „Ее, изненада! Мислите, че съм умрял, ама не съм. Само се преструвам.” Ех, жалко.",
          "Suddenly I burst out laughing like a madman. It always happens to me at funerals. That’s why I don’t go. I don’t know — am I hard-hearted, or just cracked? It’s as if, without meaning to, I step out of the picture and look at it from the side. Everything starts to seem theatrical and unreal. The mourners’ tears look as if they’re made of glass, and mean no more than the resin of a cut tree. The dead man looks as if he’s asleep and any moment will jump up and shout: “Surprise! You thought I was dead, but I’m not. I’m only pretending.” Ah, a pity.",
        ),
        L(
          "Спомням си разказа на учителя по история за траките, които населявали части от нашите земи. Те приемали смъртта с радост и веселие, а скърбели за новородените. Древен жест, осъждащ страданието. Може би у мен заговаря тракийската кръв на някой прародител. Викайте ми Орфей.",
          "I remember what our history teacher told us about the Thracians, who once lived in parts of our lands. They met death with joy and merriment, and mourned the newborn. An ancient gesture that condemns suffering. Maybe the Thracian blood of some ancestor is speaking in me. Call me Orpheus.",
        ),
        verse(
          "„Когато умираш, с теб умира и болката.”",
          "“When you die, the pain dies with you.”",
        ),
      ],
      choices: [{ text: L("Продължи", "Continue"), to: "ch0-thoughts" }],
    },

    "ch0-thoughts": {
      text: [
        L(
          "Никой не обича да мисли за смъртта. Сякаш тя не съществува. Страх ни е да ни е страх. Но, като че ли, няма нищо по-отрезвяващо от това да доловиш присъствието й. Да приемеш, че си неясна величина с неизвестен край. Но със сигурен край. Веществото съдържа съществото, но рано или късно съществото напуска своя дом. Всичко се ражда с единствения избор да достигне своя краен безпорядък и да изчезне, да бъде разрушено от времето. А какво, ако времето свърши? Изведнъж изтече всичкото! Тогава ли е смъртта на Смъртта? А какво се ражда, когато Смъртта умре? Нова вселена, може би. Ново време. Змията е захапала опашката си и се върти в кръг. Вечен кръговрат.",
          "Nobody likes to think about death. As if it didn’t exist. We are afraid to be afraid. And yet nothing seems more sobering than to sense its presence. To accept that you are a vague quantity with an unknown end. But with a certain end. Matter holds the being, but sooner or later the being leaves its home. Everything is born with a single choice: to reach its final disorder and vanish, worn away by time. And what if time runs out? Suddenly, all of it drained away! Is that the death of Death? And what is born when Death dies? A new universe, perhaps. A new time. The snake has bitten its own tail and turns in a circle. An eternal cycle.",
        ),
        L(
          "„Никой не може да е напълно свободен преди да умре.”, шепнат шаманите. Но изобщо кой иска да е свободен? Нека отдадем дължимото на добрите стари клишета. Свободата е химера. Метафора в илюзорен контекст. Колко по-удобно е някой да ни навигира, да ни казва какво да правим и накъде да вървим. Медии. Пропаганда. Общество. Контрол над мислите. GPS на съзнанието. Само че не нашето собствено съзнание задава крайните координати. И така ... Създават се войски. Насъскват се една срещу друга и ...",
          "“No one can be wholly free before they die,” whisper the shamans. But who wants to be free anyway? Let us pay our respects to the good old clichés. Freedom is a chimera. A metaphor in an illusory context. How much more comfortable it is to have someone navigate for us, tell us what to do and where to go. Media. Propaganda. Society. Thought control. A GPS of the mind. Only it isn’t our own mind that sets the final coordinates. And so... Armies are raised. They are set upon one another, and...",
        ),
        L(
          "Клане. Кървав сеир. Преждевременна смърт. Злоупотреби с личността и интимните пространства. Прогрес.",
          "Slaughter. A bloody spectacle. Untimely death. Abuses of the person and of private spaces. Progress.",
        ),
        L("Война. О, колко необходима е тя.", "War. Oh, how necessary it is."),
        verse(
          "„Ха, ха, ха! Ха! Ха, ха!” – смее се Сатаната.",
          "“Ha, ha, ha! Ha! Ha, ha!” — laughs Satan.",
        ),
      ],
      choices: [
        {
          text: L("Погледни отново към гроба", "Look back at the grave"),
          to: "ch0-rain",
        },
      ],
    },

    "ch0-rain": {
      text: [
        L(
          "Трупът е положен. Оплаквачките са в хор. Шепи пръст, политат да се слеят. „Прах при прахта, пепел в пепелта.”",
          "The body is laid down. The mourners keen in chorus. Handfuls of earth fly off to merge. “Dust to dust, ashes to ashes.”",
        ),
        verse(
          "„Вятърът дума прощални слова.\nСвещите гаснат.\nЗавалява.”",
          "“The wind speaks words of farewell.\nThe candles go out.\nIt starts to rain.”",
        ),
        // bridge to the book
        L(
          "Дъждът разгонва всички. На гроба остава само братовчедка ми Нела. Притиска до гърдите си кафяв тефтер с месингова закопчалка — онзи, който дядо не даваше никому да пипа. Свалям бинокъла. Някъде в мен тракиецът спира да се смее.",
          "The rain drives everyone away. Only my cousin Nella stays by the grave. She is holding a brown ledger with a brass clasp to her chest — the one grandpa never let anyone touch. I lower the binoculars. Somewhere inside me, the Thracian stops laughing.",
        ),
      ],
      extra: [
        {
          if: { flag: "heldBreath" },
          text: L(
            "Чак сега забелязвам, че през цялото време съм държал дъха си.",
            "Only now do I notice that I’ve been holding my breath the whole time.",
          ),
        },
      ],
      end: { next: "ch1" },
    },
  },
};
