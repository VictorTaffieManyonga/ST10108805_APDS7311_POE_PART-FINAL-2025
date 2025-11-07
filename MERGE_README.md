This project contains a helper script to merge files from your local copy of APDSPOE into this workspace.

What it does
- Makes a backup copy of the destination project (timestamped).
- Uses robocopy to copy files from the source to the destination while excluding common large folders (.git, node_modules, build, dist).

How to run (PowerShell, Windows)
1. Open PowerShell as Administrator (recommended to allow required file operations and port binding later).
2. From this repo root run:

   cd "C:\Users\User\Pictures\APDS7311POE-main\scripts"
   .\merge_APDSPOE.ps1 -Source "C:\Users\User\Documents\APDSPOE" -Destination "C:\Users\User\Pictures\APDS7311POE-main"

3. After the merge, inspect the backup folder (destination-backup-YYYYMMDD_HHMMSS) if you need to revert.

Notes & precautions
- The script uses robocopy. It will copy files and overwrite existing files in the destination if they exist in the source.
- It excludes `node_modules`, `.git`, `build`, and `dist`. If you have other large folders you want to exclude, edit `scripts\merge_APDSPOE.ps1` and update the exclusions.
- After merging, run `npm install` in any folders that had package.json changes (e.g., Frontend and API).
- This script does not attempt to merge package.json or resolve conflicts automatically. Please manually inspect and resolve conflicts (package.json, README.md, .env files) after the merge.

If you'd like, I can:
- Add an interactive merge that only copies missing files and prompts on overwrite.
- Try the merge here (I cannot access C:\Users\User\Documents\APDSPOE from this workspace) — you should run the script locally and tell me any errors; I will then help fix them.
