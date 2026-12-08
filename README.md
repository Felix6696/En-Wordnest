<p align="center">
  <img src="assets/app-icon.png" width="104" alt="Wordnest app icon: a cream word pocket on a pale green background">
</p>


<h1 align="center">Wordnest · 词间</h1>

<p align="center"><strong>A personal notebook for the English words you meet in real life.</strong></p>

<p align="center">
  <a href="release/词间-Android-1.0.9.apk">Download Android APK</a> ·
  <a href="#run-the-desktop-web-app">Run on your computer</a> ·
  <a href="#how-wordnest-works">Explore the features</a>
</p>


Wordnest is a local-first English vocabulary notebook for Chinese-speaking learners. Instead of following a fixed course, you build a wordbook from the words and phrases you meet in articles, exercises, and everyday life. Look up a word, save the meanings that matter to you, and return to it through reading, listening, matching, and recall.

The current release is **1.0.9**, available as an **Android app** and a **desktop web app you run locally**. No account is required. The interface is primarily in Simplified Chinese, with English headings and bilingual reading and study content. There is no native iOS or iPadOS package in this release.

<p align="center">
  <img src="docs/screenshots/01-welcome.png" width="245" alt="Wordnest welcome screen with the options to start a notebook or import a backup">
  <img src="docs/screenshots/02-home.png" width="245" alt="Wordnest home screen with Daily Reading, Daily Review and Daily Analysis">
  <img src="docs/screenshots/03-study.png" width="245" alt="Study screen with vocabulary collections, four study modes and a bilingual word list">
</p>


*Screenshots throughout this README show the running app at phone and desktop viewport sizes, using an example notebook. They were captured in a browser, not on an Android device. A new installation starts with an empty notebook.*

## Get started

### Install on Android

1. Download [Wordnest Android 1.0.9](release/词间-Android-1.0.9.apk). The APK requires **Android 8.0 or later** (API 26+). Its checksum is listed in [SHA256.txt](release/SHA256.txt).
2. Open the APK on your phone. If Android blocks the installation, allow installs from the app you used to open the file, then try again.
3. Open **词间** from your home screen. Start an empty notebook or restore a Wordnest JSON backup from the welcome screen.

**Updating an existing installation?** Export a full JSON backup first, then install the new APK over the existing app. Do not uninstall the old version first. An APK signed with a different key cannot update the official package in place.

### Run the desktop web app

Download or clone this repository. With **Python 3.9+** installed, open a terminal in the project folder and run:

```sh
python server.py
```

Open **[http://127.0.0.1:8767/](http://127.0.0.1:8767/)** in a modern browser. No third-party Python packages are required. Keep the server running while using the desktop app. For your existing notebook to appear, use the same browser profile and URL, including the port.

This is a **local address**, not a public demo. Each person runs the service on their own computer. GitHub Pages can serve static files but cannot run this project's Python and SQLite dictionary service; publishing this repository does not deploy the full web app.

## How Wordnest works

| Main area        | What you can do                                              |
| ---------------- | ------------------------------------------------------------ |
| **Home** · 首页  | Read today's article, open a review batch, and see what you collected, studied, or reviewed today. |
| **Study** · 学习 | Open a vocabulary group or bookshelf, switch study modes, and pick up where you left off. |
| **Index** · 索引 | Browse your complete A–Z vocabulary list or search for an English term or a Chinese meaning. |
| **My** · 我的    | Open the mastered-word notebook, manage backups, view overall statistics, and change settings. |
| **Add** · 录入   | Open the entry form from any of the four main tabs.          |

### Capture the words you actually encounter

Type an English word or phrase and choose where to save it. When a dictionary entry is available, Wordnest fills in pronunciation notation, Chinese meanings, and word forms. You can edit the result, add or remove part-of-speech and meaning rows, or enter everything manually. Optional fields hold related phrases and personal notes.

Wordnest checks for entries already in the notebook. If you try to add the same word again, it tells you where it is saved and lets you open the existing entry instead of creating a duplicate. You can also look up an underlined term in **Daily Reading** and add it from the vocabulary detail panel.

<p align="center">
  <img src="docs/screenshots/04-add-entry.png" width="265" alt="The Add Entry form showing an automatic dictionary match for glimmer and separate meaning rows">
</p>


### Organize groups and bookshelves

A vocabulary **group** holds up to **30 entries**. You can choose a target group yourself, or let Wordnest assign one. If a group has already reached 30 and you later remove an entry, Wordnest does not pull words from a later group to fill the gap.

- Give a group or shelf a custom title, cover color, and icon. The **G** and **S** markers distinguish groups from shelves.
- Use the organizer to see all collections, change their order, and check live progress such as `20/30` entries and `5/20` mastered. A shelf shows how many groups it contains and how many are mastered.
- Put selected groups in a **bookshelf**. They are then navigated through that shelf rather than shown again as separate top-level collections. Study a single group, or open the shelf's combined vocabulary in one continuous list.
- Reorder groups inside a shelf or move them back out. Dissolving a shelf keeps its groups and vocabulary. The editor also supports copying a collection and pasting it below the selected item.

<p align="center">
  <img src="docs/screenshots/06-organize.png" width="265" alt="Collection organizer showing a bookshelf, two nested groups, and live mastery counts">
</p>


### Study in four different ways

| Mode                           | What you see and do                                          |
| ------------------------------ | ------------------------------------------------------------ |
| **Bilingual** · 双语           | See the word, its phonetic transcription, and its Chinese senses. Tap the speaker to hear the word. |
| **English Definitions** · 英义 | See a short English definition when available. Tap it to open all saved definitions. Use separate controls to hear the sentence, show its Chinese translation, or reveal the word's saved meaning. You can add your own English definition and translation. Some phrases have no automatic English definition. |
| **Memory** · 记忆模式          | Start with the English word and reveal its Chinese meaning only when you tap the row. The speaker remains available before you reveal the answer. |
| **Meaning Match** · 词义匹配   | Pick the correct answer from four choices in either **En → Cn** or **Cn → En**. The quiz uses one concise sense for a multi-sense entry. A wrong choice is marked in red but does not reveal the answers; the options become bilingual once you answer correctly. Optional auto-advance applies only to a first-attempt correct answer. |

Use **Initial Order** (初序) for an insertion-based list, with familiar entries placed later, or **Shuffle** (乱序) to reshuffle on every tap. Wordnest remembers your study location so you can return to it later.

<p align="center">
  <img src="docs/screenshots/05-meaning-match.png" width="265" alt="Four-choice Meaning Match question with direction selector and optional auto-advance">
</p>


#### Track familiarity without losing the original entry

In Bilingual and Memory modes, swipe a row to mark **Remembered** (熟记) or **Forgotten** (忘记). Remembered adds one to the familiarity score; Forgotten subtracts one, down to zero. The app displays the score in Roman numerals. At **III**, the entry appears in **My Mastered Words** and stays in its original group with a mastery marker. Removing it from the mastered list resets it to **II**, so it can qualify again on the next Remembered action.

A non-empty group is mastered when all its entries are mastered, and a non-empty shelf is mastered when every group in it is mastered. Newly mastered collections move to the end; you can still rearrange them by hand. If a collection loses mastery, it can return to the position saved in the organizer order.

#### What counts as a studied word?

For **Today's Studied Vocabulary**, a word must receive credit in **at least three distinct modes on the same local calendar day**:

1. Play the word in **Bilingual** mode and let the audio start.
2. Play its English definition sentence in **English Definitions** mode and let the audio start.
3. Reveal its meaning **or** play its pronunciation in **Memory** mode. These count as one mode, not two.
4. Submit an answer for that word in **Meaning Match**. You do not have to get the first attempt right to receive study credit.

Repeated taps in one mode do not count as additional modes. Adding a word or marking it Remembered does not by itself mark it as studied for that day.

### Review on a spaced schedule

Wordnest uses an **Ebbinghaus-inspired** schedule with checkpoints on **days 1, 3, 7, 14, and 30** after the study date. Qualifying words enter a batch based on the date you studied them. The **30-entry group capacity is not a daily review limit**: a study-date batch can include words from several groups. Older batches can still be due even if you collected or studied nothing yesterday. When nothing is due, the app can offer extra practice from previously scheduled words.

If you prefer to study silently, **Add to Review Plan** (加入复习计划) lets you schedule the words in the current group or shelf view without first completing the three-mode rule. This does not add them to the day's Studied count.

| Stage           | How it works                                                 |
| --------------- | ------------------------------------------------------------ |
| **01 · Review** | Read the bilingual list, listen if needed, and check each word before continuing. |
| **02 · Match**  | Answer four-choice questions in both directions. You must clear the matching queue before moving on. |
| **03 · Recall** | Think of the meaning before revealing it, then choose **Remembered** or **Practise Again**. Words flagged as difficult are due for reinforcement the next day. |

A session can be paused and resumed. The Daily Review preview shows the three stages with example words and does not add anything to your vocabulary or statistics.

<p align="center">
  <img src="docs/screenshots/09-review.png" width="245" alt="Review stage one with a bilingual checklist, audio buttons and a progress bar">
  <img src="docs/screenshots/10-review-match.png" width="245" alt="Review stage two with an English-to-Chinese multiple-choice question">
  <img src="docs/screenshots/11-review-recall.png" width="245" alt="Review stage three after revealing the answer, with buttons to practise again or mark remembered">
</p>


### Read, listen, and learn from context

**Daily Reading** offers a rotating selection of original, intermediate-level English articles. Tap an underlined term to view its details, hear its pronunciation, or add it to your notebook. The floating player lets you start or pause, move backward or forward by sentence, restart from the beginning, and show Chinese translations beneath the corresponding English passages.

**Group Stories** give your own vocabulary a reading context. Once a group contains 30 entries, you can choose to generate a story that aims to use all 30. The default is a locally generated clue story. Saved stories have a reading view with audio controls and a translation toggle when a Chinese version is available. On desktop, an optional story provider can be configured; it is not required for local story generation.

<p align="center">
  <img src="docs/screenshots/08-daily-reading.png" width="265" alt="Daily Reading article with underlined vocabulary and a floating audio and translation player">
</p>


### Find a word and see your progress

**All Words** is an A–Z index across your notebook. Its side rail follows the visible letter section and lets you jump directly to a letter. Search results update as you type: exact English matches come first, followed by English prefixes, English substring matches, and Chinese meaning matches. Within each rank, results stay alphabetical. Search does not change your groups or study order.

**Daily Analysis** shows today's collected, studied, and reviewed vocabulary. The chart and totals update as you use the app, and you can open a category to see the entries behind its count. Daily counts roll over at midnight according to the device's local date. **Overall Statistics** summarizes the notebook, groups, shelves, and the breakdown by part of speech.

In **Settings**, choose Light, Dark, or a warmer, softer eye-comfort theme. Pronunciation settings include American or British English, available voices, a speech-rate slider, and a sample button. Speech is provided by the device or browser; the available voices and their sound vary by platform.

<p align="center">
  <img src="docs/screenshots/07-index.png" width="265" alt="A–Z index filtering the example notebook by an English word prefix">
</p>


### Keep a backup or export a study sheet

| Export                     | Where to find it                                         | What it is for                                               |
| -------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| **Full JSON backup**       | **My → Data Management** (我的 → 数据管理)               | Restoring your notebook on another device or browser. Includes vocabulary, collection structure, saved stories, study and review records, and settings. |
| **Word, PDF, or Markdown** | **Wordbook Export** (词本导出), in the notebook settings | Reading, sharing, or printing selected groups. Each entry includes the English word, phonetic transcription where available, and all saved parts of speech and Chinese senses. It cannot restore the app's data. |

A JSON import **replaces** the destination notebook; it is not a merge. Save a separate copy of the destination notebook before importing. Clearing data is a confirmed action that returns you to the welcome screen. Backups may contain private notes, so do not commit them to a public repository.

<p align="center">
  <img src="docs/screenshots/12-backup.png" width="245" alt="Data Management panel with options to export a backup, import a backup, or clear local data">
  <img src="docs/screenshots/13-wordbook-export.png" width="245" alt="Wordbook Export panel with group selection and Word, PDF and Markdown formats">
</p>


## Local storage and connectivity

Vocabulary and learning records stay in the current app or browser unless you export them. **Android and the desktop browser do not sync automatically.** Uninstalling the app or clearing browser data can remove your notebook, so keep a JSON backup outside the app.

The core notebook, bundled dictionaries, practice, and document exports are designed to work without a cloud account. The desktop dictionary uses the Python service on your computer, not an internet dictionary. Some optional services need connectivity: online translation when a local translation is unavailable, speech voices provided over the network, and the optional external story provider. Generated definitions and translations are not guaranteed for every entry.

## Project structure

<p align="center">
  <img src="docs/screenshots/14-desktop-study.png" width="920" alt="Desktop Wordnest study layout with the collections sidebar and bilingual vocabulary list">
</p>


| Path                                                         | Description                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------ |
| [`index.html`](index.html), [`assets/`](assets/), [`sw.js`](sw.js) | Shared HTML, CSS, JavaScript, dictionary assets, and web caching. |
| [`server.py`](server.py), [`data/`](data/)                   | Local Python server and bundled public SQLite dictionary. The SQLite dictionary is not a user's notebook. |
| [`mobile/`](mobile/)                                         | Android WebView wrapper, native speech and file handling, and the APK build script. |
| [`release/`](release/)                                       | Current signed Android APK and SHA-256 checksum.             |
| [`docs/screenshots/`](docs/screenshots/)                     | Screenshots for this README. They are not needed to run the app. |

### Build the Android app

On Windows, install **JDK 17+** and **Android SDK 35** with the corresponding build tools. Set `JAVA_HOME` and `ANDROID_HOME`, then run:

```sh
python mobile/build.py
```

The release signing credentials are **not** included in this repository. The script keeps the local signing material under `%LOCALAPPDATA%/CijianBuild/signing`. A build signed with a new key is not an in-place update for the distributed APK. When preparing an official update, preserve the original signing key and increment the version name and version code.

If you publish the APK on GitHub, a **Release** is a convenient download page. The APK and the SQLite dictionary exceed GitHub's browser upload limit, so use Git or GitHub Desktop to push the repository rather than uploading every file through the browser.

### Optional story provider

The desktop server can use a compatible `chat/completions` endpoint when `WORDNEST_STORY_URL` and `WORDNEST_STORY_MODEL` are set. `WORDNEST_STORY_KEY` is optional if the provider does not require a key. When you opt in to generate a story with that provider, the selected words and their meanings are sent for generation. Keep API keys out of version control.

## Credits and third-party notices

- The bundled English–Chinese lookup dictionary is based on [ECDICT](https://github.com/skywind3000/ECDICT). See [`data/LICENSE-ecdict.txt`](data/LICENSE-ecdict.txt).
- Notices for bundled fonts and document export libraries are in [`assets/vendor/`](assets/vendor/). Keep these notices with the relevant assets when redistributing them.