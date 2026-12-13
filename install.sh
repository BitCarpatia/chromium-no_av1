#!/usr/bin/env bash
set -euo pipefail

APP_NAME="chromium-no_av1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_TARGET="${XDG_DATA_HOME:-$HOME/.local/share}/${APP_NAME}"
TARGET_DIR="${DEFAULT_TARGET}"
ACTION="install"

usage() {
    cat <<EOF
Usage: ./install.sh [OPTIONS]

Prepares a clean unpacked extension folder for Chromium-based browsers.

Options:
  --dir <path>    Install extension files to <path> (default: ${DEFAULT_TARGET})
  --uninstall     Remove installed extension files from <path> (never deletes a git clone)
  -h, --help      Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
    case "$1" in
        --dir)
            if [[ $# -lt 2 || -z "${2}" ]]; then
                echo "Error: --dir requires a non-empty path." >&2
                exit 2
            fi
            TARGET_DIR="$2"
            shift 2
            ;;
        --uninstall)
            ACTION="uninstall"
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            echo "Unknown option: $1" >&2
            usage >&2
            exit 2
            ;;
    esac
done

copy_to_clipboard() {
    local text="$1"
    if command -v wl-copy >/dev/null 2>&1 && [[ -n "${WAYLAND_DISPLAY:-}" ]]; then
        printf '%s' "$text" | wl-copy 2>/dev/null && return 0
    fi
    if command -v xclip >/dev/null 2>&1 && [[ -n "${DISPLAY:-}" ]]; then
        printf '%s' "$text" | xclip -selection clipboard 2>/dev/null && return 0
    fi
    if command -v xsel >/dev/null 2>&1 && [[ -n "${DISPLAY:-}" ]]; then
        printf '%s' "$text" | xsel --clipboard --input 2>/dev/null && return 0
    fi
    if command -v pbcopy >/dev/null 2>&1; then
        printf '%s' "$text" | pbcopy 2>/dev/null && return 0
    fi
    return 1
}

if [[ "$ACTION" == "uninstall" ]]; then
    if [[ -d "$TARGET_DIR/.git" ]]; then
        echo "Refusing to delete '$TARGET_DIR' because it contains a git repository." >&2
        exit 1
    fi
    if [[ -d "$TARGET_DIR" ]]; then
        rm -rf -- "$TARGET_DIR"
        echo "Removed unpacked extension directory: $TARGET_DIR"
        echo "Note: Also remove 'Chromium No AV1' from your browser's Extensions page if loaded."
    else
        echo "Nothing to remove at: $TARGET_DIR"
    fi
    exit 0
fi

for req in manifest.json block_av1.js; do
    if [[ ! -f "$SCRIPT_DIR/$req" ]]; then
        echo "Missing required file '$req' in $SCRIPT_DIR" >&2
        exit 1
    fi
done

mkdir -p "$TARGET_DIR"
SRC_REAL="$(cd "$SCRIPT_DIR" && pwd -P)"
DST_REAL="$(cd "$TARGET_DIR" && pwd -P)"

if [[ "$SRC_REAL" != "$DST_REAL" ]]; then
    cp -f "$SCRIPT_DIR/manifest.json" "$TARGET_DIR/manifest.json"
    cp -f "$SCRIPT_DIR/block_av1.js" "$TARGET_DIR/block_av1.js"
    echo "Installed unpacked extension files to:"
else
    echo "Extension files are already in place at:"
fi
echo "  $DST_REAL"
echo

if copy_to_clipboard "$DST_REAL"; then
    echo "(Copied that path to your clipboard.)"
    echo
fi

cat <<EOF
Next steps (needed once per browser profile — modern Chromium/Chrome disables silent sideloading):
  1. Open your browser's Extensions page:
       Vivaldi:  vivaldi://extensions
       Chrome:   chrome://extensions
       Brave:    brave://extensions
       Edge:     edge://extensions
  2. Enable "Developer mode" (top-right toggle).
  3. Click "Load unpacked" and select/paste:
       $DST_REAL

Keep that folder on disk so the browser can continue loading it.
Tip (unbranded Chromium / Vivaldi only; unsupported on Google Chrome 137+):
  You can also test temporarily with: --load-extension="$DST_REAL"
EOF
