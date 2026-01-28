import React, { useState, useEffect } from 'react';
// import { Home, RefreshCw } from 'lucide-react';
import { navigate } from "@reach/router";
import { Home } from '@mui/icons-material';
import { FiRefreshCw } from 'react-icons/fi';
import routes from 'router/routes';


const NotFoundPage = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleGoHome = () => {
    navigate(routes.home);
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden flex items-center justify-center">
      {/* Simple animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-pulse"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-blue-300 rounded-full opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-blue-400 rounded-full opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 right-1/3 w-2 h-2 bg-blue-300 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
      </div>

      {/* Main Content */}
      <div className={`relative z-10 text-center px-6 max-w-2xl mx-auto transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        {/* Brand */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Kolabrya.ai
          </h1>
        </div>

        {/* 404 Number */}
        <div className="mb-8">
          <div className="text-8xl font-bold text-white mb-4 animate-pulse">
            404
          </div>
        </div>

        {/* Error Message */}
        <div className="mb-8 space-y-4">
          <h2 className="text-2xl font-semibold text-white mb-4">
            Page Not Found
          </h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        {/* Loading Animation */}
        <div className="mb-8 flex justify-center">
          <div className="w-12 h-12 border-4 border-gray-600 border-t-white rounded-full animate-spin"></div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={handleGoHome}
            className="px-8 py-3 font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-white hover:opacity-90"
            style={{ backgroundColor: '#003864' }}
          >
            <Home className="w-5 h-5" />
            <span>Back to Home</span>
          </button>

          <button
            onClick={handleRefresh}
            className="px-8 py-3 bg-transparent border-2 border-gray-400 text-gray-400 font-semibold rounded-lg hover:bg-gray-400 hover:text-white transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
          >
            <FiRefreshCw className="w-5 h-5" />
            <span>Try Again</span>
          </button>
        </div>

        {/* Footer */}
        <div className="mt-12 text-gray-400 text-sm">
          <p>Need help? Contact our support team.</p>
        </div>
      </div>

      {/* Simple gradient orbs */}
      <div className="absolute top-10 right-10 w-20 h-20 bg-blue-400 rounded-full opacity-10 animate-pulse" style={{ animationDuration: '3s' }}></div>
      <div className="absolute bottom-10 left-10 w-16 h-16 bg-blue-300 rounded-full opacity-10 animate-pulse" style={{ animationDuration: '4s', animationDelay: '1s' }}></div>
    </div>
  );
};

export default NotFoundPage;