import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../../services/api';

const StudentQRScanner = ({ classId, onScanSuccess }) => {
    const [scanResult, setScanResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );

        scanner.render(
            async (decodedText) => {
                scanner.clear(); // stop scanning on success
                setScanResult(decodedText);
                setLoading(true);
                try {
                    await api.post('/attendance/scan', { qrData: decodedText });
                    onScanSuccess();
                } catch (err) {
                    console.error("Attendance scan error:", err);
                    setError(err.response?.data?.message || err.message || "Failed to mark attendance.");
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                // Ignore scan errors, as it triggers often
            }
        );

        return () => {
            scanner.clear().catch(error => console.error("Failed to clear html5QrcodeScanner. ", error));
        };
    }, [onScanSuccess]);

    return (
        <div className="flex flex-col items-center max-w-lg mx-auto p-4 space-y-4">
            <h2 className="text-2xl font-bold text-slate-800 text-center">Scan QR Code</h2>
            <p className="text-slate-500 text-sm text-center">Please point your camera at the teacher's QR code.</p>

            {!scanResult && !error && (
                <div id="reader" className="w-full bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-200" />
            )}

            {loading && <p className="text-indigo-600 font-medium">Validating attendance...</p>}

            {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-center">
                    <p className="font-bold">Error Processing Scan</p>
                    <p className="text-sm mt-1">{error}</p>
                    <button
                        onClick={() => { setError(null); setScanResult(null); }}
                        className="mt-3 text-sm underline text-rose-600 font-bold"
                    >
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default StudentQRScanner;
