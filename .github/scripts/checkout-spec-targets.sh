#!/usr/bin/env bash
set -euo pipefail

clean_workdir=0
if [[ "${1:-}" == "--clean-workdir" ]]; then
  clean_workdir=1
  shift
fi

if [[ $# -eq 0 && "$clean_workdir" -eq 0 ]]; then
  echo "Usage: checkout-spec-targets.sh [--clean-workdir] <catalog-repository> [...]" >&2
  exit 2
fi

workspace="$(git rev-parse --show-toplevel)"
cd "$workspace"
catalog_file="${REPOSITORY_CATALOG_FILE:-$workspace/spec/project-repositories.json}"

if ! command -v jq >/dev/null 2>&1; then
  echo "jq is required to read spec/project-repositories.json." >&2
  exit 1
fi
if [[ -L "$catalog_file" || ! -f "$catalog_file" ]]; then
  echo "Repository catalog is missing or linked: $catalog_file" >&2
  exit 1
fi
if ! jq -e '(.repositories | type) == "object"' "$catalog_file" >/dev/null; then
  echo "Repository catalog must contain a repositories object: $catalog_file" >&2
  exit 1
fi

# Fail closed unless the external checkouts are ignored by the coordinating repository.
if ! git check-ignore -q -- workdir/.checkout-guard; then
  echo "Refusing to clone: /workdir/ is not ignored by the coordinating repository." >&2
  exit 1
fi

if [[ -L workdir ]]; then
  echo "Refusing to clone through a workdir symlink." >&2
  exit 1
fi

if [[ -e workdir && ! -d workdir ]]; then
  echo "Refusing to replace a non-directory workdir path." >&2
  exit 1
fi

declare -A repository_urls=()
for repository in "$@"; do
  if [[ ! "$repository" =~ ^[A-Za-z0-9][A-Za-z0-9-]*$ ]]; then
    echo "Refusing invalid project repository name: $repository" >&2
    exit 2
  fi
  if ! entry="$(jq -er --arg name "$repository" '
    .repositories[$name]
    | [.owner, .repo, .url]
    | if all(.[]; type == "string") then @tsv else error("invalid repository entry") end
  ' "$catalog_file" 2>/dev/null)"; then
    echo "Refusing to clone unknown project repository: $repository" >&2
    exit 2
  fi
  IFS=$'\t' read -r owner repo url <<< "$entry"
  if [[ ! "$owner" =~ ^[A-Za-z0-9_.-]+$ || ! "$repo" =~ ^[A-Za-z0-9_.-]+$ || "$repo" != "$repository" ]]; then
    echo "Refusing invalid owner/repository entry for $repository in $catalog_file" >&2
    exit 2
  fi
  if [[ "$url" != "https://github.com/$owner/$repo.git" ]]; then
    echo "Refusing unsafe repository URL for $repository in $catalog_file" >&2
    exit 2
  fi
  repository_urls["$repository"]="$url"
done

token="${CROSS_REPO_TOKEN:-}"
if (( ${#repository_urls[@]} > 0 )) && [[ -z "$token" ]]; then
  echo "CROSS_REPO_TOKEN is not available. Add it as an Actions and Copilot Agents secret with access to the coordinating and catalog repositories." >&2
  exit 1
fi

if [[ "$clean_workdir" -eq 1 && -e workdir ]]; then
  # workdir is ignored, not a symlink, and is the only path removed here.
  rm -rf -- workdir
fi
mkdir -p workdir

for repository in "$@"; do
  url="${repository_urls[$repository]}"

  destination="workdir/$repository"
  if [[ -e "$destination" ]]; then
    if [[ -L "$destination" || ! -d "$destination/.git" ]]; then
      echo "Refusing to reuse a non-repository or linked destination: $destination" >&2
      exit 1
    fi
    origin="$(git -C "$destination" remote get-url origin)"
    if [[ "$origin" != "$url" ]] || [[ -n "$(git -C "$destination" status --porcelain --untracked-files=all)" ]]; then
      echo "Refusing to reuse a mismatched or dirty checkout: $destination" >&2
      exit 1
    fi
    continue
  fi

  authorization="basic $(printf 'x-access-token:%s' "$token" | base64 | tr -d '\r\n')"
  if ! GIT_CONFIG_COUNT=1 \
    GIT_CONFIG_KEY_0='http.https://github.com/.extraheader' \
    GIT_CONFIG_VALUE_0="AUTHORIZATION: $authorization" \
    git clone --depth 1 --no-tags -- "$url" "$destination"; then
    unset authorization token
    echo "Clone failed; inspect the partial checkout before retrying: $destination" >&2
    exit 1
  fi
  unset authorization
done

unset token
