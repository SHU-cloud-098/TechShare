import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
  Navigate,
} from "react-router-dom";
import ReactMarkdown from "react-markdown";
import "./App.css";

// APIのURL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/articles";

// 記事一覧画面
function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.content.toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        return response.json();
      })
      .then((data) => setArticles(data))
      .catch((error) => setError(error.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <h2>記事一覧</h2>

      <p className="subtitle">プログラミングやITの知識を共有しよう</p>

      <input
        type="text"
        className="search-input"
        placeholder="記事を検索する..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p>読み込み中...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && filteredArticles.length === 0 && (
        <p className="no-results">検索条件に一致する記事がありません。</p>
      )}
      <div className="article-list">
        {filteredArticles.map((article) => (
          <article className="article-card" key={article.id}>
            <h3>
              <Link to={`/articles/${article.id}`} className="article-link">
                {article.title}
              </Link>
            </h3>

            <p className="article-content">{article.content.slice(0, 100)}</p>

            <div className="article-info">
              <span>投稿者：{article.author}</span>
              <span>{article.createdAt}</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

// 記事詳細画面
function ArticleDetail({ isLoggedIn }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // 記事を削除する処理
  const handleDelete = async () => {
    const confirmed = window.confirm("本当にこの記事を削除しますか？");

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("記事の削除に失敗しました");
      }

      alert("記事を削除しました！");
      navigate("/");
    } catch (error) {
      alert(error.message);
    }
  };
  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("記事を取得できませんでした");
        }
        return response.json();
      })
      .then((data) => {
        if (active) setArticle(data);
      })
      .catch((error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="container">
      <Link to="/" className="back-link">
        ← 記事一覧に戻る
      </Link>

      {loading && <p>読み込み中...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && article && (
        <article className="article-detail">
          <h2>{article.title}</h2>
          {isLoggedIn && article.author === "Tech Taro" && (
            <>
              <Link to={`/articles/${article.id}/edit`} className="edit-button">
                編集する
              </Link>
              <button
                type="button"
                className="delete-button"
                onClick={handleDelete}
              >
                削除する
              </button>
            </>
          )}
          <div className="article-info">
            <span>投稿者：{article.author}</span>
            <span>{article.createdAt}</span>
          </div>

          <div className="markdown-body">
            <ReactMarkdown>{article.content}</ReactMarkdown>
          </div>
        </article>
      )}
    </main>
  );
}
// 新規記事投稿画面
function NewArticle() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  // 記事を保存する処理
  const handleSubmit = async (e) => {
    e.preventDefault();

    // タイトルと本文の入力チェック
    if (!title.trim() || !content.trim()) {
      alert("タイトルと本文を入力してください");
      return;
    }

    const newArticle = {
      title: title,
      content: content,
      author: "Tech Taro",
      createdAt: new Date().toISOString().split("T")[0],
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newArticle),
      });

      if (!response.ok) {
        throw new Error("記事の投稿に失敗しました");
      }

      alert("記事を投稿しました！");
      setTitle("");
      setContent("");
      navigate("/");
    } catch (error) {
      alert(error.message);
    }
  };
  return (
    <main className="container">
      <Link to="/" className="back-link">
        ← 記事一覧に戻る
      </Link>

      <h2>新規記事投稿</h2>

      <form className="article-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">タイトル</label>
          <input
            id="title"
            type="text"
            placeholder="記事のタイトルを入力してください"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">本文（Markdown形式）</label>
          <textarea
            id="content"
            placeholder="記事の本文を入力してください"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            required
          />
        </div>
        <div className="markdown-preview">
          <h3>プレビュー</h3>
          <div className="markdown-body">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
        <button type="submit" className="submit-button">
          記事を投稿する
        </button>
      </form>
    </main>
  );
}
// 記事編集画面
function EditArticle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  // 既存の記事データを取得する
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
          throw new Error("記事の取得に失敗しました");
        }

        const data = await response.json();
        // 投稿者本人でなければ記事一覧に戻す
        if (data.author !== "Tech Taro") {
          navigate("/", { replace: true });
          return;
        }
        setTitle(data.title);
        setContent(data.content);
      } catch (error) {
        alert(error.message);
      }
    };

    fetchArticle();
  }, [id, navigate]);
  // 記事を更新する処理
  const handleUpdate = async (e) => {
    e.preventDefault();

    // タイトルと本文の入力チェック
    if (!title.trim() || !content.trim()) {
      alert("タイトルと本文を入力してください");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          content: content,
        }),
      });

      if (!response.ok) {
        throw new Error("記事の更新に失敗しました");
      }

      alert("記事を更新しました！");
      navigate(`/articles/${id}`);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <main className="container">
      <Link to={`/articles/${id}`} className="back-link">
        ← 記事詳細に戻る
      </Link>

      <h2>記事編集</h2>

      <form className="article-form" onSubmit={handleUpdate}>
        <div className="form-group">
          <label htmlFor="title">タイトル</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">本文（Markdown形式）</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            required
          />
        </div>

        <button type="submit" className="submit-button">
          記事を更新する
        </button>
      </form>
    </main>
  );
}
// アプリ全体の設定
function App() {
  // ログイン状態を管理する
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ログイン・ログアウトを切り替える
  const toggleLogin = () => {
    setIsLoggedIn(!isLoggedIn);
  };

  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <h1>
            <Link to="/" className="header-logo">
              TechShare
            </Link>
          </h1>

          <div className="header-actions">
            {isLoggedIn && (
              <Link to="/articles/new" className="new-article-button">
                ＋ 新規投稿
              </Link>
            )}
            {isLoggedIn && <span className="user-name">Tech Taro</span>}

            <button className="login-button" onClick={toggleLogin}>
              {isLoggedIn ? "ログアウト" : "ログイン"}
            </button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<ArticleList />} />
          <Route
            path="/articles/new"
            element={isLoggedIn ? <NewArticle /> : <Navigate to="/" replace />}
          />
          <Route
            path="/articles/:id"
            element={<ArticleDetail isLoggedIn={isLoggedIn} />}
          />
          <Route
            path="/articles/:id/edit"
            element={isLoggedIn ? <EditArticle /> : <Navigate to="/" replace />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
