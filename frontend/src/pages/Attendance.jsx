import { useState, useEffect } from 'react';
import { CalendarCheck, QrCode, UserCheck, AlertTriangle, Users, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import StudentQRScanner from '../components/Attendance/StudentQRScanner';
import webSocketService from '../services/websocket';
import api from '../services/api';

const Attendance = () => {
    const { user } = useAuth();
    const isTeacher = user?.role === 'TEACHER';
    const isStudent = user?.role === 'STUDENT';

    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');

    // Teacher states
    const [sessionActive, setSessionActive] = useState(false);
    const [qrData, setQrData] = useState(null);
    const [timer, setTimer] = useState(0);
    const [sessionId, setSessionId] = useState(null);

    // Live stats
    const [stats, setStats] = useState({ presentCount: 0, absentCount: 0, totalStudents: 0, presentStudents: [] });

    // Student states
    const [studentSessionActive, setStudentSessionActive] = useState(false);
    const [markSuccess, setMarkSuccess] = useState('');

    useEffect(() => {
        // Fetch classes relevant to user
        api.get('/classes')
            .then(r => {
                if (r.data && Array.isArray(r.data)) {
                    setClasses(r.data);
                    if (r.data.length > 0) setSelectedClassId(r.data[0].id);
                }
            })
            .catch(console.error);
    }, []);

    // Websocket Connection
    useEffect(() => {
        if (!selectedClassId) return;

        webSocketService.connect().then(() => {
            console.log("Connected to STOMP over WebSocket");

            // Sub1: Class level events (Session started/ended)
            webSocketService.subscribe(`/topic/class/${selectedClassId}/attendance`, (message) => {
                if (message.startsWith("SESSION_STARTED")) {
                    const sId = message.split(" ")[1];
                    setStudentSessionActive(true);
                    setMarkSuccess('');
                    if (isTeacher && sessionId != sId) {
                        // In case another tab opened it
                    }
                } else if (message.startsWith("SESSION_ENDED")) {
                    setStudentSessionActive(false);
                    if (isTeacher) setSessionActive(false);
                }
            });
        });

        return () => {
            // Unsubscribe logic might be needed here to avoid multiple listeners
        };
    }, [selectedClassId, isTeacher, sessionId]);

    // Sub2: Session level stats (Only when session is active and we have an ID)
    useEffect(() => {
        if (!sessionId) return;
        const prom = webSocketService.connect();
        prom.then(() => {
            webSocketService.subscribe(`/topic/session/${sessionId}/stats`, (message) => {
                const liveStats = JSON.parse(message);
                setStats(liveStats);
            });
        });
    }, [sessionId]);

    // Timer countdown
    useEffect(() => {
        let interval;
        if (sessionActive && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        setSessionActive(false);
                        setQrData(null);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [sessionActive, timer]);

    const startSession = async () => {
        try {
            const res = await api.post(`/attendance/session/start/${selectedClassId}`);
            setQrData(res.data.qrCodeData);
            setSessionId(res.data.sessionId);
            const remainingS = Math.floor((res.data.expiryTimeMillis - Date.now()) / 1000);
            setTimer(remainingS > 0 ? remainingS : 0);
            setSessionActive(true);

            // Fetch initial stats
            const statsRes = await api.get(`/attendance/session/stats/${res.data.sessionId}/${selectedClassId}`);
            setStats(statsRes.data);
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to start session';
            console.error("Session start error:", err.response || err);
            alert("Error: " + errorMsg);
        }
    };

    const endSession = async () => {
        try {
            await api.post(`/attendance/session/end/${sessionId}`);
            setSessionActive(false);
            setQrData(null);
            setTimer(0);
        } catch (err) {
            alert('Failed to end session');
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    if (isTeacher) {
        return (
            <div className="max-w-6xl mx-auto space-y-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2"><QrCode className="text-indigo-600" /> Live QR Attendance</h1>
                        <p className="text-slate-500 text-sm">Select a class and display the QR code for students to scan.</p>
                    </div>
                    <div>
                        <select
                            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-4 py-2 font-medium"
                            value={selectedClassId}
                            onChange={e => setSelectedClassId(e.target.value)}
                        >
                            <option value="">Select a Class...</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* QR Code Section */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center">
                        {!sessionActive ? (
                            <div className="py-12 flex flex-col items-center max-w-sm w-full mx-auto">
                                <QrCode size={64} className="text-slate-300 mb-6" />
                                <button
                                    onClick={startSession}
                                    disabled={!selectedClassId}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-50"
                                >
                                    Start QR Check-in
                                </button>
                                <p className="text-xs text-slate-400 mt-4">Session will last for 2 minutes and auto-close.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-inner">
                                    {qrData && (
                                        <QRCodeSVG value={qrData} size={256} className="mx-auto" />
                                    )}
                                </div>
                                <div className="flex items-center justify-center gap-3">
                                    <Clock className="text-rose-500 animate-pulse" />
                                    <span className="text-3xl font-mono font-bold text-slate-800">{formatTime(timer)}</span>
                                </div>
                                <button
                                    onClick={endSession}
                                    className="text-slate-500 hover:text-rose-600 font-bold underline transition-colors"
                                >
                                    End Session Early
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Live Stats Section */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6"><Users className="text-indigo-600" /> Live Monitor</h2>

                        <div className="grid grid-cols-3 gap-4 mb-8">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total</p>
                                <p className="text-3xl font-bold text-slate-800">{stats.totalStudents}</p>
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
                                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Present</p>
                                <p className="text-3xl font-bold text-emerald-800">{stats.presentCount}</p>
                            </div>
                            <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center">
                                <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">Absent</p>
                                <p className="text-3xl font-bold text-rose-800">{stats.absentCount}</p>
                            </div>
                        </div>

                        {stats.totalStudents > 0 && (
                            <div className="mb-6">
                                <div className="flex justify-between text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">
                                    <span>Progress</span>
                                    <span>{Math.round((stats.presentCount / stats.totalStudents) * 100)}%</span>
                                </div>
                                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
                                        style={{ width: `${(stats.presentCount / stats.totalStudents) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Checked-in Students</h3>
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                                {stats.presentStudents.length === 0 ? (
                                    <p className="text-slate-400 text-sm italic py-4 text-center">No students have checked in yet.</p>
                                ) : (
                                    stats.presentStudents.map((s, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-3 bg-white border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] rounded-xl animate-fade-in">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase">
                                                    {s.studentName.charAt(0)}
                                                </div>
                                                <span className="font-bold text-slate-800 text-sm">{s.studentName}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md text-xs font-bold">
                                                <UserCheck size={14} /> Present
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isStudent) {
        return (
            <div className="max-w-4xl mx-auto space-y-6 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2"><QrCode className="text-indigo-600" /> Class Attendance</h1>
                        <p className="text-slate-500 text-sm">Select your class to see if an attendance session is active.</p>
                    </div>
                    <div>
                        <select
                            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-4 py-2 font-medium"
                            value={selectedClassId}
                            onChange={e => setSelectedClassId(e.target.value)}
                        >
                            <option value="">Select a Class...</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                        </select>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    {!selectedClassId ? (
                        <div className="text-center py-12 text-slate-500">
                            Please select your class from the dropdown to continue.
                        </div>
                    ) : markSuccess ? (
                        <div className="py-12 flex flex-col items-center">
                            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                                <UserCheck size={40} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">Check-in Successful!</h2>
                            <p className="text-slate-500">Your attendance has been recorded for this session.</p>
                        </div>
                    ) : studentSessionActive ? (
                        <StudentQRScanner
                            classId={selectedClassId}
                            onScanSuccess={() => setMarkSuccess('Attendance marked successfully!')}
                        />
                    ) : (
                        <div className="py-16 text-center">
                            <QrCode size={64} className="text-slate-200 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-slate-700">No Active Session</h3>
                            <p className="text-slate-500 mt-2">Waiting for teacher to start the session. Scanning will be enabled automatically.</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Default view for Admin or parents
    return (
        <div className="text-center py-20 text-slate-500 font-medium">
            Attendance interface is accessible via Teacher and Student logins.
        </div>
    );
};

export default Attendance;
