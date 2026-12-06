# Curriculum and Skill Map (English, South Africa)

Version `1.0.0-draft`. Status: **DRAFT - pending qualified literacy specialist review**.

This document is generated from `src/main/resources/curriculum/skill-map-v1.json`, the single source of truth that the backend serves at `GET /api/curriculum`. Edit the JSON, not this file.

**This map is a proposal for specialist review. It has not been approved by a qualified literacy specialist, and nothing in it should be shown to children as final until it is.**

## How the map works

- A **skill** is one small, observable thing a child can do. Each has an id, a strand, a stage, a plain-language description and prerequisite skills.
- **Strands** group skills by type of literacy knowledge. **Stages** give an approximate order. Stages are a guide, not age requirements.
- A **lesson** teaches one or more skills. Each lesson step lists which skills it gives **evidence** for. Listening-only steps give none.
- **Adaptation** is rule-based and visible (see below). The map never diagnoses learning difficulties.
- Skill ids are language-neutral. Other African languages add their own letter-sound and decoding skills in separate maps that share the strand structure.

## Decodability rule

A word may appear in a decodable list only if every letter in it belongs to a letter-sound skill that is a prerequisite of that list's skill. The generator checks this. For example, "with" is not allowed in the *th* list because *w* is taught later. Tricky words are listed separately and taught as whole words.

## Lesson template

Every lesson must define these ten parts before it is published:

1. Learning objective
2. Prerequisite skills
3. Introduction
4. Modelled instruction (the app shows and says it first)
5. Guided practice (hints and simpler choices available)
6. Independent practice
7. Feedback (supportive, never punitive)
8. Reinforcement (a game or second activity)
9. Review scheduling (which skills return, and when)
10. Completion criteria

## Adaptation rules (version 1.0)

- A skill is **secure** for a session when accuracy is at least 80% and hints used are 2 or fewer.
- Secure: Advance the review stage by one and schedule the next review further out.
- Not yet secure: Reset the review stage to 0 and schedule a review for the next day with extra support (modelling, simpler choices, hints).
- Review intervals (days) by stage: 1, 3, 7, 21.
- Never: diagnose learning difficulties; use hidden or unexplained scoring; penalise errors with lost points, lives or timers.

## Stages

### Stage 1: Listening and print awareness

Ages 3-5. Sound play, print concepts, pre-writing. (13 skills)

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `pc-book-orientation` Handle a book | Print concepts | none | 3-4 |
| `pc-direction` Follow print direction | Print concepts | `pc-book-orientation` | 3-4 |
| `pc-word-letter` Tell a letter from a word | Print concepts | `pc-direction` | 5-6 |
| `pa-listen-sounds` Listen and tell sounds apart | Phonological awareness | none | 3-4 |
| `pa-rhyme-recognise` Hear rhymes | Phonological awareness | `pa-listen-sounds` | 3-4 |
| `pa-rhyme-produce` Make rhymes | Phonological awareness | `pa-rhyme-recognise` | 5-6 |
| `pa-syllable-clap` Clap syllables | Phonological awareness | `pa-listen-sounds` | 3-4 |
| `pa-alliteration` Hear the same first sound | Phonological awareness | `pa-syllable-clap` | 5-6 |
| `pa-initial-sound` Say the first sound | Phonological awareness | `pa-alliteration` | 5-6 |
| `hw-pre-writing-lines` Draw lines and curves | Handwriting | none | 3-4 |
| `hw-pencil-grip` Hold a pencil | Handwriting | `hw-pre-writing-lines` | 3-4 |
| `vo-everyday-words` Name everyday things | Vocabulary | none | 3-4 |
| `co-listen-retell` Listen and retell | Comprehension | `vo-everyday-words` | 3-4 |

### Stage 2: Letter set 1 and first blending

Letters a s t p i n. Oral blending, first decodable words. (24 skills)

Letters and sounds: **a** /æ/, **s** /s/, **t** /t/, **p** /p/, **i** /ɪ/, **n** /n/

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `pa-final-sound` Say the last sound | Phonological awareness | `pa-initial-sound` | 5-6 |
| `pa-oral-blend` Blend sounds into a word (spoken) | Phonological awareness | `pa-initial-sound` | 5-6 |
| `letter-sound-a` Say the sound for a | Letter sounds | `letter-recognition-A` | 3-4 |
| `letter-sound-s` Say the sound for s | Letter sounds | `letter-recognition-S`, `letter-sound-a` | 3-4 |
| `letter-sound-t` Say the sound for t | Letter sounds | `letter-recognition-T`, `letter-sound-s` | 3-4 |
| `letter-sound-p` Say the sound for p | Letter sounds | `letter-recognition-P`, `letter-sound-t` | 3-4 |
| `letter-sound-i` Say the sound for i | Letter sounds | `letter-recognition-I`, `letter-sound-p` | 3-4 |
| `letter-sound-n` Say the sound for n | Letter sounds | `letter-recognition-N`, `letter-sound-i` | 3-4 |
| `bd-blend-vc` Blend two-sound words | Blending and decoding | `pa-oral-blend`, `letter-sound-a`, `letter-sound-t`, `letter-sound-s` ... | 5-6 |
| `bd-blend-cvc-1` Blend three-sound words (set 1) | Blending and decoding | `bd-blend-vc`, `letter-sound-p` | 5-6 |
| `vo-categories` Sort words into groups | Vocabulary | `vo-everyday-words` | 5-6 |
| `co-picture-questions` Answer picture questions | Comprehension | `co-listen-retell` | 5-6 |

Each letter above also has `letter-recognition-X` (recognise capital and small) and `letter-formation-X` (write it) skills.

Decodable words:
- `bd-blend-vc`: at, as, is, it, in, an
- `bd-blend-cvc-1`: sat, sit, sip, tap, tip, tin, pat, pit, pin, nap, nip, pan, tan, sap, pip

### Stage 3: Letter set 2

Letters m d g o c k. More CVC words, first tricky words. (24 skills)

Letters and sounds: **m** /m/, **d** /d/, **g** /g/, **o** /ɒ/, **c** /k/, **k** /k/

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `pa-oral-segment` Break a word into sounds (spoken) | Phonological awareness | `pa-oral-blend` | 5-6 |
| `letter-sound-m` Say the sound for m | Letter sounds | `letter-recognition-M`, `letter-sound-n` | 5-6 |
| `letter-sound-d` Say the sound for d | Letter sounds | `letter-recognition-D`, `letter-sound-m` | 5-6 |
| `letter-sound-g` Say the sound for g | Letter sounds | `letter-recognition-G`, `letter-sound-d` | 5-6 |
| `letter-sound-o` Say the sound for o | Letter sounds | `letter-recognition-O`, `letter-sound-g` | 5-6 |
| `letter-sound-c` Say the sound for c | Letter sounds | `letter-recognition-C`, `letter-sound-o` | 5-6 |
| `letter-sound-k` Say the sound for k | Letter sounds | `letter-recognition-K`, `letter-sound-c` | 5-6 |
| `bd-blend-cvc-2` Blend three-sound words (set 2) | Blending and decoding | `bd-blend-cvc-1`, `letter-sound-a`, `letter-sound-s`, `letter-sound-t` ... | 5-6 |
| `tw-set-1` Read first tricky words | Tricky words | `bd-blend-cvc-1` | 5-6 |
| `sp-segment-cvc` Spell three-sound words | Spelling | `pa-oral-segment`, `bd-blend-cvc-1`, `letter-formation-A`, `letter-formation-T` ... | 5-6 |
| `hw-write-name` Write my name | Handwriting | `hw-pencil-grip` | 5-6 |
| `vo-opposites` Opposites | Vocabulary | `vo-categories` | 5-6 |

Each letter above also has `letter-recognition-X` (recognise capital and small) and `letter-formation-X` (write it) skills.

Decodable words:
- `bd-blend-cvc-2`: mat, map, man, mad, dad, dip, dog, dig, got, pot, top, not, cat, cot, cap, can, kid, kit, mop, pig, gap, did, dim
- `tw-set-1`: the, to, I, no, go, into

### Stage 4: Letter set 3

Letters e u r h b f l. Decodable sentences. (27 skills)

Letters and sounds: **e** /ɛ/, **u** /ʌ/, **r** /r/, **h** /h/, **b** /b/, **f** /f/, **l** /l/

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `letter-sound-e` Say the sound for e | Letter sounds | `letter-recognition-E`, `letter-sound-k` | 5-6 |
| `letter-sound-u` Say the sound for u | Letter sounds | `letter-recognition-U`, `letter-sound-e` | 5-6 |
| `letter-sound-r` Say the sound for r | Letter sounds | `letter-recognition-R`, `letter-sound-u` | 5-6 |
| `letter-sound-h` Say the sound for h | Letter sounds | `letter-recognition-H`, `letter-sound-r` | 5-6 |
| `letter-sound-b` Say the sound for b | Letter sounds | `letter-recognition-B`, `letter-sound-h` | 5-6 |
| `letter-sound-f` Say the sound for f | Letter sounds | `letter-recognition-F`, `letter-sound-b` | 5-6 |
| `letter-sound-l` Say the sound for l | Letter sounds | `letter-recognition-L`, `letter-sound-f` | 5-6 |
| `bd-blend-cvc-3` Blend three-sound words (set 3) | Blending and decoding | `bd-blend-cvc-2`, `letter-sound-a`, `letter-sound-s`, `letter-sound-t` ... | 5-6 |
| `tw-set-2` Read tricky words (set 2) | Tricky words | `tw-set-1`, `bd-blend-cvc-2` | 5-6 |
| `sp-tricky-set-1` Spell first tricky words | Spelling | `tw-set-1`, `sp-segment-cvc` | 5-6 |
| `fl-accurate-sentences` Read decodable sentences accurately | Fluency | `bd-blend-cvc-3`, `tw-set-2` | 5-6 |
| `co-literal-read` Answer questions about a sentence | Comprehension | `fl-accurate-sentences` | 5-6 |
| `wr-label-caption` Label and caption pictures | Writing and sentences | `sp-segment-cvc` | 5-6 |

Each letter above also has `letter-recognition-X` (recognise capital and small) and `letter-formation-X` (write it) skills.

Decodable words:
- `bd-blend-cvc-3`: bed, red, hen, pen, ten, net, get, set, men, hut, bus, bun, cup, sun, run, rug, hug, hot, hop, hit, big, bat, bag, fan, fun, fit, fig, fog, leg, let, lip, lap, lot, lid, log
- `tw-set-2`: he, she, we, me, be, was, my, you, her, they, all, are

### Stage 5: Letter set 4 and first digraphs

Letters j v w x y z, qu, sh ch th ng. Adjacent consonants. (34 skills)

Letters and sounds: **j** /dʒ/, **v** /v/, **w** /w/, **x** /ks/, **y** /j/, **z** /z/

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `letter-sound-j` Say the sound for j | Letter sounds | `letter-recognition-J`, `letter-sound-l` | 5-6 |
| `letter-sound-v` Say the sound for v | Letter sounds | `letter-recognition-V`, `letter-sound-j` | 5-6 |
| `letter-sound-w` Say the sound for w | Letter sounds | `letter-recognition-W`, `letter-sound-v` | 5-6 |
| `letter-sound-x` Say the sound for x | Letter sounds | `letter-recognition-X`, `letter-sound-w` | 5-6 |
| `letter-sound-y` Say the sound for y | Letter sounds | `letter-recognition-Y`, `letter-sound-x` | 5-6 |
| `letter-sound-z` Say the sound for z | Letter sounds | `letter-recognition-Z`, `letter-sound-y` | 5-6 |
| `bd-adjacent-consonants` Blend adjacent consonants | Blending and decoding | `bd-blend-cvc-3` | 5-6 |
| `letter-sound-sh` Say the sound for sh | Letter sounds | `letter-sound-l` | 5-6 |
| `letter-sound-ch` Say the sound for ch | Letter sounds | `letter-sound-sh` | 5-6 |
| `letter-sound-th` Say the sound for th | Letter sounds | `letter-sound-ch` | 5-6 |
| `letter-sound-ng` Say the sound for ng | Letter sounds | `letter-sound-th` | 5-6 |
| `letter-sound-qu` Say the sound for qu | Letter sounds | `letter-sound-ng` | 5-6 |
| `bd-digraph-sh` Read words with sh | Blending and decoding | `letter-sound-sh`, `bd-blend-cvc-3` | 5-6 |
| `bd-digraph-ch` Read words with ch | Blending and decoding | `letter-sound-ch`, `bd-blend-cvc-3` | 5-6 |
| `bd-digraph-th` Read words with th | Blending and decoding | `letter-sound-th`, `bd-blend-cvc-3` | 5-6 |
| `bd-digraph-ng` Read words with ng | Blending and decoding | `letter-sound-ng`, `bd-blend-cvc-3` | 5-6 |
| `sp-digraphs` Spell words with digraphs | Spelling | `sp-segment-cvc`, `letter-sound-sh`, `letter-sound-ch` | 5-6 |
| `hw-spacing-size` Space and size letters | Handwriting | `hw-write-name` | 5-6 |
| `vo-meaning-in-context` Work out a word from the story | Vocabulary | `vo-categories` | 7-9 |
| `fl-pace` Read at a steady pace | Fluency | `fl-accurate-sentences` | 5-6 |
| `co-sequence` Put events in order | Comprehension | `co-literal-read` | 5-6 |
| `wr-sentence-basics` Write a sentence | Writing and sentences | `wr-label-caption`, `hw-spacing-size`, `tw-set-2` | 5-6 |

Each letter above also has `letter-recognition-X` (recognise capital and small) and `letter-formation-X` (write it) skills.

Decodable words:
- `bd-adjacent-consonants`: stop, step, spin, snap, spot, skip, slip, slap, flag, flat, clap, plan, trip, drip, grin, crab, frog, drum, plum, glad, grub
- `bd-digraph-sh`: ship, shop, shed, fish, dish, shut, shell
- `bd-digraph-ch`: chip, chop, chat, much, such, rich, chin
- `bd-digraph-th`: this, that, then, thin, path
- `bd-digraph-ng`: ring, sing, song, long, king, hang, rung

### Stage 6: Vowel digraphs and tricky words

ai ee igh oa oo ar or ur ow oi ear air ure er. Fluency begins. (20 skills)

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `letter-sound-ai` Say the sound for ai | Letter sounds | `letter-sound-qu` | 7-9 |
| `letter-sound-ee` Say the sound for ee | Letter sounds | `letter-sound-ai` | 7-9 |
| `letter-sound-igh` Say the sound for igh | Letter sounds | `letter-sound-ee` | 7-9 |
| `letter-sound-oa` Say the sound for oa | Letter sounds | `letter-sound-igh` | 7-9 |
| `letter-sound-oo` Say the sound for oo | Letter sounds | `letter-sound-oa` | 7-9 |
| `letter-sound-ar` Say the sound for ar | Letter sounds | `letter-sound-oo` | 7-9 |
| `letter-sound-or` Say the sound for or | Letter sounds | `letter-sound-ar` | 7-9 |
| `letter-sound-ur` Say the sound for ur | Letter sounds | `letter-sound-or` | 7-9 |
| `letter-sound-ow` Say the sound for ow | Letter sounds | `letter-sound-ur` | 7-9 |
| `letter-sound-oi` Say the sound for oi | Letter sounds | `letter-sound-ow` | 7-9 |
| `letter-sound-ear` Say the sound for ear | Letter sounds | `letter-sound-oi` | 7-9 |
| `letter-sound-air` Say the sound for air | Letter sounds | `letter-sound-ear` | 7-9 |
| `letter-sound-ure` Say the sound for ure | Letter sounds | `letter-sound-air` | 7-9 |
| `letter-sound-er` Say the sound for er | Letter sounds | `letter-sound-ure` | 7-9 |
| `bd-vowel-digraphs` Read words with vowel digraphs | Blending and decoding | `bd-adjacent-consonants`, `letter-sound-ai`, `letter-sound-ee`, `letter-sound-igh` ... | 7-9 |
| `tw-set-3` Read tricky words (set 3) | Tricky words | `tw-set-2` | 7-9 |
| `sp-vowel-teams` Spell words with vowel digraphs | Spelling | `sp-digraphs`, `bd-vowel-digraphs` | 7-9 |
| `fl-punctuation` Read with expression | Fluency | `fl-pace` | 7-9 |
| `co-predict` Predict what happens next | Comprehension | `co-sequence` | 7-9 |
| `wr-sentence-order` Put words in order | Writing and sentences | `wr-sentence-basics` | 5-6 |

### Stage 7: Split digraphs and alternative spellings

Wider spelling choices. Inference and prediction. (7 skills)

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `bd-multisyllable` Read two-syllable words | Blending and decoding | `bd-vowel-digraphs` | 7-9 |
| `bd-split-digraphs` Read split digraphs | Blending and decoding | `bd-vowel-digraphs` | 7-9 |
| `bd-alt-spellings` Read alternative spellings | Blending and decoding | `bd-split-digraphs` | 7-9 |
| `sp-split-and-alt` Spell with split digraphs and alternatives | Spelling | `sp-vowel-teams`, `bd-split-digraphs` | 7-9 |
| `vo-multiple-meanings` Words with more than one meaning | Vocabulary | `vo-meaning-in-context` | 7-9 |
| `co-inference` Work out what is not said | Comprehension | `co-predict` | 7-9 |
| `wr-sequence-sentences` Write two or three sentences in order | Writing and sentences | `wr-sentence-order`, `co-sequence` | 7-9 |

### Stage 8: Consolidation

Fluency, comprehension and writing across longer texts. (4 skills)

| Skill | Strand | Prerequisites | Age |
|---|---|---|---|
| `hw-joining-intro` Join letters (introduction) | Handwriting | `hw-spacing-size` | 7-9 |
| `fl-repeated-reading` Reread for smoothness | Fluency | `fl-punctuation` | 7-9 |
| `co-main-idea` Say what a text is mostly about | Comprehension | `co-inference` | 7-9 |
| `wr-short-text` Write a short text | Writing and sentences | `wr-sequence-sentences`, `sp-split-and-alt` | 7-9 |

## Lessons: letter set 1 (prototype)

Six letter lessons, taught in this order: **a, s, t, p, i, n**. Each lesson unlocks once the one before it has been practised at least once. Every lesson has the same seven steps, and the steps give evidence for that letter's three skills:

| Step | Skills evidenced |
|---|---|
| welcome, meet, hear | none (listening only) |
| identify | `letter-recognition-X` |
| trace | `letter-formation-X` (capital, then small) |
| word | `letter-sound-x` |
| play | `letter-recognition-X` |

| Lesson | Sound | Example word (picture) | Other pictures in the word step |
|---|---|---|---|
| `letter-a` Letter Aa | /æ/ | apple 🍎 | balloon 🎈, sun ☀️ |
| `letter-s` Letter Ss | /s/ | sun ☀️ | cat 🐱, moon 🌙 |
| `letter-t` Letter Tt | /t/ | tiger 🐯 | fish 🐟, moon 🌙 |
| `letter-p` Letter Pp | /p/ | pig 🐷 | cat 🐱, sun ☀️ |
| `letter-i` Letter Ii | /ɪ/ | insect 🐛 | dog 🐶, moon 🌙 |
| `letter-n` Letter Nn | /n/ | nose 👃 | fish 🐟, hat 🎩 |

The example word is used only for a picture-sound task. No word building. The words, pictures, look-alike letters and stroke order are drafts for review. They live in `web/src/lib/letters.ts` and `flutter_app/lib/features/lessons/data/letters.dart`, which must match.

## Lessons: first reading (prototype)

Two blending lessons follow the letters and unlock in the same way. They use only a, s, t, p, i and n, and every word is on the skill's decodable list above.

| Lesson | Skill | Steps (evidence) | Words |
|---|---|---|---|
| `read-vc` Reading two-sound words | `bd-blend-vc` | welcome, model, find (`bd-blend-vc`) | Model: at, in. Find: at, in, it, an (choices also use is, as) |
| `read-cvc-1` Reading three-sound words | `bd-blend-cvc-1` | welcome, model, blend (`bd-blend-cvc-1`), find (`bd-blend-cvc-1`) | Model: sat, pin. Blend (pictures): tap 🚰, pin 📌, pan 🍳, nap 😴. Find: sit, tin, pat, nip (choices also use sat, pit, pin, tan, tap, nap) |

- **Model:** Ollie says each sound, then the word ("s - a - t ... sat!"). Listening only.
- **Blend:** the child taps each letter to hear its sound, then picks the matching picture from three. After two wrong pictures, Ollie says the word and the right picture glows (a hint).
- **Find:** Ollie says a word and the child picks it from three written words. "Hear it again" is free. After two wrong picks the right word glows (a hint).

Content lives in `web/src/lib/reading.ts` and `flutter_app/lib/features/lessons/data/reading.dart`, which must match.

## Lessons: first spelling and the letter pop game (prototype)

| Lesson | Skill | Steps (evidence) | Content |
|---|---|---|---|
| `write-cvc-1` Spelling three-sound words | `sp-segment-cvc` | welcome, model, spell (`sp-segment-cvc`) | Model: sit. Spell: sat, pin, tap, pan. Each round offers the word's letters plus two others. |
| `play-letters` Letter pop game (review, not on the Journey) | `letter-recognition-X` per letter | welcome, then `pop-a` ... `pop-k`, one per built letter (each gives evidence for that letter's recognition) | Up to three letters already practised: due for review first, then needing practice, then the rest. |

- **Spell:** Ollie says the word ("Spell the word sat"). The child taps a letter for each sound, in order. A right letter fills the next box and says its sound. After two wrong letters, Ollie says the word sound by sound and the next right letter glows (a hint).
- Spelling unlocks after the reading lessons. The pop game opens once any letter has been practised.
- Content lives in `web/src/lib/writing.ts`, `web/src/lib/playGame.ts` and their Flutter twins `writing.dart` and `play_game.dart`.

## Lessons: letter set 2 (prototype)

Taught after the first spelling lesson, in this order: **m, d, g, o, c, k**. They use the same seven steps and the same evidence as set 1. The full teaching order is: set 1, `read-vc`, `read-cvc-1`, `write-cvc-1`, set 2, `read-cvc-2`, `write-cvc-2`. Each lesson unlocks once the one before has been practised.

| Lesson | Sound | Example word (picture) | Other pictures in the word step |
|---|---|---|---|
| `letter-m` Letter Mm | /m/ | moon 🌙 | sun ☀️, pig 🐷 |
| `letter-d` Letter Dd | /d/ | dog 🐶 | cat 🐱, sun ☀️ |
| `letter-g` Letter Gg | /g/ | goat 🐐 | fish 🐟, moon 🌙 |
| `letter-o` Letter Oo | /ɒ/ | octopus 🐙 | cat 🐱, sun ☀️ |
| `letter-c` Letter Cc | /k/ | cat 🐱 | dog 🐶, sun ☀️ |
| `letter-k` Letter Kk | /k/ | kite 🪁 | fish 🐟, moon 🌙 |

| Lesson | Skill | Steps (evidence) | Words |
|---|---|---|---|
| `read-cvc-2` Reading more three-sound words | `bd-blend-cvc-2` | welcome, model, blend (`bd-blend-cvc-2`), find (`bd-blend-cvc-2`) | Model: mat, dog. Blend (pictures): dog 🐶, cat 🐱, cap 🧢, pig 🐷. Find: mop, kid, got, dim (choices also use map, top, kit, did, pot, not, dig) |
| `write-cvc-2` Spelling more three-sound words | `sp-segment-cvc` | welcome, model, spell (`sp-segment-cvc`) | Model: mat. Spell: dog, cat, map, kid. Each round offers the word's letters plus two others. |

Lessons with words name the skill their words come from (`wordsFrom`) in the JSON. The backend checks the map when it starts and refuses to start if a word is not on that skill's decodable list, a decodable word uses a letter outside the skill's letters, a step repeats, or a lesson names an unknown skill or prerequisite.

Content lives in `letters.ts`, `reading.ts`, `writing.ts` (web) and their Flutter twins, which must match.

## Questions for the literacy specialist

1. Is the letter-sound order (a s t p i n / m d g o c k / e u r h b f l / j v w x y z, then digraphs) right for South African learners, and how does it line up with CAPS Grade R and Grade 1 home-language requirements?
2. Are the IPA values right for common South African English accents, especially the short vowels (a, e, i, o, u)?
3. Should letter names or letter sounds come first for ages 3-4?
4. Are the decodable word lists and tricky words suitable, and are there words children in the target group may not know?
5. Which single-storey and double-storey letter forms do schools teach (for example *a* and *g*), and should the handwriting model change?
6. Are the stage, age and review-interval guides reasonable? Is the 80% accuracy and 2-hint threshold a sensible 'secure' rule?
7. Which comprehension and writing skills need splitting or reordering for ages 7-9?
8. What should happen for children who already read? (Placement currently only checks three letters.)

