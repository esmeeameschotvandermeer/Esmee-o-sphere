# Esmee-o-sphere

A phone-friendly web app that gives an overview of all my apps, tracks my daily actions for each, and shows how I'm doing over time.

## Today

- One card per app with its actions to tick off, a streak and the last 7 days
- **App tiles** on top: Rhythm, Klimaat De Bilt, Paint 98 and Unolinguo
- **Connected apps** (Rhythm and its Craft page) show live numbers and can tick actions automatically:
  - Rhythm: *logged any food*, *breakfast, lunch and dinner logged*, *noted how I felt*, *moved today*, *logged my sleep*. Days from before Rhythm still come from the old Calorie tracker data if it is on the phone. There is no calorie goal: an old "Stay within my calorie goal" action becomes "Note how I feel".
  - Craft: *checked in today*, *worked on a project*
- Shortcut buttons that open the connected app on the right screen (Check in, Quick add, New idea, Open Rhythm)
- Flexible schedules per action: every day, weekdays, weekends, specific days, or N times per week
- A note for each day
- A reminder to export a backup every two weeks

## Stats

Weekly summary, streaks, an 18-week heatmap, completion per week, best weekdays, a heatmap per app, numbers from the connected apps and recent notes.

## Apps on this site

Each app lives in its own folder and can be installed on its own:

- `rhythm/`: Rhythm, the eating, craft and movement companion. It replaced the old Craftboard and Calorie tracker apps and reads their data. On the Food page, **Add one good thing** is one tap when you add fruit, veg, nuts, beans, wholegrain or water (nothing else gets logged, and every one grows a plant in this week's garden); **Chocolate, plus** keeps the treat and suggests a partner for it; and **How did I feel after?** asks, only in the first 15 minutes after eating, how your body feels, then shows your own patterns per kind of food (`rhythm/js/goodfood.js`, checked by `tests/rhythm-good-things.js`).
- `klimaat-de-bilt/`: Klimaat De Bilt (from `bameschot/esmee-agent-workspace`)
- `paint-98/`: Paint 98 (from `bameschot/esmee-agent-workspace`)
- `taaltuin/`: Unolinguo, a language practice app for the kids (Dutch or English speakers learning English, French, German, Spanish, Greek, Japanese or Dutch; Greek and Japanese show latin letters under the script). 16 subject paths (greetings, family, food and cooking, clothing, school, free time and more), each with about 96 words and 64 sentences (the newer ones in Dutch, English, Greek and Japanese so far) and 10 difficulty levels of 8 levels plus a boss level, where difficulties 1 to 8 each bring their own group of about 12 new words and 9 and 10 mix the whole path, 1 to 3 stars per level, a cat companion that walks along the trail and gives hints, trophies, a parent view behind a sum, and WhatsApp sharing. No time limit, no account. Words and sentences live in `taaltuin/words.js`. It also has **times tables** (`taaltuin/tafels.js`, `tafels.css`): the kid picks one or more tables from 1 to 12, practises each in order in its own game (rocket, socks, frog, balloons, clock, beehive, rainbow, octopus, bowling, penalties, moles, eggs), then all of them mixed on treasure island, where sums missed before come back more often. The cat gives hints after a wrong answer and sails the boat; stars per table (3 stars wins its sticker), XP and trophies go to the same profile. The parent view shows the most-missed sums and sets sums up to ×10 or ×12 and how much the games move. It also has **piano** (`taaltuin/piano.js`, `piano.css`) on a keyboard on the screen, technique first: the keyboard (black-key groups, high and low, finding C, the names of all white keys), the hands (finger numbers, right and left hand on C, steps, taking turns), listening and rhythm (copy cat, same or different, tapping the beat, quarter and half notes), then the first songs (Ode to Joy with five fingers, Vader Jacob, Altijd is Kortjakje ziek, In de maneschijn). Each lesson opens when the one before has a star; stars, XP and piano trophies go to the same profile, and the parent view shows the piano progress. The piano sound is made by the phone, so it works offline. There is also free play. With **Play on your own keyboard** switched on, the piano listens through the microphone (`taaltuin/mic.js`, pitch found on the phone, nothing recorded or sent) and a note played on a real keyboard works like a tap on the screen, in any octave. In the Android app this needs the RECORD_AUDIO permission. And **guitar** (`taaltuin/gitaar.js`, `gitaar.css`) for the Spanish guitar: getting ready (parts of the guitar, how to sit, the strings, a tuner), open strings, first notes (E F G and B C D, then Ode to Joy), six chords (Em, Am, easy G, C, D, E: tap where the fingers go, then strum), strumming on the beat and changing chords, and three songs to strum along with while the cat plays the tune. With **Play on your real guitar** on it listens through the microphone: the tuner, single notes and a rough check of strummed chords; without it everything can be done on the screen. And **drawing** (`taaltuin/teken.js`, `teken.css`): 31 step-by-step lessons in five parts (lines and shapes, animals, faces, things, outside); each part folds open and shut, and the first drawing of every part is open straight away (the rest open one by one within the part). On the screen the next line shows dashed with a green start dot and the kid traces it; then they colour it in and it is kept in **My drawings** (IndexedDB on the phone, not in the profile). **On paper** shows the same steps one by one to copy. Free drawing opens a Paint program (`taaltuin/paint.html`, a copy of `paint-98/`) with pencil, brush, airbrush, fill, shapes, text, select and undo; **Save** puts the picture in My drawings. After picking a child, Unolinguo opens a **menu**: the emotional check-in on top, then Languages, Times tables, Guitar, Piano, Drawing and Chess. The language paths moved one screen down, behind the Languages tile. The **emotional check-in** (`taaltuin/gevoel.js`, `gevoel.css`) takes two taps: the kid taps a feeling (18 feelings plus "I don't know", six of them right on the menu), then how big it is on a meter from 1 (green) to 10 (red), and it is saved. Then their companion (their own cat, or a dog, bear, owl, dragon, unicorn, panda, bunny, fox or turtle they pick and name) talks it through: what happened, where they feel it, what they could say, and something to try (balloon breathing, squeeze and let go, count to 10, shake it out, 5 things you see, 3 good things, kind words, an idea, or talking to a grown-up), then how big the feeling is now. The companion remembers what made a feeling smaller before and offers that first; for big hard feelings (8 or more) it says to tell a grown-up, and after three of those in a week it suggests showing the page to one. "I don't know" is worked out together through how the body feels. There are 18 **feeling cards** to flip (front: the feeling; back: what can I say, where do I feel it in my body, what can I do) and **My feelings** with the kid's own stats (per week, month or all: how often each feeling, its average size, the last 14 days, what helped, what happened, every check-in with a note, and removing a wrong one). No XP or stars for feelings; the parent view shows the last 14 days and flags big hard feelings. Happy feelings use the meter the other way round (1 red, 10 green). Each thing to try says what you do; the companion explains it and waits for Start. Parents can set up to four phone numbers in For parents; a child can send a check-in only to those, by WhatsApp or SMS (the phone's own app opens with the message ready, and SMS also works without internet). **Secret codes**: a child can have a code of 4 pictures, asked when they pick their profile and when the app opens again; a new child picks one straight away (or none). A parent code of 4 digits replaces the sum in front of For parents (a hard sum still lets a parent in who forgot it). In For parents each child shows their code, with Open (into the profile without the code) and Edit (change or remove the code). **Chess** (`taaltuin/schaak.js`, `schaak.css`): 13 lessons where one piece collects stars to learn how each piece moves (fewer moves, more stars), taking and check (free pieces, giving check, getting out of check), 8 mate-in-one puzzles, and games against the cat at five levels (from a kitten that plays random moves to a search four moves deep) or with two players on one phone, with all the rules (castling, en passant, promotion, stalemate and the draw rules), hints and undo. `tests/unolinguo-feelings-chess.js` checks the chess rules (perft counts), every lesson and puzzle, the cat's play, the menu and a whole check-in. `unolinguo-android/` turns Unolinguo into an offline Android app (APK) with Capacitor; the GitHub workflow `unolinguo-android.yml` builds it and, on `main` with the signing key in the secrets, publishes it as a release.

The tracker only **reads** the other apps' data (they share this site's browser storage); it never changes it.

## Data

Everything is stored in the browser on your device, so there's no account and nothing syncs between devices. Use **Edit → Export backup** now and then.

## Install on your phone

Open https://esmeeameschotvandermeer.github.io/Esmee-o-sphere/ in Chrome or Safari and choose **Add to Home screen**. It works offline once loaded.

## Run locally

Plain HTML/CSS/JS, no build step:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
