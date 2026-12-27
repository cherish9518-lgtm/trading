// 내 양식의 지표 카드: 결론을 문장으로 먼저 말하고, 지표는 한국어 이름 + 한 줄 설명으로 묶어 보여 준다.
// (원본: frontend/src/components/chat/MetricsCard.tsx — ui/apply.py 가 이 파일로 바꿔 넣는다)
import { memo } from "react";
import i18n from "@/i18n";
import { cn } from "@/lib/utils";
import { DISPLAY_ORDER, formatMetricVal, metricSentiment } from "@/lib/formatters";

const SENTIMENT = {
  positive: "text-success",
  neutral: "text-foreground",
  negative: "text-danger",
} as const;
const GLYPH: Partial<Record<string, string>> = { positive: "▲", negative: "▼" };
const SR_KEY: Partial<Record<string, string>> = { positive: "metrics.good", negative: "metrics.poor" };

const LABEL: Record<string, string> = {
  total_return: "총 수익률",
  benchmark_return: "그냥 보유했다면",
  excess_return: "보유 대비",
  annual_return: "연 환산",
  final_value: "마지막 금액",
  max_drawdown: "최대 낙폭",
  max_consecutive_loss: "연속 손실",
  trade_count: "거래 횟수",
  win_rate: "승률",
  profit_loss_ratio: "손익비",
  avg_holding_days: "평균 보유일",
  sharpe: "샤프",
  sortino: "소르티노",
  calmar: "칼마",
  information_ratio: "정보비율",
};

// 먼저 보는 다섯 개. 나머지는 "지표 전부 보기"를 눌러야 나온다.
const KEY = ["total_return", "benchmark_return", "max_drawdown", "trade_count", "win_rate"];
const GROUPS: { title: string; keys: string[] }[] = [
  { title: "얼마 벌었나", keys: ["excess_return", "annual_return", "final_value"] },
  { title: "얼마나 위험했나", keys: ["max_consecutive_loss", "sharpe", "sortino", "calmar"] },
  { title: "거래는 어땠나", keys: ["profit_loss_ratio", "avg_holding_days", "information_ratio"] },
];

type Tone = "positive" | "neutral" | "negative";

interface Props {
  metrics: Record<string, number>;
  compact?: boolean;
  neutral?: boolean;
  /** "equal_weight" = 시험한 종목을 그냥 들고 있었을 때. 그 밖에는 따로 정한 비교 기준. */
  benchmarkKind?: string;
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const pct = (v: number) => `${(Math.abs(v) * 100).toFixed(1)}%`;
const signedPct = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${(Math.abs(v) * 100).toFixed(1)}%`;

/** 숫자를 문장으로. 좋다·나쁘다를 권하지 않고 일어난 일만 적는다. */
function verdict(m: Record<string, number>, held: boolean): { chip: string; tone: Tone; lines: string[] } | null {
  const tr = num(m.total_return);
  if (tr == null) return null;
  const bm = num(m.benchmark_return);
  const ex = num(m.excess_return);
  const dd = num(m.max_drawdown);
  const tc = num(m.trade_count);
  const wr = num(m.win_rate);
  const holdName = held ? "그냥 들고 있었을 때" : "비교 기준";

  const lines: string[] = [];
  lines.push(tr >= 0 ? `비용을 떼고 ${pct(tr)} 벌었습니다.` : `비용을 떼고 ${pct(tr)} 잃었습니다.`);
  let chip = tr >= 0 ? "이익" : "손실";
  let tone: Tone = tr >= 0 ? "positive" : "negative";
  if (bm != null && ex != null) {
    lines.push(ex >= 0
      ? `${holdName}(${signedPct(bm)})보다 ${(ex * 100).toFixed(1)}%p 더 벌었습니다.`
      : `${holdName}(${signedPct(bm)})보다 ${(Math.abs(ex) * 100).toFixed(1)}%p 덜 벌었습니다.`);
    chip = held ? (ex >= 0 ? "그냥 보유보다 나음" : "그냥 보유보다 못함") : (ex >= 0 ? "비교 기준보다 나음" : "비교 기준보다 못함");
    tone = ex >= 0 ? "positive" : "negative";
  }
  if (dd != null) lines.push(`가장 나빴을 때는 고점에서 ${pct(dd)} 빠졌습니다.`);
  if (tc != null) {
    const wins = wr != null ? Math.round(tc * wr) : null;
    lines.push(`${Math.round(tc)}번 거래했고${wins != null ? ` 그중 ${wins}번 이익으로 끝났습니다.` : " 끝났습니다."}`
      + (tc < 30 ? " 거래 수가 적어 우연일 수 있습니다." : ""));
  }
  return { chip, tone, lines };
}

function Tile({ k, v, tone, label }: { k: string; v: number; tone: Tone; label?: string }) {
  return (
    <div data-my="tile" className="min-w-0 rounded-lg bg-background px-3 py-2">
      <p data-my="t-label" className="text-xs font-medium text-foreground">{label ?? LABEL[k] ?? k}</p>
      <p data-my="t-value" className={cn("mt-0.5 font-mono text-base font-semibold tabular-nums", SENTIMENT[tone])}>
        {GLYPH[tone] != null && <span aria-hidden="true" className="me-0.5 align-middle text-[10px]">{GLYPH[tone]}</span>}
        {formatMetricVal(k, v)}
        {SR_KEY[tone] != null && <span className="sr-only"> {i18n.t(SR_KEY[tone]! as never)}</span>}
      </p>
      <p data-my="t-gloss" className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{i18n.t(`metrics.gloss.${k}` as never)}</p>
    </div>
  );
}

export const MetricsCard = memo(function MetricsCard({ metrics, compact = false, neutral = false, benchmarkKind }: Props) {
  const toneOf = (k: string): Tone => (neutral ? "neutral" : metricSentiment(k, metrics[k]));
  const has = (k: string) => typeof metrics[k] === "number";

  // 채팅 안의 작은 카드: 여섯 개만, 한국어 이름으로.
  if (compact) {
    const shown = DISPLAY_ORDER.filter(has).slice(0, 6);
    if (shown.length === 0) return null;
    return (
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border/60 bg-muted/20 p-3">
        {shown.map((k) => (
          <div key={k} className="py-1 text-center" title={i18n.t(`metrics.gloss.${k}` as never)}>
            <p className="text-[10px] font-medium text-muted-foreground">{LABEL[k] ?? k}</p>
            <p className={cn("mt-0.5 font-mono text-sm font-semibold tabular-nums", SENTIMENT[toneOf(k)])}>
              {formatMetricVal(k, metrics[k])}
            </p>
          </div>
        ))}
      </div>
    );
  }

  const held = benchmarkKind === "equal_weight";
  const labelOf = (k: string) => (k === "benchmark_return" && !held ? "비교 기준 수익률" : undefined);
  const key = KEY.filter(has);
  const groups = GROUPS.map((g) => ({ ...g, keys: g.keys.filter(has) })).filter((g) => g.keys.length > 0);
  const restCount = groups.reduce((n, g) => n + g.keys.length, 0);
  if (key.length === 0 && restCount === 0) return null;
  const v = verdict(metrics, held);

  return (
    <div data-my="card" className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4">
      {v && (
        <div data-my="verdict">
          <span data-my="chip" data-tone={neutral ? "neutral" : v.tone} className={cn(
            "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
            neutral ? "bg-muted text-foreground"
              : v.tone === "positive" ? "bg-success/15 text-success" : "bg-danger/15 text-danger",
          )}>{v.chip}</span>
          <ul data-my="lines" className="mt-2 space-y-0.5 text-sm leading-relaxed text-foreground">
            {v.lines.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      )}
      {key.length > 0 && (
        <div data-my="key" className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-1.5">
          {key.map((k) => <Tile key={k} k={k} v={metrics[k]} tone={toneOf(k)} label={labelOf(k)} />)}
        </div>
      )}
      {restCount > 0 && (
        <details data-my="more">
          <summary className="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground">
            지표 전부 보기 ({restCount}개 더)
          </summary>
          <div className="mt-2 space-y-2.5">
            {groups.map((g) => (
              <section key={g.title} aria-label={g.title}>
                <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{g.title}</p>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-1.5">
                  {g.keys.map((k) => <Tile key={k} k={k} v={metrics[k]} tone={toneOf(k)} />)}
                </div>
              </section>
            ))}
          </div>
        </details>
      )}
    </div>
  );
});
