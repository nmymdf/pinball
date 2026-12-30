# 模擬玩家:好幾局 × 三種情況。看「秒、過關數、stuck」。在哪裡執行都可以
cd "$(dirname "$0")"; npx esbuild ../game.js --bundle --format=esm --outfile=game.bundle.mjs --log-level=error
npx esbuild ../geo.js --bundle --format=esm --outfile=geo.b.mjs --log-level=error
for a in "easy .09 0 .18" "easy .05 0 .08" "normal .09 0 .18"; do timeout 100 node bot.mjs 5 $a; done
