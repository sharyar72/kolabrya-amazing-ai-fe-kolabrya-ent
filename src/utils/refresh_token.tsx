import { useEffect } from 'react';
import { HttpService } from 'services/httpservice';
import { UserService } from 'services/userservice';
import { useAppSelector } from 'store/store-hooks';
import { socket } from 'pages/common/socket';

const RefreshToken = () => {
  const { refreshToken, tokenExpiry } = useAppSelector(
    (state) => state?.userReducer?.value || {}
  );

  const performRefresh = async () => {
    if (!refreshToken) return;
    try {
      await HttpService.refreshAuthToken();
    } catch (error) {
      console.error("🔴 Token refresh failed:", error);
    }
  };

  useEffect(() => {
    if (window.__refreshTokenInit__) return;
    window.__refreshTokenInit__ = true;

    const now = Date.now();
    const expiry = new Date(tokenExpiry).getTime();
    
    // 🔸 If token is expired or near expiry (less than 2 minutes remaining), refresh immediately
    if (refreshToken && (expiry - now <= 2 * 60 * 1000)) {
      performRefresh();
    }

    // 🔄 Periodic check every 5 minutes (instead of 50m) to ensure proactive refresh
    const interval = setInterval(() => {
      performRefresh();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshToken, tokenExpiry]);

  return null;
};

export default RefreshToken;
