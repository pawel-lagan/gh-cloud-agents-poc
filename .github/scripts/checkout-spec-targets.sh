#!/usr/bin/env bash
set -euo pipefail

if [[ $# -eq 0 ]]; then
  echo "Usage: checkout-spec-targets.sh <catalog-repository> [...]" >&2
  exit 2
fi

workspace="$(git rev-parse --show-toplevel)"
cd "$workspace"
token="${CROSS_REPO_TOKEN:-}"
if [[ -z "$token" ]]; then
  echo "CROSS_REPO_TOKEN is not available. Add it as an Actions and Copilot Agents secret with access to the coordinating and catalog repositories." >&2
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
mkdir -p workdir

for repository in "$@"; do
  case "$repository" in
    cloud-agents-repo1-poc)
      url="https://github.com/Pawel-Lagan_ttpsc/cloud-agents-repo1-poc.git"
      ;;
    cloud-agents-repo2-poc)
      url="https://github.com/Pawel-Lagan_ttpsc/cloud-agents-repo2-poc.git"
      ;;
    *)
      echo "Refusing to clone unknown project repository: $repository" >&2
      exit 2
      ;;
  esac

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
