# IS Lab 8 — Database Security Assessment (OWASP ZAP + Juice Shop)

Authorized lab use only: test only the Juice Shop running on your own VM.

## 1. Setup
Run `./setup_juiceshop.sh` on your Ubuntu VM. It installs Node.js 22, Juice Shop,
nmap and ZAP, then starts Juice Shop on `http://localhost:3000`.

Verify in a second terminal:
```bash
nmap localhost          # port 3000/tcp should be open
```
Open `http://localhost:3000` in the browser.

## 2. ZAP automated scan (handout Part 2)
1. Start ZAP: `zaproxy`
2. On first launch, choose the third option ("No, I do not want to persist…").
3. Tools → Options → Display → tick **Enable app integration in containers** → OK.
4. Home screen → **Automated Scan**.
5. URL: `http://localhost:3000/#/` → click **Attack**.
6. When it finishes, open the **Alerts** tab and click an alert to read details.
7. Screenshot the Alerts list and a couple of expanded alerts for your report.

## 3. Post-lab task — manual SQL injection on the login page
Do this against your own Juice Shop login form only.

1. Go to `http://localhost:3000/#/login`.
2. In the **Email** field enter:  `' OR 1=1--`
3. Put anything in the **Password** field.
4. Click **Log in**.

Expected result: you are logged in as the first user in the database (the admin),
without a valid password. This happens because the app builds its SQL query by
pasting your input straight into the string, so `' OR 1=1--` turns the WHERE
clause always-true and comments out the password check.

Also try these and note what each returns:
| Payload (Email field) | What it does |
| :-- | :-- |
| `' OR 1=1--` | Logs in as the first/admin account |
| `admin@juice-sh.op'--` | Logs in as a named user, password check commented out |
| `'` (single quote alone) | Triggers a SQL syntax error, revealing the DB is SQLite |

Screenshot each attempt and the resulting page/error for the report.

## 4. What to submit (handout requirements)
- Steps you took for the SQL injection attack, **with screenshots**.
- Analysis of the results (what the responses reveal about the app's security).
- A short reflection: how a manual attack differs from an automated ZAP scan and
  why doing it by hand improves your understanding of the vulnerability.

### Why it works (for your analysis section)
The login is vulnerable because user input is concatenated into the SQL query
instead of using parameterized queries. `' OR 1=1--` makes the WHERE condition
always true and `--` comments out the rest, so authentication is bypassed.
**Fix:** use parameterized/prepared statements (bound parameters), validate input,
and never build SQL by string concatenation.
