# AI Lodge — Find Your Frequency

Quiz site for AI Lodge recruitment. Profiles applicants into four archetypes and submits responses to a Google Sheet via Apps Script.

---

## File structure

```
ai-lodge-quiz/
├── index.html          ← The entire quiz UI
├── css/
│   └── styles.css      ← All styles
├── js/
│   └── quiz.js         ← Quiz logic, scoring, submission
├── assets/
│   ├── profile-static.png      ← Generated image: The Static
│   ├── profile-current.png     ← Generated image: The Current
│   ├── profile-signal.png      ← Generated image: The Signal
│   └── profile-frequency.png  ← Generated image: The Frequency
├── Code.gs             ← Google Apps Script (not deployed here — copy into Apps Script editor)
└── README.md
```

---

## Setup steps

### 1. Google Apps Script

1. Open your Google Sheet (create a new one if needed)
2. Copy the **Sheet ID** from the URL (`https://docs.google.com/spreadsheets/d/SHEET_ID/edit`)
3. Go to **Extensions → Apps Script**
4. Delete any default code and paste the contents of `Code.gs`
5. Set `SPREADSHEET_ID` at the top of `Code.gs` to your Sheet ID (required for web apps)
6. Click **Deploy → New deployment**
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy**, authorise when prompted, and copy the Web App URL

### 2. Connect the quiz to the sheet

Open `js/quiz.js` and replace:
```js
const APPS_SCRIPT_URL = "YOUR_APPS_SCRIPT_URL_HERE";
```
with your actual deployment URL from step 1.

### 3. Add profile images

Generate the four profile images using the prompts in the section below and save them as:
- `assets/profile-static.png`
- `assets/profile-current.png`
- `assets/profile-signal.png`
- `assets/profile-frequency.png`

Recommended size: **800 × 960px** (portrait, to fill the card's left column well).

### 4. Deploy to GitHub Pages

```bash
# Create a new repo on github.com first, then:
git init
git add .
git commit -m "Initial quiz deploy"
git remote add origin https://github.com/YOUR_USERNAME/ai-lodge-quiz.git
git push -u origin main
```

Then in your GitHub repo:
- Go to **Settings → Pages**
- Source: **Deploy from branch**
- Branch: `main` / `(root)`
- Click **Save**

Your site will be live at:
`https://YOUR_USERNAME.github.io/ai-lodge-quiz`

### 5. Test end-to-end

- Open the site and complete the quiz
- Check your Google Sheet — a new row should appear within seconds
- Verify the Final Profile column populates correctly

---

## Re-deploying after edits

If you change `Code.gs`:
1. Apps Script editor → **Deploy → Manage deployments**
2. Click the pencil icon → **Version: New version**
3. Click **Deploy**
The URL stays the same.

If you change the quiz site files, just `git push` — GitHub Pages auto-updates within ~60 seconds.

---

## Shortlisting guide

Each row in the Sheet = one applicant. Recommended workflow:

1. Filter by **Final Profile** to see the spread across archetypes
2. All four profiles can pass — you're looking at *who landed where and why*
3. Read the **Q7 Response** column carefully — this is your primary human filter
4. Cross-reference **Score Breakdown** for nuance (a 5S/1F is different from a 3S/3F tie)

### Q7 pass signals
- Genuine reaction to something specific
- A question the thing raised for them
- Honest confusion or surprise

### Q7 flag signals
- No link submitted
- Generic "AI is interesting" non-answer
- Something that reads like it was googled just for the application
