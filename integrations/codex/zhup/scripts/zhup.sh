#!/bin/zsh -f
# The bootstrap itself needs only macOS tools. Never fetch software on a refresh.
set -eu
set -o pipefail
umask 077
fail() { print -u2 -r -- "$1"; exit 1; }
[[ "$OSTYPE" == darwin* ]] || fail "Mac only."
os_major=$(/usr/bin/sw_vers -productVersion | /usr/bin/cut -d. -f1)
(( os_major >= 13 )) || fail "Requires macOS 13 or newer."
script_dir=${0:A:h}
mode=${1:-}
case "$mode" in
  setup) [[ $# == 1 || ( $# == 2 && ( "$2" == codex || "$2" == claude ) ) ]] || fail "Invalid host." ;;
  refresh|sync|new|unknown|apply) ;;
  *) fail "Expected setup, refresh, sync, new, unknown or apply." ;;
esac
cpu=x64
if [[ "$(/usr/sbin/sysctl -n hw.optional.arm64 2>/dev/null || true)" == 1 ]]; then cpu=arm64; fi
cache="$HOME/Library/Application Support/zh-app-finder/runtime"
private_node="$cache/node-v24.24.0-$cpu"
node_bin=""
unset NODE_OPTIONS NODE_PATH
for candidate in "${commands[node]:-}" /opt/homebrew/bin/node /usr/local/bin/node "$private_node"; do
  if [[ -x "$candidate" ]] && "$candidate" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' >/dev/null 2>&1; then
    node_bin=$candidate
    break
  fi
done

scratch=""
mounted=0
cleanup() {
  if (( mounted )); then /usr/bin/hdiutil detach "$scratch/disk" >/dev/null || return 1; fi
  if [[ -n "$scratch" && -d "$scratch" ]]; then /bin/rm -r -- "$scratch"; fi
}
trap cleanup EXIT
fetch_verified() {
  if [[ -z "$scratch" ]]; then scratch=$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/zhup.XXXXXXXX"); fi
  /usr/bin/curl -qfsSL --proto '=https' --proto-redir '=https' --connect-timeout 20 --max-time 600 --retry 2 "$1" -o "$scratch/$2" || fail "Download failed: $2"
  local sum
  sum=$(/usr/bin/shasum -a 256 "$scratch/$2")
  [[ "${sum%% *}" == "$3" ]] || fail "SHA256 mismatch: $2"
}
if [[ -z "$node_bin" ]]; then
  [[ "$mode" == setup ]] || fail "Node.js 22+ missing. Run full setup to repair."
  node_pkg="node-v24.24.0-darwin-$cpu"
  if [[ "$cpu" == arm64 ]]; then
    digest=a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14
  else
    digest=584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272
  fi
  fetch_verified "https://nodejs.org/dist/v24.24.0/$node_pkg.tar.gz" node.tar.gz "$digest"
  /usr/bin/tar -xzf "$scratch/node.tar.gz" -C "$scratch" "$node_pkg/bin/node"
  /bin/mkdir -p "$cache"
  [[ ! -e "$private_node" && ! -L "$private_node" ]] || fail "Private runtime conflict."
  /bin/mv -n "$scratch/$node_pkg/bin/node" "$private_node"
  node_bin="$private_node"
  "$node_bin" --version >/dev/null || fail "Node.js startup failed."
fi

if [[ "$mode" == setup ]]; then
  target="$HOME/Applications/Raycast.app"
  ray=""
  for bundle in /Applications/Raycast.app "$target"; do
    if [[ -x "$bundle/Contents/MacOS/Raycast" ]]; then ray=$bundle; break; fi
  done
  if [[ -z "$(/usr/bin/lsappinfo find bundleid=com.raycast.macos 2>/dev/null || true)" ]]; then
    if [[ -z "$ray" ]]; then
      [[ ! -e "$target" && ! -L "$target" ]] || fail "Raycast installation conflict."
      if [[ "$cpu" == arm64 && "$os_major" -ge 26 ]]; then
        url='https://x.raycast-releases.com/download?platform=macos&architecture=arm64&version=2.16.2.0'
        digest=708fdb9fff408f9d69bb3b5afbd1cf7378b5f79ba99701e864328c5520b4ee48
      elif [[ "$cpu" == arm64 ]]; then
        url='https://releases.raycast.com/releases/1.104.39/download?build=arm'
        digest=a930acb03fa104c2d9e13f9a564088d76baafade2344691b9af90a198511b5dc
      else
        url='https://releases.raycast.com/releases/1.104.39/download?build=x86_64'
        digest=ce6949c3f176b6d8d104d846e0a02a055a0b62b4a790dcb2f711e00cc54a8f4c
      fi
      fetch_verified "$url" raycast.dmg "$digest"
      /bin/mkdir "$scratch/disk"
      /usr/bin/hdiutil attach -readonly -nobrowse -mountpoint "$scratch/disk" "$scratch/raycast.dmg" >/dev/null
      mounted=1
      app="$scratch/disk/Raycast.app"
      requirement='anchor apple generic and identifier "com.raycast.macos" and certificate leaf[subject.OU] = "SY64MV22J9"'
      /usr/bin/codesign --verify --strict -R="$requirement" "$app" || fail "Raycast signature mismatch."
      /bin/mkdir -p "$HOME/Applications"
      /usr/bin/ditto "$app" "$scratch/Raycast.app"
      /bin/mv -n "$scratch/Raycast.app" "$target"
      ray="$target"
      /usr/bin/codesign --verify --strict -R="$requirement" "$ray" || fail "Raycast copy failed."
      print -u2 "Raycast installed. Complete any macOS or Raycast first-run prompts."
    fi
    /usr/bin/open -g "$ray" || fail "Open Raycast, then retry setup."
    /bin/sleep 3
  fi
fi
cleanup
trap - EXIT
exec "$node_bin" "$script_dir/zhup.cjs" "$@"
