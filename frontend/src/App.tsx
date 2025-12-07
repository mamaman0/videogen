import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Film, Play, RefreshCw, Plus, Loader2 } from 'lucide-react';

const API_URL = 'http://localhost:8000';

interface Job {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  prompt: string;
  result_urls: string[];
  created_at: string;
  error?: string;
}

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [prompt, setPrompt] = useState('');
  const [variationCount, setVariationCount] = useState(4);
  const [loading, setLoading] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_URL}/jobs`);
      // Sort by newest first
      const sorted = res.data.sort((a: Job, b: Job) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setJobs(sorted);
    } catch (e) {
      console.error("Failed to fetch jobs", e);
    }
  };

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/jobs`, {
        prompt,
        variation_count: variationCount
      });
      setPrompt('');
      fetchJobs();
    } catch (e) {
      console.error("Failed to create job", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <div className="max-w-6xl mx-auto space-y-12">

        {/* Header */}
        <header className="flex items-center space-x-3 border-b border-slate-800 pb-6">
          <Film className="w-8 h-8 text-blue-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Video Parallel Studio
          </h1>
        </header>

        {/* Input Section */}
        <section className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the video you want to generate..."
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            <div className="flex items-center space-x-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Variations
                </label>
                <div className="flex items-center space-x-4 bg-slate-900 rounded-lg p-2 border border-slate-700">
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={variationCount}
                    onChange={(e) => setVariationCount(parseInt(e.target.value))}
                    className="w-32 accent-blue-500"
                  />
                  <span className="font-mono text-blue-400 w-8 text-center">{variationCount}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !prompt}
                className="flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white transition-all transform hover:scale-105"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                Generate Videos
              </button>
            </div>
          </form>
        </section>

        {/* Gallery Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-200">Recent Jobs</h2>
            <button onClick={fetchJobs} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
              <RefreshCw className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {jobs.map((job) => (
              <div key={job.id} className="bg-slate-800/30 rounded-2xl border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/50">
                  <div className="flex items-center space-x-3">
                    <span className={`w-3 h-3 rounded-full ${job.status === 'completed' ? 'bg-green-500' :
                        job.status === 'processing' ? 'bg-yellow-500 animate-pulse' :
                          job.status === 'failed' ? 'bg-red-500' : 'bg-slate-500'
                      }`} />
                    <span className="font-medium text-slate-300 truncate max-w-md">{job.prompt}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{job.id.slice(0, 8)}</span>
                </div>

                <div className="p-6">
                  {job.status === 'processing' && (
                    <div className="flex items-center justify-center py-12 text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin mr-3" />
                      Processing {job.result_urls.length || job.prompt ? '' : '...'}
                    </div>
                  )}

                  {job.status === 'failed' && (
                    <div className="text-red-400 p-4 bg-red-900/20 rounded-xl">
                      Error: {job.error || "Generation failed"}
                    </div>
                  )}

                  {job.status === 'completed' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {job.result_urls.map((url, idx) => (
                        <div key={idx} className="group relative aspect-video bg-black rounded-xl overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all">
                          <video
                            src={url}
                            controls
                            className="w-full h-full object-cover"
                            loop
                            muted
                          />
                          <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-xs font-medium">
                            Var {idx + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {jobs.length === 0 && (
              <div className="text-center py-24 text-slate-500">
                <Film className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>No jobs yet. Start generating!</p>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}

export default App;
