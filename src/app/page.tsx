"use client";

import { useEffect, useState, type FormEvent } from "react";

type ItemType = "dish" | "ingredient" | "drink";
type SortType = "recent" | "rating" | "count" | "name";

type FoodItem = {
  id: string;
  name: string;
  emoji: string;
  count: number;
  type: ItemType;
  category: string;
  tags: string[];
  rating: number | null;
  favorite: boolean;
  memo: string;
  createdAt: string;
  lastEatenAt: string | null;
};

const typeLabels: Record<ItemType, string> = {
  dish: "料理",
  ingredient: "食材",
  drink: "飲み物",
};

const categories: Record<ItemType, string[]> = {
  dish: [
    "麺類",
    "ご飯もの",
    "パン・粉もの",
    "肉料理",
    "魚介料理",
    "野菜料理",
    "鍋・汁物",
    "揚げ物",
    "スイーツ",
    "その他",
  ],
  ingredient: [
    "野菜",
    "果物",
    "肉",
    "魚介",
    "きのこ",
    "乳製品・卵",
    "調味料",
    "その他",
  ],
  drink: [
    "お茶",
    "コーヒー",
    "ジュース",
    "炭酸",
    "乳飲料",
    "アルコール",
    "その他",
  ],
};

const initialFoods: FoodItem[] = [
  {
    id: "sample-ramen",
    name: "ラーメン",
    emoji: "🍜",
    count: 128,
    type: "dish",
    category: "麺類",
    tags: ["外食"],
    rating: 5,
    favorite: true,
    memo: "",
    createdAt: new Date().toISOString(),
    lastEatenAt: null,
  },
  {
    id: "sample-curry",
    name: "カレー",
    emoji: "🍛",
    count: 96,
    type: "dish",
    category: "ご飯もの",
    tags: ["辛い"],
    rating: 4,
    favorite: false,
    memo: "",
    createdAt: new Date().toISOString(),
    lastEatenAt: null,
  },
  {
    id: "sample-sushi",
    name: "寿司",
    emoji: "🍣",
    count: 54,
    type: "dish",
    category: "魚介料理",
    tags: ["和食"],
    rating: 5,
    favorite: false,
    memo: "",
    createdAt: new Date().toISOString(),
    lastEatenAt: null,
  },
];

function normalizeFoods(value: unknown): FoodItem[] {
  if (!Array.isArray(value)) return initialFoods;

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item, index) => {
      const type: ItemType =
        item.type === "ingredient" || item.type === "drink"
          ? item.type
          : "dish";
      const rating =
        typeof item.rating === "number" &&
        item.rating >= 1 &&
        item.rating <= 5
          ? item.rating
          : null;

      return {
        id: typeof item.id === "string" ? item.id : `food-${index}`,
        name: typeof item.name === "string" ? item.name : "名前なし",
        emoji: typeof item.emoji === "string" ? item.emoji : "🍽️",
        count: typeof item.count === "number" ? item.count : 0,
        type,
        category:
          typeof item.category === "string"
            ? item.category
            : categories[type][0],
        tags: Array.isArray(item.tags)
          ? item.tags.filter(
              (tag): tag is string => typeof tag === "string"
            )
          : [],
        rating,
        favorite: item.favorite === true,
        memo: typeof item.memo === "string" ? item.memo : "",
        createdAt:
          typeof item.createdAt === "string"
            ? item.createdAt
            : new Date().toISOString(),
        lastEatenAt:
          typeof item.lastEatenAt === "string" ? item.lastEatenAt : null,
      };
    });
}

function getDefaultEmoji(type: ItemType, category: string) {
  const emojiByCategory: Record<string, string> = {
    麺類: "🍜",
    ご飯もの: "🍚",
    "パン・粉もの": "🍞",
    肉料理: "🍖",
    魚介料理: "🐟",
    野菜料理: "🥗",
    "鍋・汁物": "🍲",
    揚げ物: "🍤",
    スイーツ: "🍰",
    野菜: "🥦",
    果物: "🍎",
    肉: "🥩",
    魚介: "🦐",
    きのこ: "🍄",
    "乳製品・卵": "🥚",
    調味料: "🧂",
    お茶: "🍵",
    コーヒー: "☕",
    ジュース: "🧃",
    炭酸: "🥤",
    乳飲料: "🥛",
    アルコール: "🍺",
  };

  return (
    emojiByCategory[category] ??
    (type === "drink" ? "🥤" : type === "ingredient" ? "🥕" : "🍽️")
  );
}

function formatDate(value: string | null) {
  if (!value) return "まだ記録なし";
  return new Date(value).toLocaleDateString("ja-JP");
}

export default function Home() {
  const [foods, setFoods] = useState<FoodItem[]>(initialFoods);
  const [isLoaded, setIsLoaded] = useState(false);

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [initialCount, setInitialCount] = useState("0");
  const [type, setType] = useState<ItemType>("dish");
  const [category, setCategory] = useState(categories.dish[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [rating, setRating] = useState<number | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [filterType, setFilterType] = useState<ItemType | "all">("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortType>("recent");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tabezukan-foods");
      if (saved) {
        setFoods(normalizeFoods(JSON.parse(saved)));
      }

      const savedTags = localStorage.getItem("tabezukan-tags");
      if (savedTags) {
        const parsedTags = JSON.parse(savedTags);
        if (Array.isArray(parsedTags)) {
          setCustomTags(
            parsedTags.filter(
              (tag): tag is string => typeof tag === "string"
            )
          );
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
    localStorage.setItem("tabezukan-tags", JSON.stringify(customTags));
  }, [foods, customTags, isLoaded]);

  function handleEat(id: string) {
    setFoods((currentFoods) =>
      currentFoods.map((food) =>
        food.id === id
          ? {
              ...food,
              count: food.count + 1,
              lastEatenAt: new Date().toISOString(),
            }
          : food
      )
    );
  }

  function toggleFavorite(id: string) {
    setFoods((currentFoods) =>
      currentFoods.map((food) =>
        food.id === id ? { ...food, favorite: !food.favorite } : food
      )
    );
  }

  function handleTypeChange(nextType: ItemType) {
    setType(nextType);
    setCategory(categories[nextType][0]);
  }

  function addTag(rawTag: string) {
    const tag = rawTag.trim().replace(/^#/, "");
    if (!tag) return;

    setCustomTags((current) =>
      current.includes(tag) ? current : [...current, tag]
    );
    setSelectedTags((current) =>
      current.includes(tag) ? current : [...current, tag]
    );
    setTagInput("");
  }

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  }

  function toggleFilterTag(tag: string) {
    setFilterTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  }

  function clearFilters() {
    setKeyword("");
    setFilterType("all");
    setFilterCategory("all");
    setMinRating(0);
    setFavoriteOnly(false);
    setFilterTags([]);
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault();

    const trimmedName = name.trim();
    const count = Number(initialCount);

    if (!trimmedName) {
      setError("名前を入れてね");
      return;
    }
    if (foods.some((food) => food.name === trimmedName)) {
      setError("その名前はもう登録されてるよ");
      return;
    }
    if (!Number.isInteger(count) || count < 0) {
      setError("回数は0以上の整数で入れてね");
      return;
    }

    const now = new Date().toISOString();

    setFoods((currentFoods) => [
      ...currentFoods,
      {
        id: crypto.randomUUID(),
        name: trimmedName,
        emoji: emoji.trim() || getDefaultEmoji(type, category),
        count,
        type,
        category,
        tags: selectedTags,
        rating,
        favorite,
        memo: memo.trim(),
        createdAt: now,
        lastEatenAt: count > 0 ? now : null,
      },
    ]);

    setName("");
    setEmoji("");
    setInitialCount("0");
    setSelectedTags([]);
    setTagInput("");
    setRating(null);
    setFavorite(false);
    setMemo("");
    setError("");
  }

  const totalCount = foods.reduce((sum, food) => sum + food.count, 0);
  const allTags = Array.from(
    new Set([...customTags, ...foods.flatMap((food) => food.tags)])
  );
  const filterCategories =
    filterType === "all"
      ? Array.from(new Set(Object.values(categories).flat()))
      : categories[filterType];

  const filteredFoods = foods
    .filter((food) => {
      const normalizedKeyword = keyword.trim().toLowerCase();
      const searchableText = [
        food.name,
        food.memo,
        food.category,
        typeLabels[food.type],
        ...food.tags,
      ]
        .join(" ")
        .toLowerCase();

      if (
        normalizedKeyword &&
        !searchableText.includes(normalizedKeyword)
      ) {
        return false;
      }
      if (filterType !== "all" && food.type !== filterType) return false;
      if (
        filterCategory !== "all" &&
        food.category !== filterCategory
      ) {
        return false;
      }
      if (minRating > 0 && (food.rating ?? 0) < minRating) return false;
      if (favoriteOnly && !food.favorite) return false;
      if (!filterTags.every((tag) => food.tags.includes(tag))) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "rating") {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      if (sortBy === "count") return b.count - a.count;
      if (sortBy === "name") return a.name.localeCompare(b.name, "ja");

      const aDate = new Date(a.lastEatenAt ?? a.createdAt).getTime();
      const bDate = new Date(b.lastEatenAt ?? b.createdAt).getTime();
      return bDate - aDate;
    });

  return (
    <main className="min-h-screen bg-amber-50 p-6 text-gray-900">
      <h1 className="text-4xl font-bold">たべ図鑑</h1>
      <p className="mt-2 text-gray-600">
        食べたものを集める、自分だけの図鑑。
      </p>
      <p className="mt-1 font-bold">
        合計 {totalCount} 回・{foods.length} 種類
      </p>

      <form
        onSubmit={handleAdd}
        className="mt-8 rounded-2xl bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold">図鑑に追加</h2>

        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="名前（例：盛岡冷麺）"
          className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-3 text-lg"
        />

        <div className="mt-3 grid grid-cols-2 gap-3">
          <select
            value={type}
            onChange={(event) =>
              handleTypeChange(event.target.value as ItemType)
            }
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            {(Object.keys(typeLabels) as ItemType[]).map((itemType) => (
              <option key={itemType} value={itemType}>
                {typeLabels[itemType]}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            {categories[type].map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>
                {itemCategory}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center gap-1">
          <span className="mr-1 text-sm font-bold">好み</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(rating === star ? null : star)}
              className={
                rating !== null && star <= rating
                  ? "text-3xl text-amber-500"
                  : "text-3xl text-gray-300"
              }
              aria-label={`星${star}`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="メモ（任意。味の印象、どこで食べたかなど）"
          className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          rows={2}
        />

        <div className="mt-4">
          <p className="text-sm font-bold">タグ（任意）</p>

          {selectedTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className="rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white"
                >
                  #{tag} ×
                </button>
              ))}
            </div>
          )}

          <div className="mt-2 flex gap-2">
            <input
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addTag(tagInput);
                }
              }}
              placeholder="新しいタグ（例：岩手、名産、また食べたい）"
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
            />
            <button
              type="button"
              onClick={() => addTag(tagInput)}
              className="rounded-full bg-gray-900 px-4 py-2 text-sm font-bold text-white"
            >
              タグ追加
            </button>
          </div>

          {allTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={
                    selectedTags.includes(tag)
                      ? "rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800"
                      : "rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600"
                  }
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-bold text-gray-500">
            詳しく記録する（任意）
          </summary>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input
              value={emoji}
              onChange={(event) => setEmoji(event.target.value)}
              placeholder={`絵文字（空なら ${getDefaultEmoji(type, category)}）`}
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
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(event) => setFavorite(event.target.checked)}
              />
              お気に入り
            </label>
          </div>
        </details>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-orange-500 px-5 py-3 font-bold text-white hover:bg-orange-600"
        >
          図鑑に追加
        </button>
      </form>

      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">思い出す・絞り込む</h2>
          <button
            onClick={clearFilters}
            className="text-sm font-bold text-orange-600"
          >
            条件をクリア
          </button>
        </div>

        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="キーワード（名前・メモ・タグなど）"
          className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-3"
        />

        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <select
            value={filterType}
            onChange={(event) => {
              setFilterType(event.target.value as ItemType | "all");
              setFilterCategory("all");
            }}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="all">種類：すべて</option>
            {(Object.keys(typeLabels) as ItemType[]).map((itemType) => (
              <option key={itemType} value={itemType}>
                {typeLabels[itemType]}
              </option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="all">カテゴリ：すべて</option>
            {filterCategories.map((itemCategory) => (
              <option key={itemCategory} value={itemCategory}>
                {itemCategory}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(event) => setMinRating(Number(event.target.value))}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value={0}>星：すべて</option>
            <option value={3}>星3以上</option>
            <option value={4}>星4以上</option>
            <option value={5}>星5だけ</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortType)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="recent">最近食べた順</option>
            <option value="rating">星が高い順</option>
            <option value="count">回数が多い順</option>
            <option value="name">名前順</option>
          </select>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={favoriteOnly}
            onChange={(event) => setFavoriteOnly(event.target.checked)}
          />
          お気に入りだけ
        </label>

        {allTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleFilterTag(tag)}
                className={
                  filterTags.includes(tag)
                    ? "rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white"
                    : "rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600"
                }
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <p className="mt-4 text-sm font-bold text-gray-600">
          {filteredFoods.length} 件見つかりました
        </p>
      </section>

      {filteredFoods.length === 0 ? (
        <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
          条件に合うものがありません。条件を少し減らしてみてね。
        </p>
      ) : (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFoods.map((food) => (
            <article
              key={food.id}
              className="rounded-2xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="text-4xl">{food.emoji}</div>
                <button
                  onClick={() => toggleFavorite(food.id)}
                  className={
                    food.favorite
                      ? "text-2xl text-red-500"
                      : "text-2xl text-gray-300"
                  }
                  aria-label="お気に入り切り替え"
                >
                  ♥
                </button>
              </div>

              <h2 className="mt-3 text-xl font-bold">{food.name}</h2>
              <p className="mt-1 text-sm text-gray-500">
                {typeLabels[food.type]}・{food.category}
              </p>
              <p className="mt-1 text-amber-500">
                {food.rating
                  ? "★".repeat(food.rating) +
                    "☆".repeat(5 - food.rating)
                  : "未評価"}
              </p>
              <p className="mt-1 text-gray-600">
                人生で {food.count} 回
              </p>
              <p className="mt-1 text-sm text-gray-500">
                最後に食べた日：{formatDate(food.lastEatenAt)}
              </p>

              {food.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {food.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {food.memo && (
                <p className="mt-3 text-sm text-gray-700">{food.memo}</p>
              )}

              <button
                onClick={() => handleEat(food.id)}
                className="mt-4 w-full rounded-full bg-orange-500 py-2 font-bold text-white hover:bg-orange-600"
              >
                食べた！ +1
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
