#!/bin/bash

# ----------------------------------
# Ensure we are inside a Git repo
# ----------------------------------
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "❌ Not inside a Git repository"
  exit 1
fi

# ----------------------------------
# Ask which GitHub account to use
# ----------------------------------
echo "Choose GitHub account for commit & push:"
echo "1) anjz20 (anjalisharma.dev07@gmail.com)"
echo "2) anjz24 (anjali.s.mindbrain@gmail.com)"
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
  NAME="anjz20"
  EMAIL="anjalisharma.dev07@gmail.com"
  SSH_HOST="github-anjz20"
elif [ "$choice" = "2" ]; then
  NAME="anjz24"
  EMAIL="anjali.s.mindbrain@gmail.com"
  SSH_HOST="github-anjz24"
else
  echo "❌ Invalid choice"
  exit 1
fi

# ----------------------------------
# Get current repo remote URL
# ----------------------------------
REMOTE_URL=$(git remote get-url origin)

# ----------------------------------
# Extract repo path (owner/repo)
# ----------------------------------
if [[ "$REMOTE_URL" == https://github.com/* ]]; then
  REPO_PATH=$(echo "$REMOTE_URL" | sed 's|https://github.com/||' | sed 's|\.git$||')
elif [[ "$REMOTE_URL" == git@github.com:* ]]; then
  REPO_PATH=$(echo "$REMOTE_URL" | sed 's|git@github.com:||' | sed 's|\.git$||')
elif [[ "$REMOTE_URL" == git@github-*:* ]]; then
  REPO_PATH=$(echo "$REMOTE_URL" | sed 's|git@github-[^:]*:||' | sed 's|\.git$||')
else
  echo "❌ Unsupported remote URL format:"
  echo "$REMOTE_URL"
  exit 1
fi

# ----------------------------------
# Build new SSH remote using chosen account
# ----------------------------------
NEW_REMOTE="git@$SSH_HOST:$REPO_PATH.git"

# ----------------------------------
# Apply Git configuration
# ----------------------------------
git config user.name "$NAME"
git config user.email "$EMAIL"
git remote set-url origin "$NEW_REMOTE"

# ----------------------------------
# Ask for commit message
# ----------------------------------
read -p "Enter commit message: " MESSAGE

# ----------------------------------
# Commit & push
# ----------------------------------
git add -A
git commit -m "$MESSAGE"
git push -u origin HEAD
