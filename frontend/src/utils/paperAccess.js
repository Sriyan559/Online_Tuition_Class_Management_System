import api from '../services/api';

/** Strip leading `/api/` so paths work with axios `baseURL` `/api`. */
export function paperApiPath(paperUrl) {
    let p = String(paperUrl || '').trim();
    if (p.startsWith('/api/')) p = p.slice(5);
    return p.replace(/^\/+/, '');
}

/**
 * Fetch paper with JWT and open in a new tab. Optional onStart/onEnd for loading UI.
 */
export async function openPaperWithAuth(paperUrl, opts = {}) {
    const { onStart, onEnd } = opts;
    const path = paperApiPath(paperUrl);
    if (!path) {
        onEnd?.();
        return { ok: false, message: 'No file linked.' };
    }
    onStart?.();
    // Must be opened synchronously from the click handler to avoid popup blocking.
    const previewWin = window.open('', '_blank', 'noopener,noreferrer');
    try {
        const res = await api.get(path, { responseType: 'blob' });
        const mime = res.headers['content-type'] || 'application/pdf';
        const blob = res.data instanceof Blob ? res.data : new Blob([res.data], { type: mime });
        const href = URL.createObjectURL(blob);
        if (previewWin) {
            previewWin.location.href = href;
        } else {
            // Fallback: navigate current tab if popup is blocked.
            window.location.assign(href);
        }
        setTimeout(() => URL.revokeObjectURL(href), 120_000);
        return { ok: true };
    } catch (e) {
        if (previewWin && !previewWin.closed) {
            previewWin.close();
        }
        console.error(e);
        const status = e.response?.status;
        const msg =
            status === 403 || status === 401
                ? 'Session expired or you are not allowed to open this file. Log in again and retry.'
                : e.response?.data?.error || e.message || 'Could not open the paper.';
        window.alert(typeof msg === 'string' ? msg : 'Could not open the paper.');
        return { ok: false, message: msg };
    } finally {
        onEnd?.();
    }
}
