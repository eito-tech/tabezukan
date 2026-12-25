const foods = [
  { name: "ラーメン", emoji: "🍜", count: 128 },
  { name: "カレー", emoji: "🍛", count: 96 },
  { name: "寿司", emoji: "🍣", count: 54 },
];

export default function Home() {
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
          </article>
        ))}
      </section>
    </main>
  );
}