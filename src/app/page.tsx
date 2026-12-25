"use client";

import { useEffect, useState, type FormEvent } from "react";

const initialFoods = [
  { name: "ラーメン", emoji: "🍜", count: 128 },
  { name: "カレー", emoji: "🍛", count: 96 },
  { name: "寿司", emoji: "🍣", count: 54 },
];

export default function Home() {
  const [foods, setFoods] = useState(initialFoods);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🍽️");
  const [initialCount, setInitialCount] = useState("0");
  const [error, setError] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  function handleEat(foodName: string) {
    setFoods((currentFoods) =>
      currentFoods.map((food) =>
        food.name === foodName ? { ...food, count: food.count + 1 } : food,
      ),
    );
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tabezukan-foods");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFoods(parsed);
        }
      }
    } catch {
      // 保存データが壊れていたら初期値のままにする
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("tabezukan-foods", JSON.stringify(foods));
  }, [foods, isLoaded]);

  function handleAdd(event: FormEvent) {
    event.preventDefault();

    const trimmedName = name.trim();
    const count = Number(initialCount);

    if (!trimmedName) {
      setError("食べ物の名前を入れてね");
      return;
    }
    if (foods.some((food) => food.name === trimmedName)) {
      setError("その食べ物はもう登録されてるよ");
      return;
    }
    if (!Number.isInteger(count) || count < 0) {
      setError("回数は0以上の整数で入れてね");
      return;
    }

    setFoods((currentFoods) => [
      ...currentFoods,
      { name: trimmedName, emoji: emoji || "🍽️", count },
    ]);
    setName("");
    setEmoji("🍽️");
    setInitialCount("0");
    setError("");
  }

  const sortedFoods = [...foods].sort((a, b) => b.count - a.count);
  const totalCount = foods.reduce((sum, food) => sum + food.count, 0);

  return (
    <main className="min-h-screen bg-amber-50 p-6 text-gray-900">
      <h1 className="text-4xl font-bold">たべずかん</h1>
      <p className="mt-2 text-gray-600">人生で何回食べたか、集めよう。</p>
      <p className="mt-1 font-bold">
        合計 {totalCount} 回・{foods.length} 種類
      </p>

      <form
        onSubmit={handleAdd}
        className="mt-8 rounded-2xl bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold">新しい食べ物を登録</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_5rem_8rem_auto]">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="名前（例：唐揚げ）"
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
          <input
            value={emoji}
            onChange={(event) => setEmoji(event.target.value)}
            aria-label="絵文字"
            className="rounded-lg border border-gray-300 px-3 py-2 text-center"
          />
          <input
            value={initialCount}
            onChange={(event) => setInitialCount(event.target.value)}
            type="number"
            min="0"
            aria-label="今までの回数"
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-5 py-2 font-bold text-white hover:bg-orange-600"
          >
            図鑑に追加
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {foods.map((food) => (
          <article
            key={food.name}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <div className="text-4xl">{food.emoji}</div>
            <h2 className="mt-3 text-xl font-bold">{food.name}</h2>
            <p className="mt-1 text-gray-600">人生で {food.count} 回</p>
            <button
              onClick={() => handleEat(food.name)}
              className="mt-4 w-full rounded-full bg-orange-500 py-2 font-bold text-white hover:bg-orange-600"
            >
              食べた！ +1
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}

function getBadge(count: number) {
  if (count >= 100) return "🏆 100回突破";
  if (count >= 50) return "🥈 50回突破";
  if (count >= 10) return "🥉 10回突破";
  return null;
}
