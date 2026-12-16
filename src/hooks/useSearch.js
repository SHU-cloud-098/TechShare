import { useState, useMemo } from "react";

// 記事検索用のカスタムフック
export function useSearch(articles) {
  const [search, setSearch] = useState("");

  // 検索条件に一致する記事を取得する
  const filteredArticles = useMemo(() => {
    const keyword = search.toLowerCase();

    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(keyword) ||
        article.content.toLowerCase().includes(keyword)
    );
  }, [articles, search]);

  return {
    search,
    setSearch,
    filteredArticles,
  };
}