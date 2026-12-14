# Zuri's voice — ElevenLabs script (EN + FR)

Zuri is the weaver bird who walks the 21 days with every learner. The app plays these short lines at key moments (a right answer, the end of a lesson, a streak…). Nothing is generated inside the app: you make the files once in ElevenLabs, send them to me, and I add them.

## 1. Create Zuri's voice (Voice Design)

In ElevenLabs, go to **Voices → Add a new voice → Voice Design**, and paste this description:

> A warm, bright and playful young voice for a small cartoon bird named Zuri, the friendly guide of a leadership app for African learners of every age. Light and energetic, smiling while speaking, encouraging but never childish or squeaky. Clear diction, a gentle West African English accent, medium-high pitch, quick and joyful rhythm, short pauses, sounds proud of the listener.

For French, make a second voice with:

> Une voix jeune, chaleureuse, lumineuse et enjouée pour Zuri, un petit oiseau tisserand de dessin animé, guide amical d'une application de leadership pour des Africains de tous âges. Légère et pleine d'énergie, souriante, encourageante sans être enfantine ni aiguë. Diction claire, léger accent d'Afrique centrale, débit vif et joyeux, courtes pauses, fière de la personne qui l'écoute.

Generate a few previews, keep the one you like best, and save it as **Zuri EN** / **Zuri FR**.

**Settings (Text to Speech):** model *Eleven Multilingual v2*, Stability about 40%, Similarity about 75%, Style about 35%, Speaker boost on. Keep every line under 3 seconds.

## 2. Lines to record

Make one file per line. Use exactly these file names (EN or FR at the end). Download as MP3.

| Moment | File name | English | Français |
|---|---|---|---|
| After the first setup | zuri_welcome_1 | Welcome! I'm Zuri. Let's grow together, one day at a time. | Bienvenue ! Moi, c'est Zuri. Grandissons ensemble, un jour à la fois. |
| A lesson starts | zuri_start_1 | Let's go! | C'est parti ! |
|  | zuri_start_2 | Ready? Let's learn! | Prêt ? On apprend ! |
|  | zuri_start_3 | Here we go, leader! | Allez, leader ! |
| Right answer | zuri_correct_1 | Yes! That's it! | Oui ! C'est ça ! |
|  | zuri_correct_2 | Well done! | Bravo ! |
|  | zuri_correct_3 | That's what a leader does! | C'est ça, un leader ! |
|  | zuri_correct_4 | Exactly right! | Exactement ! |
| First wrong answer | zuri_tryagain_1 | Not quite. Try again! | Pas tout à fait. Essaie encore ! |
|  | zuri_tryagain_2 | Almost! Think again. | Presque ! Réfléchis encore. |
|  | zuri_tryagain_3 | That's how we learn. One more try! | C'est comme ça qu'on apprend. Encore un essai ! |
| Before "Say it out loud" | zuri_sayit_1 | Now say it out loud. Leaders keep their word! | Maintenant, dis-le à voix haute. Un leader tient parole ! |
|  | zuri_sayit_2 | Say it with confidence! | Dis-le avec assurance ! |
| Lesson finished | zuri_daydone_1 | Day complete! Your baobab is growing! | Journée terminée ! Ton baobab grandit ! |
|  | zuri_daydone_2 | Great job! See you tomorrow! | Excellent travail ! À demain ! |
|  | zuri_daydone_3 | One more step. I'm proud of you! | Un pas de plus. Je suis fier de toi ! |
| 3 days in a row | zuri_streak3_1 | Three days in a row! Keep it going! | Trois jours de suite ! Continue comme ça ! |
| 7 days in a row | zuri_streak7_1 | Seven days in a row! You are a real leader! | Sept jours de suite ! Tu es un vrai leader ! |
| Day 7 or 14 done | zuri_pathdone_1 | You finished a whole path! Look how far you've come! | Tu as terminé tout un parcours ! Regarde le chemin parcouru ! |
| Day 21 done | zuri_alldone_1 | Twenty-one days! You did it. Now go and raise other leaders! | Vingt-et-un jours ! Tu l'as fait. Maintenant, va former d'autres leaders ! |

That is 20 short files per language. Example names: `zuri_correct_2_EN.mp3`, `zuri_correct_2_FR.mp3`.

Spanish can come later with the same names ending in `_ES`.

## 3. Send them

Send the MP3 files in the chat (a zip is fine). I will clean the volume, add them to the app, and Zuri will start speaking. People can turn the voice off on their Me page.
