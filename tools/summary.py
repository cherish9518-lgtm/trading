"""실험 결과를 한국어 몇 줄로 요약해 보여 준다. run.sh 가 실행 뒤에 부른다.

    python tools/summary.py runs/<이름>
"""
import json
import sys
from pathlib import Path


def pct(v: float) -> str:
    return f"{abs(v) * 100:.1f}%"


def signed(v: float) -> str:
    return f"{'+' if v > 0 else '−' if v < 0 else ''}{abs(v) * 100:.1f}%"


def main(run_dir: Path) -> int:
    card_path = run_dir / "run_card.json"
    if not card_path.is_file():
        print(f"[{run_dir.name}] 결과 기록(run_card.json)이 없습니다. 실행이 끝까지 가지 못했습니다.")
        return 1
    card = json.loads(card_path.read_text(encoding="utf-8"))
    m = card.get("metrics") or {}
    cfg = json.loads((run_dir / "config.json").read_text(encoding="utf-8"))
    num = lambda k: m.get(k) if isinstance(m.get(k), (int, float)) else None  # noqa: E731
    tr, bm, ex = num("total_return"), num("benchmark_return"), num("excess_return")
    dd, tc, wr = num("max_drawdown"), num("trade_count"), num("win_rate")
    if tr is None:
        print(f"[{run_dir.name}] 지표가 비어 있습니다.")
        return 1
    held = m.get("benchmark_kind") == "equal_weight"
    base = "그냥 들고 있었을 때" if held else "비교 기준"

    lines = [f"비용을 떼고 {pct(tr)} {'벌었습니다' if tr >= 0 else '잃었습니다'}."]
    chip = "이익" if tr >= 0 else "손실"
    if bm is not None and ex is not None:
        lines.append(f"{base}({signed(bm)})보다 {abs(ex) * 100:.1f}%p {'더' if ex >= 0 else '덜'} 벌었습니다.")
        chip = f"{'그냥 보유' if held else '비교 기준'}보다 {'나음' if ex >= 0 else '못함'}"
    if dd is not None:
        lines.append(f"가장 나빴을 때는 고점에서 {pct(dd)} 빠졌습니다.")
    if tc is not None:
        line = f"{round(tc)}번 거래했고"
        line += f" 그중 {round(tc * wr)}번 이익으로 끝났습니다." if wr is not None else " 끝났습니다."
        if tc < 30:
            line += " 거래 수가 적어 우연일 수 있습니다."
        lines.append(line)

    sources = ", ".join(card.get("data_sources") or []) or "기록 없음"
    print()
    print(f"[{run_dir.name}]  {', '.join(cfg.get('codes', []))}  {cfg.get('start_date')} ~ {cfg.get('end_date')}")
    print(f"  결론: {chip}")
    for line in lines:
        print(f"  · {line}")
    print(f"  데이터: {sources}")
    print(f"  차트·거래 내역: ./ui.sh  →  실험 결과  →  {run_dir.name}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(Path(sys.argv[1])))
