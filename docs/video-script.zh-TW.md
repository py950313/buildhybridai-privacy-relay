# 示範影片腳本（中文版，錄畫面用）

英文版 `video-script.md` 是正本。這份是給錄畫面的人看的操作說明，旁白附中文意思方便對照；
影片裡的旁白用英文（介面也是英文）。目標 2 分 50 秒，上限 3 分鐘。

## 錄之前

- 用 Chrome，不要用 Brave（Brave 沒有 Gemini Nano，錄不到「在本機回答」那段）。
- 視窗 1920x1080，縮放 125%，介面語言選 English。
- 開正式站後按 `Ctrl+F5`，等狀態列出現 "On-device AI: ready" 和 "Detection model: ready"。
  第一次要下載 580 MB，會顯示進度；之後幾秒就好。
- 隱藏書籤列（`Ctrl+Shift+B`），關掉其他分頁和通知。畫面上不能有真名、帳號、頭像。
- 所有文字都是假資料，從下面的區塊複製貼上，不要打真實姓名。
- 每一段錄成一個獨立的檔案，錄壞只重錄那段。
- 之後要配旁白：每個重點畫面停 2 到 3 秒再做下一步，動作慢一點。畫面太長可以剪，太短補不回來。
- 段與段之間點左上角的 Stand-In 標誌回到起始畫面。

---

## 第 1 段（0:00 - 0:20）問題

**畫面：** 任何一個聊天 AI 的輸入框，貼上第 2 段那封假的工作信，游標停在送出鍵上，不要送出。
停 5 秒。畫面上不能露出登入的帳號名稱。
信的上方先打一句指令，看起來才像真的在用：
`Can you rewrite this email so it sounds more professional? I need to send it to my manager.`
不想錄這段的話可以跳過，改用文字卡。

**旁白意思：** 大家每天把工作信、合約、健檢報告貼進 AI 聊天機器人。裡面有姓名、電話、證號、
帳號。一按送出，這些就在別人的伺服器上了。很多人因此乾脆不用 AI 做這些事。

## 第 2 段（0:20 - 0:45）先在本機：裝置自己回答

**畫面：**
1. 開 Stand-In，滑鼠指一下狀態列的 "Full: on-device AI + private detection"。
2. 按 `F12` 開開發者工具，選 Network，停靠在下方，在篩選框輸入 `firebasevertexai`。
3. 任務選 "Rewrite"，貼上下面的短信，確認標籤顯示 "On this device"。
4. 按執行。答案出現，下方篩選後的清單保持空白。停 3 秒。

注意：不篩選的話會看到一筆很小的 Firestore 寫入，那是統計紀錄（只有數量，沒有文字）。
所以不能說「網路面板是空的」，要用篩選來呈現「沒有送到雲端模型」。

```
hi Karen, sorry for late reply. Tom Becker from Acme Logistics still didnt send the Q3 invoice, can u ping him at tom.becker@acme-logistics-demo.com or his cell +1 415 555 2671? we need it before friday. thx
```

**旁白意思：** Stand-In 先用本機。短的改寫、摘要、翻譯由 Chrome 裡的 Gemini Nano 透過
Firebase AI Logic 處理。沒有任何請求送到雲端模型，文字沒有離開這台筆電。

**如果 Chrome 狀態列不是 "On-device AI: ready"：** 這段錄不出來，先跳過並告知，腳本要改。

## 第 3 段（0:45 - 1:35）需要雲端時：遮罩、檢查、送出、還原

**畫面：**
1. 點標誌回起始畫面。情境選 "Contract"，貼上下面的合約。
2. 按 "Find private details"。出現標記畫面：姓名、IBAN、信箱、電話是黃色螢光筆，
   各帶一個黑色代號條。停 3 秒。
3. 點其中一個標記，它變成虛線底線（保留原文不遮）；再點一次恢復遮罩。
4. 快速打開 "Same as..." 合併選單再關掉。
5. 按 "Send masked text"（按鈕列固定在畫面底部）。
6. 答案出現，還原的細節是黃色螢光筆。停 3 秒。
7. 滑鼠指收據那一行："N hidden · 0 of them in the sent text"。
8. 點開收據：左邊原文，右邊 "Sent (exactly this)"，右邊只有代號。停 4 秒。

```
This Service Agreement is entered into on 3 March 2027 between Northwind Demo Ltd ("Client") and Priya Raman ("Consultant"). The Client will pay a fixed fee of $48,000 by bank transfer to IBAN GB82 WEST 1234 5698 7654 32 within 45 days. The Consultant is liable for all direct and indirect losses without limit. For 24 months after termination the Consultant will not work for any logistics company worldwide. Notices: legal@northwind-demo.com, priya.raman@consult-demo.io, +44 20 7946 0958. Signed: Mark Ellis, Director.
```

**旁白意思：** 審合約需要更大的模型，所以送到雲端的 Gemini，但不是原樣送。裝置上跑三個
偵測器：格式規則、小型個資模型、理解語意的 Gemini Nano。每個標記你都看得到、改得了。只送出
遮罩後的版本。答案帶著代號回來，在你的裝置上換回真實名稱。收據會數出藏了幾個、確認送出的
文字裡一個都沒有，並顯示實際送出的內容。

## 第 4 段（1:35 - 1:55）證據

**畫面：** 接著第 3 段，不要重新整理。
1. Network 面板的篩選框維持 `firebasevertexai`，點那筆請求，選 Payload 分頁。
2. 在 Payload 裡按 `Ctrl+F` 搜尋 `Priya`：沒有結果。停 2 秒。
3. 搜尋 `[PERSON_1]`：有結果。停 2 秒。

**旁白意思：** 不用相信我們說的。這是實際送出的請求，裡面沒有那個名字，只有代號。我們的
自動測試會讀頁面發出的每一個請求，共十四項檢查，只要有一個被標記的細節漏出去就失敗。

## 第 5 段（1:55 - 2:20）任何裝置、任何檔案

**畫面（桌機部分，一定要錄）：**
1. 語言選單切到中文（選單裡有七種語言），停 2 秒。
2. 選 "Copy and paste to any AI"（複製貼上到任何 AI），展示複製遮罩後文字的畫面。

**畫面（iPhone 部分，有實測才錄）：** iPhone Safari 開同一個網址，拍一張假的健檢報告，
文字在手機上讀出並標記，"Health report" 情境顯示非醫療建議的提醒。
沒有實機測過就不要錄，也不要在旁白裡說手機能偵測。

**旁白意思：** 不只 Chrome 能用。iPhone 上還沒有本機 AI，所以文字一律先遮罩，但偵測仍在
手機上進行。照片和 PDF 也在裝置上讀取，檔案不會上傳。想用別的聊天機器人？把遮罩後的文字
複製過去，再把回覆貼回來。

## 第 6 段（2:20 - 2:45）實測數字

**畫面：** GitHub 上 README 的評測表格，停 8 秒，滑鼠依序指三列。

| | Stand-In | Microsoft Presidio |
|---|---|---|
| 英文 299 份文件（NVIDIA Nemotron-PII） | 92.4% F1 | 83.8% |
| 繁體中文 | 89.7% F1 | 72.4% |
| 電話、信箱、證號、卡號、帳號的找出率 | 96.7% / 100% | 86.9% / 64.3% |

**旁白意思：** 我們用沒看過的資料和 Microsoft Presidio 比較，它是廣泛使用的開源個資偵測
工具。Stand-In 找到更多個資，英文如此，中文差距更大。完整方法和限制都在儲存庫裡。

不要宣稱精確率比較高：中文的精確率（82.6%）低於 Presidio（90.4%）。

## 第 7 段（2:45 - 2:55）結尾

**畫面：** Stand-In 起始畫面（標誌和名稱），停 5 秒。網址和 GitHub 連結可以後製加字。

**旁白意思：** Stand-In。使用雲端 AI，但不交出私人細節。以 Firebase AI Logic、Gemini Nano
和 Gemini 建成。

---

## 錄完檢查

- 每段一個檔，檔名帶段號（例如 `02_local.mp4`）。
- 畫面上沒有真實個資（Chrome 個人檔案名稱、書籤、通知、其他分頁）。
- 畫面和這份腳本不一致時，以畫面為準，並記下哪裡不同，旁白要跟著改。
