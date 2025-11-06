import React, { useState } from 'react';
import { LoginArtworkIcon, FuturisticCircleBgIcon } from '../components/icons/Icons';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      onLogin();
    } else {
      setError('Please enter username and password.');
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-indigo-100 via-background to-violet-100 flex items-center justify-center p-4 overflow-hidden">
      <FuturisticCircleBgIcon className="absolute inset-0 w-full h-full opacity-40" />
      <div className="relative w-full max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
        <div className="hidden md:flex items-center justify-center bg-transparent p-12">
            <LoginArtworkIcon className="w-full h-auto" />
        </div>
        <div className="p-8 md:p-12 flex flex-col justify-center">
            <div className="flex items-center mb-6 self-start">
              <img src="https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,fit=crop,q=95/AGBpa6LLRbTkkRaX/firdaus-hospital---main-logo-2.1-AoPv4qKbr5SoqayN.png" alt="Logo" className="h-16 w-auto" />
            </div>

            <h2 className="text-3xl font-bold text-primary mb-2">Welcome Back!</h2>
            <p className="text-light mb-6">Please enter your details to sign in.</p>
            
            <div className="bg-sky-100 border border-sky-200 text-sky-800 text-sm rounded-lg p-3 mb-6 text-center shadow-sm">
              <strong className="font-semibold">Demo Environment:</strong> You can use any username and password to log in.
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-primary text-sm font-bold mb-2" htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="admin"
                />
              </div>
              <div className="mb-6">
                <label className="block text-primary text-sm font-bold mb-2" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="password"
                />
              </div>
              {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-accent to-primary text-white font-bold py-3 px-4 rounded-lg hover:from-accent-hover hover:to-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50 focus:outline-none focus:shadow-outline"
              >
                Sign In
              </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default Login;