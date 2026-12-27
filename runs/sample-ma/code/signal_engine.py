"""설치 확인용 샘플: 5일선이 20일선 위에 있으면 보유, 아니면 현금.

수익을 내려고 만든 규칙이 아니다. 백테스트 틀이 도는지 확인하는 용도다.
"""

from typing import Dict

import pandas as pd


class SignalEngine:
    def __init__(self, fast: int = 5, slow: int = 20):
        self.fast = fast
        self.slow = slow

    def generate(self, data_map: Dict[str, pd.DataFrame]) -> Dict[str, pd.Series]:
        signals = {}
        for code, df in data_map.items():
            close = df["close"]
            fast = close.rolling(self.fast).mean()
            slow = close.rolling(self.slow).mean()
            # 1 = 보유, 0 = 현금. 한국 주식 엔진은 매수만 된다 (공매도 없음).
            signals[code] = (fast > slow).astype(int)
        return signals
