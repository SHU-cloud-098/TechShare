import { createContext, useContext, useState } from "react";

// ログイン情報を共有するContext
const AuthContext = createContext(null);

// ログイン状態を管理するProvider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // ログイン処理
  const login = () => {
    setUser({ name: "Tech Taro" });
  };

  // ログアウト処理
  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ログイン情報を取得するカスタムフック
export function useAuth() {
  return useContext(AuthContext);
}