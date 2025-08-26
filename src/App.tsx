import React, { useEffect, useMemo, useState } from "react";

/** 귀여운 용돈기록장 – 블루가 상단에 오는 그라데이션 버전 (TS strict OK) */

type EntryType = "income" | "expense";
type AccountKey = "cash" | "card";

type Child = {
  id: string;
  name: string;
  emoji: string;
  theme: "rose" | "sky" | "amber" | "emerald";
};

type Entry = {
  id: string;
  childId: string;
  date: string;
  type: EntryType;
  category: string;
  amount: number;
  account: AccountKey;
  memo: string;
};

type Store = { children: Child[]; entries: Entry[] };

const LS_KEY = "allowance_cute_theme_cashcard_v1";
const KR = new Intl.NumberFormat("ko-KR");
const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);

// 카테고리 & 계정
const INCOME_CATS: readonly string[] = ["💰 기본용돈", "🌟 용돈벌기", "🎁 특별용돈", "🏆 상금"];
const EXPENSE_CATS: readonly string[] = ["🍭 군것질", "✏️ 문구점", "🧴 생활용품", "🎲 기타"];
const ACCOUNTS: { key: AccountKey; label: string }[] = [
  { key: "cash", label: "🐷 현금" },
  { key: "card", label: "💳 카드" },
];

// 🔹 공통 상단색: 파스텔 블루
const TOP_BLUE = "#e0f2fe";

// 🔹 각 테마의 하단색(끝색)만 정의
function themeEndColor(theme: Child["theme"]) {
  switch (theme) {
    case "rose":     return "#ffe4e6"; // 핑크
    case "sky":      return "#e9d5ff"; // 연보라
    case "amber":    return "#fde68a"; // 노랑
    case "emerald":
    default:         return "#d1fae5"; // 민트
  }
}

export default function App() {
  const [store, setStore] = useLocalStorage<Store>(LS_KEY, {
    children: [
      { id: uid(), name: "노아", emoji: "🐵", theme: "rose" },
      { id: uid(), name: "재인", emoji: "🐰", theme: "sky" },
      { id: uid(), name: "세라", emoji: "🐑", theme: "amber" },
      { id: uid(), name: "조앤", emoji: "🐹", theme: "emerald" },
    ],
    entries: [],
  });

  const [childId, setChildId] = useState<string>(store.children[0].id);
  const [date, setDate] = useState<string>(todayStr());
  const [memo, setMemo] = useState<string>("");
  const [account, setAccount] = useState<AccountKey>("cash");
  const [draftAmount, setDraftAmount] = useState<number>(0);

  const currentChild: Child =
    store.children.find((c: Child) => c.id === childId) ?? store.children[0];

  // 🔹 블루(위) → 테마색(아래) 그라데이션
  const bottom = themeEndColor(currentChild.theme);
  const containerStyle: React.CSSProperties = {
    background: `linear-gradient(180deg, ${TOP_BLUE}, ${bottom})`,
    fontFamily: '"Jua","Cute Font","Gowun Dodum",system-ui,sans-serif',
  };

  // 이번주 현금 순입금 랭킹
  const weekStart = startOfWeek(new Date());
  const weekEnd = endOfWeek(new Date());
  const weeklyRanking = useMemo(() => {
    const m: Record<string, number> = {};
    for (const ch of store.children) m[ch.id] = 0;
    for (const e of store.entries) {
      const d = new Date(e.date + "T00:00:00");
      if (d >= weekStart && d < weekEnd && e.account === "cash") {
        m[e.childId] += e.type === "income" ? e.amount : -e.amount;
      }
    }
    return [...store.children]
      .map((c: Child) => ({ child: c, amount: m[c.id] || 0 }))
      .sort((a, b) => b.amount - a.amount);
  }, [store.entries, store.children]);

  // 액션
  const pushAmount = (n: number) => setDraftAmount((v) => v + n);
  const clearAmount = () => setDraftAmount(0);

  const addEntry = (type: EntryType, category: string) => {
    if (draftAmount <= 0) {
      alert("금액을 먼저 선택하세요! 🪙");
      return;
    }
    const entry: Entry = {
      id: uid(),
      childId: currentChild.id,
      date,
      type,
      category,
      amount: draftAmount,
      account,
      memo,
    };
    setStore({ ...store, entries: [...store.entries, entry] });
    setMemo("");
    clearAmount();
  };

  return (
    <div className="min-h-screen p-4 text-gray-800" style={containerStyle}>
      <h1 className="text-3xl font-extrabold text-center mb-6">🌈 귀여운 용돈기록장 🐾</h1>

      {/* 자녀 선택 */}
      <div className="bg-white/90 rounded-2xl shadow p-4 mb-4">
        <label className="font-bold">👧 자녀 선택: </label>
        <select
          value={childId}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setChildId(e.target.value)}
          className="border rounded-xl px-3 py-2 ml-2 bg-white text-lg md:text-xl font-extrabold"
        >
          {store.children.map((c: Child) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.name}
            </option>
          ))}
        </select>

        {/* 선택 배지 */}
        <div className="mt-3">
          <span className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 bg-white shadow text-2xl md:text-3xl font-extrabold">
            <span>{currentChild.emoji}</span>
            <span>{currentChild.name}</span>
          </span>
        </div>
      </div>

      {/* 날짜 & 메모 */}
      <div className="bg-white/90 rounded-2xl shadow p-4 mb-4 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-2">
        <div>
          <input
            type="date"
            value={date}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDate(e.target.value)}
            className="border rounded-xl px-3 py-2"
          />
        </div>
        <input
          value={memo}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMemo(e.target.value)}
          placeholder="✍️ 메모"
          className="border rounded-xl px-3 py-2"
        />
      </div>

      {/* 금액 패드 */}
      <div className="bg-white/90 rounded-2xl shadow p-4 mb-4">
        <div className="mb-2 font-bold">💵 금액: {KR.format(draftAmount)}원</div>
        {[100, 1000, 10000].map((n: number) => (
          <button
            key={n}
            onClick={() => pushAmount(n)}
            className="rounded-xl bg-indigo-100 hover:bg-indigo-200 px-4 py-2 m-1 font-bold shadow"
          >
            +{KR.format(n)}
          </button>
        ))}
        <button
          onClick={clearAmount}
          className="rounded-xl bg-rose-100 hover:bg-rose-200 px-4 py-2 m-1 font-bold shadow"
        >
          🧹 지우기
        </button>
      </div>

      {/* 계정(=) 현금/카드 */}
      <div className="bg-white/90 rounded-2xl shadow p-4 mb-4">
        <div className="font-bold mb-2">🏦 계정 선택</div>
        {ACCOUNTS.map((a: { key: AccountKey; label: string }) => (
          <button
            key={a.key}
            onClick={() => setAccount(a.key)}
            className={`rounded-xl px-3 py-2 m-1 shadow font-semibold ${
              account === a.key ? "bg-emerald-200" : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* 수입 / 지출 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/90 rounded-2xl shadow p-4">
                  <div className="font-bold mb-2">➕ 수입</div>
                  {INCOME_CATS.map((c: string) => (
                    <button
                      key={c}
                      onClick={() => addEntry("income", c)}
                      className="rounded-xl bg-emerald-100 hover:bg-emerald-200 px-3 py-2 m-1 shadow"
                    >
                      {c}
                    </button>
                  ))}
                </div>
        
                <div className="bg-white/90 rounded-2xl shadow p-4">
                  <div className="font-bold mb-2">➖ 지출</div>
                  {EXPENSE_CATS.map((c: string) => (
                    <button
                      key={c}
                      onClick={() => addEntry("expense", c)}
                      className="rounded-xl bg-rose-100 hover:bg-rose-200 px-3 py-2 m-1 shadow"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
        
              {/* 이번주 모은 돈 왕 */}
              <div className="bg-white/90 rounded-2xl shadow p-4 mt-6">
                <h2 className="font-bold mb-2">👑 이번주 모은 돈 왕</h2>
                {weeklyRanking.map(
                  ({ child, amount }: { child: Child; amount: number }, i: number) => (
                    <div key={child.id} className="text-sm md:text-base">
                      {i + 1}. <span className="font-bold">{child.emoji} {child.name}</span> — {KR.format(amount)}원
                    </div>
                  ),
                )}
                <p className="text-xs text-gray-500 mt-1">
                  * 이번 주(월~일) 동안 <b>현금</b> 계정의 순입금 기준이에요.
                </p>
              </div>
        
              {/* 최근 기록 */}
              <div className="bg-white/90 rounded-2xl shadow p-4 mt-6 mb-10">
                <h2 className="font-bold mb-2">📜 최근 기록</h2>
                <ul className="divide-y divide-gray-200 text-sm">
                  {[...store.entries].slice(-12).reverse().map((e: Entry) => {
                    const child = store.children.find((c: Child) => c.id === e.childId)!;
                    return (
                      <li key={e.id} className="py-1">
                        [{e.date}] {child.emoji} {child.name} —{" "}
                        {e.type === "income" ? "➕" : "➖"}
                        {KR.format(e.amount)}원 ({e.category}, {e.account}) {e.memo}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        }
        
        /* ===== 공용 훅 & 유틸 ===== */
        function useLocalStorage<T>(key: string, initialValue: T) {
          const [state, setState] = useState<T>(() => {
            try {
              const raw = localStorage.getItem(key);
              return raw ? (JSON.parse(raw) as T) : initialValue;
            } catch {
              return initialValue;
            }
          });
          useEffect(() => {
            try {
              localStorage.setItem(key, JSON.stringify(state));
            } catch {}
          }, [key, state]);
          return [state, setState] as const;
        }
        
        function startOfWeek(d: Date) {
          const dt = new Date(d);
          const day = (dt.getDay() + 6) % 7;
          dt.setDate(dt.getDate() - day);
          dt.setHours(0, 0, 0, 0);
          return dt;
        }
        function endOfWeek(d: Date) {
          const s = startOfWeek(d);
          const e = new Date(s);
          e.setDate(s.getDate() + 7);
          return e;
        }