# 組建並拍圖:bash j.sh 寬 高 "touch 或空字串" 圖.png "JS" [圖2.png "JS2" ...]
D="$(cd "$(dirname "$0")" && pwd)"; (cd "$D/.." && python3 build.py) && timeout 400 python3 "$D/shot.py" "$@"
