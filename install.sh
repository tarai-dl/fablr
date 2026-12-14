#!/usr/bin/env bash
# Fablr release installer
# Usage: curl -fsSL https://raw.githubusercontent.com/tarai-dl/fablr/main/install.sh | bash -s -- 2.2.0
# Supported targets: macOS ARM64/x64, Windows x64, Linux x64

set -eo pipefail

if [ "$#" -lt 1 ]; then
  echo "请指定版本号，例如 2.2.0"
  echo "用法: bash install.sh <version>"
  exit 1
fi

VERSION=$(printf '%s' "$1" | sed 's/^v//')
if [[ ! "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+([+-][0-9A-Za-z.-]+)?$ ]]; then
  echo "无效版本号: $1" >&2
  exit 1
fi
TAG="v$VERSION"
REPO="tarai-dl/fablr"
BASE_URL="https://github.com/$REPO/releases/download/$TAG"
ARTIFACT_DIR=$(mktemp -d)
trap 'rm -rf "$ARTIFACT_DIR"' EXIT

# 尝试多个历史附件名，成功后通过 DOWNLOADED_PATH 返回本地路径。
download_first_available() {
  local candidate
  local url_candidate

  for candidate in "$@"; do
    echo "尝试下载 $candidate..."
    url_candidate="${candidate// /%20}"
    if curl -fL --retry 2 -o "$ARTIFACT_DIR/$candidate" "$BASE_URL/$url_candidate"; then
      DOWNLOADED_PATH="$ARTIFACT_DIR/$candidate"
      return 0
    fi
  done

  echo "没有找到当前版本可用的安装包。" >&2
  return 1
}

install_macos() {
  local arch
  local -a candidates
  arch=$(uname -m)
  case "$arch" in
    arm64|aarch64) candidates=("fablr-macOS ARM64.zip" "story-fab-macOS.ARM64.zip") ;;
    x86_64) candidates=("fablr-macOS x64.zip" "story-fab-macOS.x64.zip") ;;
    *) echo "不支持的 macOS 架构: $arch"; exit 1 ;;
  esac

  download_first_available "${candidates[@]}"
  local archive="$DOWNLOADED_PATH"
  local extract_dir="$ARTIFACT_DIR/macos"
  mkdir -p "$extract_dir"
  unzip -q "$archive" -d "$extract_dir"
  local app_bundle
  app_bundle=$(find "$extract_dir" -name '*.app' -type d -print -quit)
  if [ -z "$app_bundle" ]; then
    echo "发行包中没有找到 .app 应用目录"
    exit 1
  fi

  local app_dir="$HOME/Applications"
  local install_dir="$app_dir/Fablr-$VERSION.app"
  if [ -e "$install_dir" ]; then
    echo "目标路径已存在: $install_dir"
    echo "请先移走该目录，或选择其他版本号。"
    exit 1
  fi
  mkdir -p "$app_dir"
  cp -R "$app_bundle" "$install_dir"
  echo "安装完成: $install_dir"
  printf '启动命令: open "%s"\n' "$install_dir"
}

install_linux_deb() {
  download_first_available "Fablr_${VERSION}_amd64.deb" "StoryFab_${VERSION}_amd64.deb"
  local deb="$DOWNLOADED_PATH"
  sudo dpkg -i "$deb" || sudo apt-get -f install -y
  echo "安装完成"
}

install_linux_appimage() {
  download_first_available "fablr-Linux x64.AppImage" "fablr-Linux x64.7z" "StoryFab_${VERSION}_amd64.AppImage"
  local appimage="$DOWNLOADED_PATH"
  if [[ "$appimage" == *.7z ]]; then
    local extractor
    if command -v 7zz >/dev/null 2>&1; then
      extractor=7zz
    elif command -v 7z >/dev/null 2>&1; then
      extractor=7z
    else
      echo "该发行包使用 7z 压缩格式，请先安装 p7zip-full 或 7zip。" >&2
      exit 1
    fi
    local extract_dir="$ARTIFACT_DIR/appimage"
    mkdir -p "$extract_dir"
    "$extractor" x -y "-o$extract_dir" "$appimage"
    appimage=$(find "$extract_dir" -type f -name '*.AppImage' -print -quit)
    if [ -z "$appimage" ]; then
      echo "压缩包中没有找到 AppImage 文件。" >&2
      exit 1
    fi
  fi
  chmod +x "$appimage"
  local bin_dir="$HOME/.local/bin"
  mkdir -p "$bin_dir"
  mv "$appimage" "$bin_dir/fablr"
  echo "安装完成: $bin_dir/fablr"
}

install_windows() {
  download_first_available "Fablr_${VERSION}_x64-setup.exe" "StoryFab_${VERSION}_x64-setup.exe"
  local exe="$DOWNLOADED_PATH"
  if command -v cygpath >/dev/null 2>&1; then
    exe=$(cygpath -w "$exe")
  fi
  echo "启动 Windows 安装程序..."
  powershell -NoProfile -Command "Start-Process -FilePath '$exe' -Wait"
}

main() {
  echo "系统: $(uname -s)"
  echo "版本: $VERSION"
  case "$(uname -s)" in
    Darwin*)
      install_macos
      ;;
    Linux*)
      case "$(uname -m)" in
        x86_64|amd64) ;;
        *) echo "Linux 安装包仅支持 x86_64，当前架构为 $(uname -m)"; exit 1 ;;
      esac
      if command -v dpkg >/dev/null 2>&1; then
        install_linux_deb
      else
        install_linux_appimage
      fi
      ;;
    MINGW*|MSYS*|CYGWIN*)
      install_windows
      ;;
    *)
      echo "不支持的操作系统: $(uname -s)"
      exit 1
      ;;
  esac
}

main
