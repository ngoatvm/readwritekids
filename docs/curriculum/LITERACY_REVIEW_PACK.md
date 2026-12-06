# Literacy specialist review pack

Status: **ready to send. No review has happened yet.** Nothing in this app has been approved by a qualified literacy specialist, and the app must not be shown to children outside a supervised pilot until it is.

This pack tells a reviewer what to look at, where it lives, and which decisions we need. It does not replace the specialist's judgement. A review cannot be done by the software or by its developers.

## What we need from the reviewer

A written decision on each item below: **approve**, **approve with changes** (say what), or **reject** (say why). Also name the reviewer, their qualification and the date, so the sign-off can be recorded in the repository.

Estimated reading time: 2 to 3 hours.

## Files to read

| What | Where | Notes |
|---|---|---|
| Skill map: 153 skills in 8 stages, with prerequisites, ages, decodable word lists, tricky words | [SKILL_MAP.md](SKILL_MAP.md) | Generated from `src/main/resources/curriculum/skill-map-v1.json`. Easier to read than the JSON. |
| Lesson template (10 parts) and adaptation rules | `SKILL_MAP.md`, sections "Lesson template" and "Adaptation rules" | Rules are the same on the server and in both apps. |
| Letter set 2 (m d g o c k) and its reading and spelling lessons | `SKILL_MAP.md` "Lessons: letter set 2" | Same steps as set 1. |
| The spelling lesson and the letter pop game | `SKILL_MAP.md` "Lessons: first spelling and the letter pop game" | Spell by choosing letters; review game. |
| The two reading lessons (blending) | `SKILL_MAP.md` "Lessons: first reading" | Model, blend (pictures), find the word. |
| The six built lessons, letters a s t p i n | `SKILL_MAP.md` "Lessons: letter set 1", and the spoken and written prompts in the next section of this pack | Each has seven steps: welcome, meet, hear, identify, trace, word, play. |
| Wording shown to grown-ups | Next sections of this pack | Dashboard labels, recommendations, home tips. |

## Decisions needed

### A. Teaching order and scope

| # | Question | Where it matters | Decision |
|---|---|---|---|
| A1 | Is the letter-sound order (a s t p i n, then m d g o c k, then e u r h b f l, then j v w x y z, then digraphs) right for South African learners? How does it line up with CAPS Grade R and Grade 1 home-language requirements? | Stages 2 to 5 | |
| A2 | Should letter names or letter sounds come first for ages 3 to 4? | Stage 1 and 2 | |
| A3 | Are the stage and age guides reasonable (Stage 1 for 3 to 5, Stages 2 to 5 for 5 to 6, later stages up to 9)? | All stages | |
| A4 | Which comprehension and writing skills need splitting or reordering for ages 7 to 9? | Stages 6 to 8 | |
| A5 | The first lesson is Letter A because it was requested, followed by s, t, p, i, n. Should the first lesson be a different letter? | Lessons 1 to 6 | |
| A6 | A letter unlocks after the previous one has been practised once, even if it is not yet secure. The earlier letter comes back for review on its schedule. Is that right, or should a letter be secure first? | Journey | |

### B. Sounds and word lists

| # | Question | Where it matters | Decision |
|---|---|---|---|
| B1 | Are the IPA values right for common South African English accents, especially the short vowels (a, e, i, o, u)? The prototype uses /æ/ for "a" as in "apple". | Letter-sound skills, audio recording brief | |
| B2 | Are the decodable word lists suitable? Are there words the target group may not know? | `bd-blend-cvc-*` lists | |
| B3 | Are the tricky-word sets right and in a sensible order? | `tw-set-*` | |
| B4 | The decodable rule says a word may only use letters taught earlier. Is that the right rule, and are any exceptions needed? | All word lists | |

### E. First reading (blending)

| # | Question | Where it matters | Decision |
|---|---|---|---|
| E1 | Reading opens once all six letters have been practised once. Should blending start earlier (for example after a, s, t) or later (only when the letter sounds are secure)? | Journey | |
| E2 | Is "Find the word" a fair reading task? Ollie says the word and the child picks it from three written words, so a child could match by first letter alone. Should the choices share the first letter, or should the task change? | `read-vc`, `read-cvc-1` find step | |
| E3 | Are the picture words clear: tap 🚰, pin 📌, pan 🍳, nap 😴? Nap may be read as "sleep". | `read-cvc-1` blend step | |
| E4 | The model says each sound, then the word ("s - a - t ... sat"). Should sounds be stretched and joined (continuous blending, "sssaaat") rather than separated? | Model step, voice recording brief | |
| E5 | Is VC (at, in) before CVC the right first step, and are four rounds per step about right for ages 4 to 6? | Both reading lessons | |

### F. First spelling and review game

| # | Question | Where it matters | Decision |
|---|---|---|---|
| F1 | Spelling is choosing letter tiles, not writing them. Is that right as a first step, before handwriting the word? | `write-cvc-1` | |
| F2 | The child must pick the letters in order, and a wrong letter is gently refused. Should any order be accepted, with checking at the end? | Spell step | |
| F3 | Is spelling right after reading three-sound words, or should it run alongside reading? | Journey | |
| F4 | The pop game reviews at most three letters, chosen by review schedule. Is three right, and should it also include sounds (hear a sound, pop the letter)? | Play tile | |

### G. Letter set 2 (m d g o c k)

| # | Question | Where it matters | Decision |
|---|---|---|---|
| G1 | Set 2 comes after the first reading and spelling lessons, not straight after set 1. Is that the right order? | Journey | |
| G2 | Are the example pictures clear: moon 🌙, dog 🐶, goat 🐐, octopus 🐙, cat 🐱, kite 🪁? The kite picture may not show on older phones, and some children may say "sheep" for the goat. | Word step | |
| G3 | o is taught as /ɒ/ (as in octopus, dog). Is that the right vowel for South African English, and is octopus a good example? | `letter-o` | |
| G4 | c and k make the same sound. Should the app say anything about which one to use when spelling (for example "c" before a, o, u), or leave it for later? | `letter-c`, `letter-k`, `write-cvc-2` | |
| G5 | Are the reading words right: blend dog, cat, cap, pig; find mop, kid, got, dim? "Dim" and "kit" may be unfamiliar to young children. | `read-cvc-2` | |

### C. Handwriting

| # | Question | Where it matters | Decision |
|---|---|---|---|
| C1 | Which letter forms do schools teach, for example single-storey or double-storey "a" and "g"? The app's font (Andika) and tracing use single-storey "a". | Tracing step, font choice | |
| C2 | Is the stroke order and starting point shown for A and a correct for the school model used in South Africa (print, pre-cursive, cursive)? | Tracing step | |

### D. Adaptation and practice

| # | Question | Where it matters | Decision |
|---|---|---|---|
| D1 | The rule: a skill is "secure" for a session at 80% accuracy or higher with 2 or fewer hints. Is that sensible? | Every lesson | |
| D2 | Review after 1, 3, 7 and 21 days when secure, and the next day when not. Are these intervals reasonable for this age group? | Spaced review | |
| D3 | What should happen for children who already read? Placement only checks three letters (A, M, S) and only sets the starting level. | Onboarding | |
| D4 | Is it right that the app never labels a child as having a difficulty, and only suggests more practice? | Dashboard | |

## Words and phrases shown to people

Please check tone, reading level and accuracy. Children see the first group. Grown-ups see the rest.

### Spoken and written prompts (shown as captions and read aloud)

All six lessons use the same wording with the letter, sound and example word swapped in. Letter A is shown below. For the others, replace A/a and apple with the letter and word from the lesson table in `SKILL_MAP.md`.

| Step | Text |
|---|---|
| Welcome | Hello! I'm Ollie the owl. Today we will learn a new letter! |
| Meet | Tap each letter to meet it. / This is capital A. / This is small a. / Great! Capital A and small a are the same letter. |
| Hear | The letter a makes the sound "a", like at the start of apple. Tap to listen. / a, a, apple / Now you say it: "a"! Tap when you have said it. |
| Identify | Can you find capital A? / Can you find small a? / Here is a hint. Look at the glowing letter! / This is the one: a. |
| Feedback | Yes! Well done! / Nearly! Let's look again. |
| Trace | Trace capital A. Start at the big dot. / Now trace small a. Start at the big dot. / Watch the dot show the way, then you try. / Lovely tracing! |
| Word | Apple starts with the sound "a". Apple! / Which picture starts with the sound "a"? / That's a different sound. Listen: a, a, apple. |
| Play | Pop every A and a you can find! There is no hurry. / That's a different letter. Keep looking for A or a. / You found them all! |
| End | You learned the letter A! Well done! |

Each Word step shows three pictures (see the lesson table in `SKILL_MAP.md`). Please confirm they are familiar to the target group and unambiguous. Two need particular attention:
- **insect 🐛** for /ɪ/: children may call the picture a caterpillar or a worm.
- **nose 👃** for /n/: the vowel after n is long, which may make the first sound harder to hear.

**Text-to-speech for single sounds is poor.** Until recorded audio exists, the app speaks "sss" for s, "nnn" for n, and the plain letter for t, p and i, which most voices say as the letter name ("tee", "pee", "eye"). Set 2 has the same problem: "mmm" for m, "k" for c, and the plain letter for d, g, o and k. The recorded voice is needed before children use these lessons.

### Labels for grown-ups

| Where | Text |
|---|---|
| Skill level | New, Practising, Getting there, Strong |
| Lesson result | Doing well, More practice helps |
| Dashboard sections | Recommended next, Going well, Needs a little more practice, Try at home, Recent activity |
| Recommendations | (shown for whichever letter is next) Start Letter A. A short first lesson: meet the letter, hear its sound, and learn to write it. / Practise Letter A again. Time for a quick review so it sticks. / Repeat Letter A with a little help. More practice will help with the skills listed. / Every letter so far is going well. No practice needed right now. More letters are coming soon. |
| Home tips | Look for the letter on signs, packaging and books. Point to it and say its name together. / Play "I spy" with the letter's sound. / Write the letter big with a finger in sand, flour or on your child's back. Start at the top. / Read a picture book together for ten minutes and talk about the pictures. |

An earlier product brief used the labels "emerging, developing, demonstrated". The app uses the four above because the server stores `newSkill`, `developing`, `consolidating` and `secure`. Please say which wording parents will understand best.

## Out of scope for this review

- Privacy notice wording needs legal review (POPIA), not literacy review.
- The recorded voice for audio is not made yet. The app uses the device's text-to-speech. The reviewer's answers to B1 and E4 complete the voice brief (`docs/audio/VOICE_RECORDING_BRIEF.md`, with every line in `docs/audio/RECORDING_SCRIPT.md`).
- Languages other than English. Other African languages get their own letter-sound and decoding skills in separate maps with the same strand structure.

## How a decision gets applied

1. The developer edits `src/main/resources/curriculum/skill-map-v1.json` (the single source of truth) and regenerates `SKILL_MAP.md`. The lesson content lives in `web/src/lib/letters.ts` and `flutter_app/lib/features/lessons/data/letters.dart` (keep them identical).
2. The curriculum `version` is raised, for example `1.0.0` for the first approved map. Apps compare versions.
3. When the reviewer has signed off, change `reviewStatus` in the JSON from `DRAFT - pending qualified literacy specialist review` to the approved wording below, and remove the "draft" wording from the lesson content files.
4. Keep the filled-in sign-off block in the repository next to this file.

## Sign-off record (to be completed by the reviewer)

| Field | Entry |
|---|---|
| Reviewer name | |
| Qualification and registration | |
| Organisation | |
| Date | |
| Curriculum version reviewed | `1.0.0-draft` |
| Overall decision | approve / approve with changes / reject |
| Changes required | |
| Signature | |
