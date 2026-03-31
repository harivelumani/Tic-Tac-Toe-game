import { useState } from 'react';
import { nakama } from '../services/nakamaClient';

export default function Lobby({ onAuth }: { onAuth: (username: string) => void }) {
    const [username, setUsername] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        
        if (!username.trim()) {
            setError("Please enter a username");
            return;
        }

        setLoading(true);
        try {
            await nakama.authenticate(username);
            onAuth(username);
        } catch (err: any) {
            setError(err.message || "Failed to authenticate");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900 border-x-4 border-indigo-500">
            <div className="p-10 bg-slate-800 rounded-3xl shadow-2xl border border-slate-700 max-w-md w-full backdrop-blur-md">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500 text-center mb-8">
                    Tic-Tac-Toe Online
                </h1>
                
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all duration-200"
                            placeholder="Enter a cool nickname"
                            autoComplete="off"
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm font-medium">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white rounded-lg font-bold text-lg shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:-translate-y-1"
                    >
                        {loading ? "Connecting..." : "Join Game"}
                    </button>
                </form>
            </div>
        </div>
    );
}
