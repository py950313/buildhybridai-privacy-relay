# Demo video script (as produced, 2:37; hard limit 3:00)

This is the script of the finished video. The voice-over lines below are the ones in the video,
word for word.

How it was made
- Screen: desktop Chrome, browser zoom 125%, UI in English. Chrome, not Brave: Brave has no
  Gemini Nano, so the "On this device" segment cannot be shown there.
- Before recording: open the site, press Ctrl+F5, and let Gemini Nano and the detection model
  finish loading (the status bar must read "On-device AI: ready" and "Detection model: ready").
- DevTools is undocked into its own window and kept behind the page; it is only shown in the
  two shots that need it.
- All text shown is synthetic.
- Voice-over is text-to-speech (Kokoro, voice af_heart), one sentence at a time, with burned-in
  captions. The narration waits for the picture: footage plays at close to real speed and the
  pauses between sentences are sized to the action on screen.
- Sections are separated by short light title cards with a cross-dissolve.

---

## 1. The problem

**Screen:** a chatbot input box with a work email pasted in, cursor moving to "send". The
private details are highlighted one group at a time; label "5 private details in one short email".

**Voice:** You've probably pasted a work email into an AI chatbot to get a quick reply. But look
at what's in it: names, a phone number, an email address. Hit send, and all of that is sitting
on someone else's server. So a lot of people just don't use AI for this kind of work.

## 2. Local first

**Screen:** Stand-In, the status bar ("Full: on-device AI + private detection"). One continuous
take: task "Rewrite", paste the short email, the badge shows "On this device", press run. The
answer. Then the DevTools Network panel with `firebasevertexai` in its filter box: the filtered
list is empty; label "0 requests to the cloud model". (Unfiltered, one small Firestore write
appears: the statistics record, counts only. Do not say the panel is empty without the filter.)

```
hi Karen, sorry for late reply. Tom Becker from Acme Logistics still didnt send the Q3 invoice, can u ping him at tom.becker@acme-logistics-demo.com or his cell +1 415 555 2671? we need it before friday. thx
```

**Voice:** So Stand-In starts on your own machine. Quick jobs, like a rewrite, a summary or a
translation, stay local. They run on Gemini Nano, right inside Chrome, through Firebase AI
Logic. No request went to a cloud model, so the email never left this laptop.

## 3. When the cloud is needed

**Screen:** Scenario "Work email or document", task "Analyze / explain", paste the contract
below, badge "Masked, then cloud", press "Find private details". On the marks screen the cursor
rests on the IBAN (tooltip "regex · iban"), then on the fee (tooltip "nano: FINANCIAL"), then
the status bar ("Detection model: ready"). The fee is clicked to keep it readable (label "your
call: the fee stays readable"). "Send masked text (7 hidden)". The answer, with the restored
details in yellow. The receipt line "7 hidden · 0 of them in the sent text", then the open
receipt, ending on the "Sent (exactly this)" column.

The "Contract" scenario was not used: on recording night its model (gemini-3.5-flash) was
overloaded. This route uses gemini-3.5-flash-lite, which is what the answer badge shows.

The tooltip never names the PII model: when several detectors find the same item the label shows
the highest-ranked one (pattern rules, then Gemini Nano, then the PII model). All three run.

```
This Service Agreement is entered into on 3 March 2027 between Northwind Demo Ltd ("Client") and Priya Raman ("Consultant"). The Client will pay a fixed fee of $48,000 by bank transfer to IBAN GB82 WEST 1234 5698 7654 32 within 45 days. The Consultant is liable for all direct and indirect losses without limit. For 24 months after termination the Consultant will not work for any logistics company worldwide. Notices: legal@northwind-demo.com, priya.raman@consult-demo.io, +44 20 7946 0958. Signed: Mark Ellis, Director.
```

**Voice:** Now, reviewing a contract takes a bigger model. So this one goes to Gemini in the
cloud, but masked first. First, three detectors go through it, right here on the device. Pattern
rules catch the account number. Gemini Nano reads for meaning, and flags the fee. And a small PII
model runs alongside them. You see every mark, and you can change any of them. Then only the
masked version goes out. The answer comes back full of placeholders, and Stand-In swaps the real
names back in on your device. And you get a receipt: what was hidden, a check that none of it is
in the text that was sent, and exactly what left.

## 4. Check it yourself

**Screen:** DevTools Network, the request to firebasevertexai.googleapis.com, Payload tab. One
continuous take in the search pane: type "Priya", Enter, "No matches found"; type "[PERSON_1]",
Enter, one matching line. For the last sentence a panel lists the fourteen checks of
`tests/e2e/privacy.mjs` (labels shortened), ending on "14 of 14 passed". The panel is a graphic,
not a terminal recording.

**Voice:** You can check this yourself. Here's the actual request. Search it for her name. It
isn't in there. Now search for the placeholder. There it is. An automated test reads every
request the page makes, across fourteen checks, and fails if a single marked detail gets through.

## 5. Any language, any chatbot

**Screen:** open the language menu (seven languages), pick 繁體中文, the page switches. The
"add an image or PDF (read on this device)" link. The provider menu, "Copy and paste to any AI".
The copy screen: the masked text, the copy button. The Chinese labels carry an English caption.

No phone is shown: detection on an iPhone was never tested on a real device, so the video makes
no claim about it.

**Voice:** It comes in seven languages. Pick one, and the whole page switches. Photos and PDFs
are read on the device too, and the file is never uploaded. Rather use a different chatbot? Copy
the masked text, take it anywhere, and paste the reply back.

## 6. Measured

**Screen:** the evaluation table from the README, one row at a time.

| | Stand-In | Microsoft Presidio |
|---|---|---|
| English, 299 documents (NVIDIA Nemotron-PII) | 92.4% F1 | 83.8% |
| Traditional Chinese | 89.7% F1 | 72.4% |
| Phones, emails, IDs, cards, accounts found | 96.7% / 100% | 86.9% / 64.3% |

**Voice:** We tested it against Microsoft Presidio, a widely used open-source detector, on
held-out data. Stand-In finds more of the private details, in English, and especially in Chinese.
The full method, and its limits, are in the repo.

## 7. Close

**Screen:** logo, name, tagline, URL, GitHub link.

**Voice:** That's Stand-In. Use cloud AI, without handing over the private details. Try it
yourself, the link is right here. Built with Firebase AI Logic, Gemini Nano, and Gemini.

---

Checklist before upload
- [x] Under 3:00 total (2:37).
- [ ] YouTube visibility Public.
- [x] No real personal data on screen (the browser chrome is cropped out of every shot).
- [x] Numbers on screen match `eval/report.md`. No claim of higher precision: on the Chinese
      texts our precision (82.6%) is below Presidio's (90.4%).
- [x] No iPhone claim.
- [x] Product name is Stand-In everywhere; the URL stays the same.
