"""내 양식을 Vibe-Trading 화면 소스에 입힌다. ui.sh 가 빌드 전에 부른다.

    python ui/apply.py --hash        ui/ 내용의 지문만 출력 (다시 빌드할지 판단용)
    python ui/apply.py <소스 폴더>    그 소스의 frontend 를 원본으로 되돌린 뒤 내 양식을 입힌다

원본이 바뀌어 고칠 자리를 못 찾으면 조용히 넘어가지 않고 멈춘다.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

UI = Path(__file__).resolve().parent
FILES = ["ko.overrides.json", "navigation.ts", "MetricsCard.tsx", "theme.css", "apply.py"]


def overlay_hash() -> str:
    h = hashlib.sha256()
    for name in FILES:
        h.update(name.encode())
        h.update((UI / name).read_bytes())
    return h.hexdigest()[:12]


def replace_once(path: Path, old: str, new: str) -> None:
    text = path.read_text(encoding="utf-8")
    if text.count(old) != 1:
        sys.exit(f"[내 양식] {path.name}: 고칠 자리를 찾지 못했습니다 ({text.count(old)}곳). 화면 버전이 바뀌었는지 확인하세요.")
    path.write_text(text.replace(old, new), encoding="utf-8")


def apply(src: Path) -> None:
    fe = src / "frontend"
    if not (fe / "src").is_dir():
        sys.exit(f"[내 양식] 화면 소스가 없습니다: {fe}")
    # 여러 번 돌려도 같은 결과가 나오게 원본으로 되돌리고 시작한다.
    subprocess.run(["git", "-C", str(src), "checkout", "-q", "--", "frontend/src"], check=True)

    # 1) 말 바꾸기: 한국어 문구만 덮어쓴다. 없는 항목이면 멈춘다.
    ko_path = fe / "src/i18n/locales/ko.json"
    ko = json.loads(ko_path.read_text(encoding="utf-8"))
    overrides = json.loads((UI / "ko.overrides.json").read_text(encoding="utf-8"))
    missing = []
    for dotted, value in overrides.items():
        node = ko
        *parents, leaf = dotted.split(".")
        for part in parents:
            node = node.get(part) if isinstance(node, dict) else None
            if node is None:
                break
        if not isinstance(node, dict) or leaf not in node:
            missing.append(dotted)
            continue
        node[leaf] = value
    if missing:
        sys.exit("[내 양식] 원본에 없는 문구 항목: " + ", ".join(missing))
    ko_path.write_text(json.dumps(ko, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 2) 메뉴 순서
    (fe / "src/components/layout/navigation.ts").write_text(
        (UI / "navigation.ts").read_text(encoding="utf-8"), encoding="utf-8")
    replace_once(
        fe / "src/components/layout/SidebarNavigation.tsx",
        '(id === "research" ? [items[0], { id: "desk", to: "/desk", icon: Workflow } as const, ...items.slice(1)] : items)',
        '(id === "analysis" ? [...items, { id: "desk", to: "/desk", icon: Workflow } as const] : items)',
    )

    # 3) 지표 카드: 결론 문장 + 한국어 이름 + 한 줄 설명
    card = fe / "src/components/chat/MetricsCard.tsx"
    if "getMetricLabel" not in card.read_text(encoding="utf-8"):
        sys.exit("[내 양식] MetricsCard.tsx 원본 모양이 바뀌었습니다.")
    card.write_text((UI / "MetricsCard.tsx").read_text(encoding="utf-8"), encoding="utf-8")
    # 실험 상세 화면에서는 비교 기준이 "그냥 보유"인지도 함께 넘긴다.
    replace_once(
        fe / "src/pages/RunDetail.tsx",
        "<MetricsCard neutral={shortSample || !run.metrics} metrics={displayedMetrics} />",
        "<MetricsCard neutral={shortSample || !run.metrics} metrics={displayedMetrics}"
        " benchmarkKind={String((run.run_card?.metrics as Record<string, unknown> | undefined)?.benchmark_kind ?? \"\")} />",
    )

    # 4) 색·모서리
    css = fe / "src/index.css"
    css.write_text(css.read_text(encoding="utf-8") + (UI / "theme.css").read_text(encoding="utf-8"), encoding="utf-8")
    print(f"[내 양식] 입혔습니다: 문구 {len(overrides)}개, 메뉴 순서, 지표 카드, 색")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if sys.argv[1] == "--hash":
        print(overlay_hash())
    else:
        apply(Path(sys.argv[1]).resolve())
