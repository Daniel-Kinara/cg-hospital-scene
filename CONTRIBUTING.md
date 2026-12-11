# Team rules

One-time:

    git config --global user.name "Your Name"
    git config --global user.email "the-email-on-your-github"
    git clone https://github.com/Daniel-Kinara/cg-hospital-scene.git
    cd cg-hospital-scene
    npm ci
    npm run dev

Each work session (replace 5 and reception with your number and area):

    git switch main
    git pull
    git switch -c m05-reception        # first time only; later: git switch m05-reception
    git merge main                     # bring in teammates' merged work
    # ...edit your own files...
    git add src/models/reception.js docs/REPORT.md
    git commit -m "Add reception desk"
    git push -u origin m05-reception

Then open a Pull Request on GitHub and write `Closes #5` (your issue number) in it.

- Never commit to `main` directly. Never commit `node_modules`.
- Edit only your own files. Need a change elsewhere? Ask that file's owner.
- Commit small and often, from your own account. It is your contribution record.
- Do not run `npm install <package>` without telling the leader.
- Units are metres. +Y is up. +Z is towards the entrance.
- If you use AI help or a tutorial, credit it and make sure you can explain and change the code live.
