import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { HttpService } from 'services/httpservice';
import { UserService } from 'services/userservice';
import { updatedUserData } from 'store/slices/user-slice';
import { useAppSelector } from 'store/store-hooks';
import { socket } from 'pages/common/socket';

const RefreshToken = () => {
  const dispatch = useDispatch();

  const { refreshToken, tokenExpiry } = useAppSelector(
    (state) => state?.userReducer?.value || {}
  );

  const fetchAndSetToken = async () => {
    if (!refreshToken) return;

    try {
      window.__isTokenRefreshing = true;
     
      
      const res = await HttpService.CoreApiPostWithoutToken("users/refresh-token", {
        refreshToken,
      });

      const newToken = res?.data?.body?.token;
      const newRefreshToken = res?.data?.body?.refreshToken;
      const newTokenExpiry = res?.data?.body?.tokenExpiry;
      const newRefreshExpiry = res?.data?.body?.refreshTokenExpiry;

      UserService.SaveAccessToken(newToken);
      dispatch(
        updatedUserData({ 
          refreshToken: newRefreshToken,
          refreshTokenExpiry: newRefreshExpiry,
          tokenExpiry: newTokenExpiry,
        })
      );

      // Ensure socket uses the new token after it is set in localStorage/Redux
      Promise.resolve().then(() => {
        if (socket.connected) {
          socket.disconnect();
        }
        (socket as any).auth.token = newToken;
        socket.connect();
      });

      
    } catch (error) {
      console.error("🔴 Token refresh failed:", error);
    } finally {
      window.__isTokenRefreshing = false;
    }
  };

  useEffect(() => {
  

    if (window.__refreshTokenInit__) return;
    window.__refreshTokenInit__ = true;

    const now = Date.now();
    const expiry = new Date(tokenExpiry).getTime();
    console.log({expiry} , {now});
    
    // 🔸 If token is expired or near expiry (less than 2 minutes remaining), refresh immediately
    if (expiry - now <= 2 * 60 * 1000) {
      fetchAndSetToken();
    }

    // 🔄 Refresh every 5 minutes regardless of expiry
    const interval = setInterval(() => {
      fetchAndSetToken();
    }, 50 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return null;
};

export default RefreshToken;
