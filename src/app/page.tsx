"use client";

import { useState } from "react";

const initialFoods = [
  { name: "ラーメン", emoji: "🍜", count: 128 },
  { name: "カレー", emoji: "🍛", count: 96 },
  { name: "寿司", emoji: "🍣", count: 54 },
];

export default function Home() {
  const [foods, setFoods] = useState(initialFoods);

  function handleEat(name: string) {
    setFoods((currentFoods) =>
      currentFoods.map((food) =>
        food.name === name ? { ...food, count: food.count + 1 } : food
      )
    );
  }

  return (
    <main className="min-h-screen bg-amber-50 p-6 text-gray-900">
      <h1 className="text-4xl font-bold">たべずかん</h1>
      <p className="mt-2 text-gray-600">
        人生で何回食べたか、集めよう。
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {foods.map((food) => (
          <article
            key={food.name}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <div className="text-4xl">{food.emoji}</div>
            <h2 className="mt-3 text-xl font-bold">{food.name}</h2>
            <p className="mt-1 text-gray-600">
              人生で {food.count} 回
            </p>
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