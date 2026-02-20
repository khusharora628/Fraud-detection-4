import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { demoProfiles } from '../data/demoData';
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BulkScanPage() {
    const { isDemo } = useAuth();
    const [file, setFile] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [progress, setProgress] = useState(0);
    const [results, setResults] = useState(null);

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f && f.name.endsWith('.csv')) {
            setFile(f);
            setResults(null);
        } else {
            toast.error('Please upload a CSV file');
        }
    };

    const handleScan = async () => {
        if (!file) return;
        setScanning(true);
        setProgress(0);
        setResults(null);

        // Simulate or real scan
        if (isDemo) {
            for (let i = 0; i <= 100; i += 5) {
                await new Promise(r => setTimeout(r, 100));
                setProgress(i);
            }
            setResults({
                profiles: demoProfiles,
                summary: {
                    total: demoProfiles.length,
                    high_risk: demoProfiles.filter(p => p.riskLevel === 'high').length,
                    medium_risk: demoProfiles.filter(p => p.riskLevel === 'medium').length,
                    low_risk: demoProfiles.filter(p => p.riskLevel === 'low').length,
                    avg_risk_score: Math.round(demoProfiles.reduce((a, p) => a + p.riskScore, 0) / demoProfiles.length)
                }
            });
        } else {
            try {
                const formData = new FormData();
                formData.append('file', file);
                const { data } = await (await import('../services/api')).bulkScan(formData);
                setResults(data.data);
                setProgress(100);
            } catch (err) {
                toast.error('Bulk scan failed');
            }
        }

        setScanning(false);
        toast.success('Bulk scan complete!');
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold">Bulk Scan</h1>
                <p className="text-dark-400 mt-1">Upload a CSV file to scan multiple profiles at once</p>
            </div>

            {/* Upload Area */}
            <div className="glass-card-static">
                <div
                    className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
            ${file ? 'border-primary-500/50 bg-primary-500/5' : 'border-dark-600/50 hover:border-primary-500/30'}`}
                    onClick={() => document.getElementById('csv-input').click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); handleFileChange({ target: { files: e.dataTransfer.files } }); }}
                >
                    <input id="csv-input" type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
                    <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
                        <Upload size={28} className="text-primary-400" />
                    </div>
                    {file ? (
                        <>
                            <p className="text-lg font-semibold text-dark-200">{file.name}</p>
                            <p className="text-sm text-dark-400 mt-1">{(file.size / 1024).toFixed(1)} KB • Click to change</p>
                        </>
                    ) : (
                        <>
                            <p className="text-lg font-semibold text-dark-300">Drop your CSV file here</p>
                            <p className="text-sm text-dark-500 mt-2">or click to browse — Supports standard CSV format</p>
                            <p className="text-xs text-dark-600 mt-4">Required columns: username, followers, following, account_age_days, total_posts</p>
                        </>
                    )}
                </div>

                {/* Progress Bar */}
                {scanning && (
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-dark-400">Scanning profiles...</span>
                            <span className="text-sm font-mono text-primary-400">{progress}%</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-dark-700 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-200"
                                style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}

                {file && !scanning && !results && (
                    <button onClick={handleScan} className="btn-primary mt-6 flex items-center gap-2 mx-auto">
                        <Loader2 size={18} /> Start Bulk Scan
                    </button>
                )}
            </div>

            {/* Results Summary */}
            {results && (
                <div className="space-y-6 animate-slide-up">
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="glass-card text-center">
                            <p className="text-3xl font-bold text-white">{results.summary.total}</p>
                            <p className="text-sm text-dark-400">Total Scanned</p>
                        </div>
                        <div className="glass-card text-center">
                            <p className="text-3xl font-bold text-red-400">{results.summary.high_risk}</p>
                            <p className="text-sm text-dark-400">High Risk</p>
                        </div>
                        <div className="glass-card text-center">
                            <p className="text-3xl font-bold text-amber-400">{results.summary.medium_risk}</p>
                            <p className="text-sm text-dark-400">Medium Risk</p>
                        </div>
                        <div className="glass-card text-center">
                            <p className="text-3xl font-bold text-emerald-400">{results.summary.low_risk}</p>
                            <p className="text-sm text-dark-400">Low Risk</p>
                        </div>
                        <div className="glass-card text-center">
                            <p className="text-3xl font-bold text-primary-400">{results.summary.avg_risk_score}</p>
                            <p className="text-sm text-dark-400">Avg Score</p>
                        </div>
                    </div>

                    {/* Results Table */}
                    <div className="glass-card-static !p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-dark-700/50">
                                        <th className="text-left text-xs font-semibold text-dark-400 uppercase px-6 py-4">Username</th>
                                        <th className="text-left text-xs font-semibold text-dark-400 uppercase px-6 py-4">Score</th>
                                        <th className="text-left text-xs font-semibold text-dark-400 uppercase px-6 py-4">Risk</th>
                                        <th className="text-left text-xs font-semibold text-dark-400 uppercase px-6 py-4">Reasons</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.profiles.map((p, i) => (
                                        <tr key={i} className="border-b border-dark-800/30 hover:bg-dark-800/20">
                                            <td className="px-6 py-3 font-mono text-sm text-primary-400">@{p.username}</td>
                                            <td className="px-6 py-3 font-mono text-sm">{p.riskScore}</td>
                                            <td className="px-6 py-3">
                                                <span className={p.riskLevel === 'high' ? 'badge-high' : p.riskLevel === 'medium' ? 'badge-medium' : 'badge-low'}>
                                                    {p.riskLevel?.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-xs text-dark-400 max-w-xs truncate">{(p.flaggedReasons || []).join('; ') || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
