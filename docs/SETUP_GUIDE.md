# Team leader's setup guide

## Step 0. Ask the lecturer (today)
1. The document says groups of **exactly 10**. You have 12. Ask for written approval.
2. Section 7 says the framework is subject to approval. Confirm **Three.js**.
3. Confirm that your group has **Question 04**, and get the presentation date.

## Step 1. Install the software
| Software | Where | Check in a new terminal | Needed by |
|---|---|---|---|
| Chrome, Edge or Firefox (current) | already on most laptops | open https://get.webgl.org/webgl2/ and look for a spinning cube | everyone |
| Visual Studio Code | https://code.visualstudio.com | `code --version` | everyone |
| Node.js LTS (includes npm) | https://nodejs.org | `node -v` (22.12 or newer) and `npm -v` | everyone |
| Git | https://git-scm.com | `git --version` | everyone |
| GitHub account | https://github.com | sign in | everyone |
| GitHub CLI | https://cli.github.com | `gh --version` | leader only |

Windows: accept the installer defaults, then close and reopen every terminal.
If PowerShell says "running scripts is disabled" when you type `npm`, use Command Prompt or Git Bash
(VS Code: Terminal, then the arrow beside +, then choose one).

Optional VS Code extensions (Ctrl+Shift+X): Prettier, GitHub Pull Requests.
You do **not** need Live Server: it is for the raw WebGL route. Vite is your local server.
You do **not** install Three.js by hand: `npm ci` installs it from the lock file.

## Step 2. Run the starter
1. Unzip `cg-hospital-scene.zip` to a short path such as `C:\dev\cg-hospital-scene`. Avoid OneDrive folders.
2. VS Code: File, Open Folder, choose that folder (the one containing `package.json`).
3. Terminal, New Terminal, then:

        npm ci
        npm run dev

4. Open the printed URL (normally http://localhost:5173). You should see a floor with a grid,
   grey boxes where each object will go, and a geometry count on the right. Press F12: no red errors.
5. Stop the server with Ctrl+C.

The starter is already the result of the document's `npm create vite` steps. Do not run those again.

## Step 3. Put it on GitHub
    git config --global user.name "Daniel Kinara Osoro"
    git config --global user.email "YOUR-GITHUB-EMAIL"
    git init -b main
    git add .
    git commit -m "Project setup: Three.js + Vite starter"
    gh auth login
    gh repo create cg-hospital-scene --public --source=. --remote=origin --push

`gh auth login`: choose GitHub.com, HTTPS, login with a web browser.
Public makes branch protection free. If you prefer `--private`, protection may need a paid plan or the
GitHub Student Developer Pack.

## Step 4. Invite members
1. Collect all 11 GitHub usernames.
2. Repository, Settings, Collaborators, Add people.
3. Each member must **accept the invite** (email or https://github.com/notifications).

## Step 5. Create and assign the 12 issues
1. Type each username into `docs/team.json` beside the member number.
2. Preview, then create:

        npm run issues -- --dry-run
        npm run issues

3. Re-running is safe. Use it again when late members accept.
4. Commit the usernames through a branch and pull request, or do it before Step 3's commit.

No GitHub CLI? Open Issues, New issue, and paste each file from `docs/issues/`.

## Step 6. Protect main
Settings, Rules, Rulesets, New branch ruleset: target the default branch, enable
**Require a pull request before merging** (0 approvals), set Enforcement to **Active**.

## Step 7. Message to send the team
> Repo: https://github.com/Daniel-Kinara/cg-hospital-scene
> 1. Accept the GitHub invite. 2. Install VS Code, Node LTS, Git. 3. Follow CONTRIBUTING.md.
> 4. Read your issue. 5. Reply with a screenshot of the app running on your laptop.

## Step 8. Merge order
| Wave | Issues | Notes |
|---|---|---|
| 1 | 2, 3, 5, 6, 7, 8, 9 | can all run in parallel |
| 2 | 4, 10, 11 | easier once real models are in |
| 3 | 12, then 1 | animation needs the named parts; then report and rehearsal |

Set dates by counting backwards from the presentation: code freeze 3 days before.

For each pull request:

    gh pr checkout NUMBER
    git merge main
    npm ci
    npm run dev      # click around, check the console, then Ctrl+C
    npm run build
    git switch main
    gh pr merge NUMBER --merge
    git pull

If there is a conflict, the author resolves it in their branch with you watching.

## Step 9. Earning the 15 marks
| Criterion | Marks | What secures it |
|---|---|---|
| Working implementation and demo | 4 | Rehearse on the exact demo laptop; works offline after `npm ci`; no console errors |
| Graphics understanding | 4 | Every member answers their "Be ready to explain" list and can make a small live change |
| Application, testing, quality | 3 | Filled test table, limits and edge cases, consistent scale, readable UI |
| Presentation and communication | 2 | 12-15 minutes, timed twice, everyone speaks |
| Documentation and code quality | 2 | README, 5-8 page report, credits, contribution statement |

## Step 10. Presentation plan (about 13 minutes)
| Minutes | Content |
|---|---|
| 1 | Problem, objectives, user scenario |
| 2 | Floor plan, hierarchy, scale |
| 5 | Live demo: navigate, switch projection, select, coordinates, counts, wireframe, animations |
| 3 | Mathematics: model, view, projection matrices; lighting; ray casting |
| 1 | Tests and limitations |
| 1 | Contributions |

Practise live changes: move an object (`layout.js`), change a colour, change the FOV, add one box.

## Step 11. Final submission checklist
- [ ] Working project and full source, including `package.json` and `package-lock.json`
- [ ] README with versions and exact run steps
- [ ] Screenshots and short demo video
- [ ] Technical report with design, algorithms, equations, tests, limitations
- [ ] Credits list
- [ ] Contribution statement
- [ ] Zip made **without** `node_modules`, then unzipped and run on another laptop
