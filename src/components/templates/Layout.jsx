import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

// 各画面で共通して使用するレイアウト
export default function Layout() {
  const { isLoggedIn, login, logout } = useAuth();

  // ログイン・ログアウトの切り替え
  const toggleLogin = () => {
    if (isLoggedIn) {
      logout();
    } else {
      login();
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>
          <Link to="/" className="header-logo">
            TechShare
          </Link>
        </h1>

        <div className="header-actions">
          {isLoggedIn && (
            <Link to="/create" className="new-article-button">
              ＋ 記事を書く
            </Link>
          )}

          {isLoggedIn && <span className="user-name">ようこそ、Tech Taroさん</span>}

          <button className="login-button" onClick={toggleLogin}>
            {isLoggedIn ? "ログアウト" : "ログイン"}
          </button>
        </div>
      </header>

      <Outlet />
    </div>
  );
}
