#!/usr/bin/env bash
# Chạy TRÊN hosting cPanel (CloudLinux "Setup Node.js App"). Hướng dẫn: docs/DEPLOY_CPANEL.md mục 8.
# Hosting KHÔNG build (gói giới hạn ~100 tiến trình/luồng, Turbopack bị chặn): GitHub Actions build rồi đăng bản build lên
# GitHub Releases (tag cpanel-be, cpanel-fe – .github/workflows/build-cpanel.yml); script này tải bản build về và chạy.
#
#   bash ~/ngoc-an-src/deploy/server-deploy.sh setup        tạo 2 app Node (CMS, web) + file biến môi trường mẫu (làm 1 lần)
#   bash ~/ngoc-an-src/deploy/server-deploy.sh deploy [be|fe|all]   tải bản build mới nhất + chuyển sang bản đó (mặc định all)
#   bash ~/ngoc-an-src/deploy/server-deploy.sh auto         cron: chỉ cài khi GitHub có bản build mới
#
# Bố cục trên hosting:
#   ~/ngoc-an-src/                mã nguồn (git clone; KHÔNG sửa tay): script này + ảnh giao diện fe/public/images
#   ~/apps/cms, ~/apps/web        thư mục ứng dụng: app.cjs → current/ (liên kết tới releases/<giờ build>/, giữ 3 bản gần nhất)
#   ~/.ngocan/cms.env, web.env    biến môi trường chạy thật (bí mật; chỉ nằm trên hosting)
# Dữ liệu vẫn ở MongoDB Atlas, ảnh vẫn ở Cloudinary (khách chốt 14/12) – hosting chỉ chạy code.
set -euo pipefail

SRC="${SRC:-$HOME/ngoc-an-src}"
BRANCH="${BRANCH:-main}"
DOMAIN="${DOMAIN:-ngocanmarket.com}"
CMS_DOMAIN="${CMS_DOMAIN:-cms.$DOMAIN}"
SITE_URL="https://$DOMAIN"
CMS_URL="https://$CMS_DOMAIN"
NODE_MAJOR="${NODE_MAJOR:-22}"
REPO="${REPO:-ducnm2412/ngoc-an-farmers1}"
RELEASES="${RELEASES:-https://github.com/$REPO/releases/download}"
ENV_DIR="$HOME/.ngocan"
LOG="$HOME/logs/ngocan-deploy.log"

log() { echo "[$(date '+%d/%m %H:%M:%S')] $*"; }
die() { echo "✖ $*" >&2; exit 1; }

# app → thư mục ứng dụng, tên miền, file biến môi trường
app_dir() { [ "$1" = be ] && echo "$HOME/apps/cms" || echo "$HOME/apps/web"; }
app_domain() { [ "$1" = be ] && echo "$CMS_DOMAIN" || echo "$DOMAIN"; }
app_env() { [ "$1" = be ] && echo "$ENV_DIR/cms.env" || echo "$ENV_DIR/web.env"; }

# Node của CloudLinux (/opt/alt/alt-nodejsXX) – có sẵn kể cả trước khi tạo app
use_node() {
  local d="/opt/alt/alt-nodejs$NODE_MAJOR/root/usr/bin"
  [ -x "$d/node" ] && export PATH="$d:$PATH"
  command -v node >/dev/null || die "Không thấy Node $NODE_MAJOR (đặt NODE_MAJOR=20 nếu hosting chỉ có bản 20)"
  command -v npm >/dev/null || die "Không thấy npm"
}

# Khóa: không cho 2 lần deploy chạy chồng nhau (cron + chạy tay)
LOCK="$HOME/.ngocan/deploy.lock"
lock() {
  mkdir -p "$ENV_DIR"
  if ! mkdir "$LOCK" 2>/dev/null; then
    # khóa cũ hơn 2 giờ = lần trước bị ngắt giữa chừng
    if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +120 2>/dev/null)" ]; then rm -rf "$LOCK"; mkdir "$LOCK"; else die "Đang có lần deploy khác chạy"; fi
  fi
  trap 'rm -rf "$LOCK"' EXIT
}

pull() {
  [ -d "$SRC/.git" ] || die "Chưa clone mã nguồn vào $SRC"
  git -C "$SRC" fetch --quiet origin "$BRANCH"
  git -C "$SRC" reset --quiet --hard "origin/$BRANCH"
  git -C "$SRC" clean -fdxq  # hosting không build: dọn node_modules/.next còn sót
}

write_wrapper() {
  local app=$1 dir; dir=$(app_dir "$app")
  cat > "$dir/app.cjs" <<EOF
// File khởi động cho cPanel "Setup Node.js App" – tạo bởi deploy/server-deploy.sh, đừng sửa tay.
// Nạp biến môi trường từ $(app_env "$app") (biến đặt trong giao diện cPanel được ưu tiên), rồi chạy bản build hiện tại.
const fs = require('node:fs')
const envFile = '$(app_env "$app")'
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)
// Passenger tắt app (rảnh lâu, restart) nhưng next-server không tự thoát → thành tiến trình mồ côi (PPID 1),
// chiếm suất "Number of Processes" của hosting. Thấy mất tiến trình cha thì tự thoát.
const parentPid = process.ppid
setInterval(() => { if (process.ppid !== parentPid) process.exit(0) }, 15000).unref()
require('./current/app.cjs')
EOF
}

# version.txt của bản build mới nhất trên GitHub: "<commit> <sha256 gói> <giờ build>"
remote_version() { curl -fsSL -m 30 "$RELEASES/cpanel-$1/version.txt"; }

deploy_app() {
  local app=$1 dir env_file rel stamp ver commit sum tmp
  dir=$(app_dir "$app"); env_file=$(app_env "$app")
  [ -f "$env_file" ] || die "Chưa có $env_file (chạy: setup, rồi điền giá trị)"
  ver=$(remote_version "$app") || die "Chưa có bản build $app trên GitHub (xem tab Actions của repo $REPO)"
  commit=${ver%% *}; sum=$(echo "$ver" | cut -d' ' -f2)
  log "▶ $app: tải bản build ${commit:0:7}"
  tmp=$(mktemp "$HOME/.ngocan/$app.XXXXXX")
  curl -fsSL -m 600 --retry 3 -o "$tmp" "$RELEASES/cpanel-$app/$app.tar.gz" || { rm -f "$tmp"; die "Tải $app.tar.gz lỗi"; }
  echo "$sum  $tmp" | sha256sum -c --quiet - || { rm -f "$tmp"; die "Gói $app tải về bị lỗi (sai sha256) – chạy lại"; }

  stamp=$(date +%Y%m%d-%H%M%S)
  rel="$dir/releases/$stamp"
  mkdir -p "$rel" "$dir/tmp"
  tar -xzf "$tmp" -C "$rel"; rm -f "$tmp"
  if [ "$app" = fe ]; then
    # Ảnh giao diện (~200 MB) lấy từ mã nguồn, chép 1 bản dùng chung cho mọi bản build (chỉ thêm/ghi file mới hơn)
    mkdir -p "$dir/shared/images"
    cp -ru "$SRC/fe/public/images/." "$dir/shared/images/"
    rm -rf "$rel/public/images"; mkdir -p "$rel/public"
    ln -s "$dir/shared/images" "$rel/public/images"
  fi
  # Thư mục ứng dụng không được có node_modules thật ở gốc (CloudLinux dành tên này cho môi trường ảo) → bản build nằm trong current/
  write_wrapper "$app"
  ln -sfn "releases/$stamp" "$dir/current.tmp"
  mv -T "$dir/current.tmp" "$dir/current"
  touch "$dir/tmp/restart.txt"
  echo "$commit" > "$dir/.deployed-sha"
  # Giữ 3 bản gần nhất (quay lại bản cũ: ln -sfn releases/<bản> current && touch tmp/restart.txt)
  ls -1d "$dir"/releases/*/ | sort | head -n -3 | xargs -r rm -rf
  log "✔ $app: đang chạy bản ${commit:0:7} ($stamp)"

  local url code; url="https://$(app_domain "$app")/"; [ "$app" = be ] && url="${url}admin/dang-nhap"
  sleep 3
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 60 "$url" || true)
  if [ "$code" = 200 ]; then log "✔ $url → 200"; else log "⚠ $url → $code (xem $dir/stderr.log)"; fi
}

cmd_deploy() {
  local target=${1:-all}
  lock; pull
  case "$target" in
    be) deploy_app be ;;
    fe) deploy_app fe ;;
    all) deploy_app be; deploy_app fe ;;
    *) die "deploy be|fe|all" ;;
  esac
}

cmd_auto() {
  mkdir -p "$(dirname "$LOG")"
  exec >> "$LOG" 2>&1
  [ -d "$LOCK" ] && [ -z "$(find "$LOCK" -maxdepth 0 -mmin +120 2>/dev/null)" ] && exit 0
  local app ver todo=()
  for app in be fe; do
    ver=$(remote_version "$app" 2>/dev/null) || continue
    [ "${ver%% *}" != "$(cat "$(app_dir "$app")/.deployed-sha" 2>/dev/null)" ] && todo+=("$app")
  done
  [ ${#todo[@]} -eq 0 ] && exit 0
  if [ ${#todo[@]} -eq 2 ]; then cmd_deploy all; else cmd_deploy "${todo[0]}"; fi
}

cmd_setup() {
  use_node
  mkdir -p "$ENV_DIR" "$HOME/logs" && chmod 700 "$ENV_DIR"
  if [ ! -f "$ENV_DIR/cms.env" ]; then
    cat > "$ENV_DIR/cms.env" <<EOF
# Biến chạy thật của CMS – điền giá trị (copy từ be/.env trên máy dev). KHÔNG điền DEV_LOGIN_*, QUICK_LOGIN_IN_PRODUCTION.
DATABASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=
CMS_API_KEY=
REVALIDATE_SECRET=
ORDER_NOTIFY_EMAIL=
EMAIL_PROVIDER=
EMAIL_FROM=
EMAIL_FROM_NAME=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
RESEND_API_KEY=
FE_URL=$SITE_URL
CMS_PUBLIC_URL=$SITE_URL
EOF
  fi
  if [ ! -f "$ENV_DIR/web.env" ]; then
    cat > "$ENV_DIR/web.env" <<EOF
# Biến chạy thật của web – CMS_API_KEY và REVALIDATE_SECRET trùng với cms.env
CMS_URL=$CMS_URL
CMS_API_KEY=
REVALIDATE_SECRET=
NEXT_PUBLIC_SITE_URL=$SITE_URL
EOF
  fi
  chmod 600 "$ENV_DIR"/*.env
  for app in be fe; do
    local dir; dir=$(app_dir "$app")
    if [ -f "$dir/app.cjs" ] || [ -d "$dir/releases" ]; then log "App $(app_domain "$app") đã có – bỏ qua"; continue; fi
    log "Tạo app Node $(app_domain "$app") → ${dir#$HOME/}"
    if command -v cloudlinux-selector >/dev/null; then
      cloudlinux-selector create --json --interpreter nodejs --version "$NODE_MAJOR" \
        --app-root "${dir#$HOME/}" --domain "$(app_domain "$app")" --app-uri / \
        --app-mode production --startup-file app.cjs ||
        log "⚠ Không tạo được bằng lệnh – tạo tay trong cPanel → Setup Node.js App (root ${dir#$HOME/}, URL $(app_domain "$app"), startup app.cjs)"
    else
      log "⚠ Không có cloudlinux-selector – tạo tay trong cPanel → Setup Node.js App (root ${dir#$HOME/}, URL $(app_domain "$app"), startup app.cjs)"
    fi
    rm -f "$dir/app.js"
  done
  echo
  echo "Tiếp theo: điền giá trị vào $ENV_DIR/cms.env và $ENV_DIR/web.env (nano), rồi chạy: bash $SRC/deploy/server-deploy.sh deploy"
}

case "${1:-}" in
  setup) cmd_setup ;;
  deploy) shift; cmd_deploy "${1:-all}" ;;
  auto) cmd_auto ;;
  *) sed -n '2,7p' "$0"; exit 1 ;;
esac
