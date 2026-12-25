/**
 * decor_tree.js — DecorMyTree 204 Experience for Secret Santa 204
 * Provides:
 *  - Personal Christmas Tree per member with interactive member switcher & search
 *  - 10 crisp SVG Noel ornaments + sender name pills directly on tree branches
 *  - Strict GMT+7 time-lock until 2026-12-25T00:00:00+07:00 (message omitted from DOM while locked)
 *  - Upgraded Community Tree visual for Room 204 (#christmasTreePyramid)
 *  - Clean integration via window.DecorTree204
 */
(function (global) {
    'use strict';

    const UNLOCK_TS = Date.parse('2026-12-25T00:00:00+07:00');
    const TREE_WISH_REWARD_PTS = 200;
    const MAX_WISH_CHARS = 600;
    const OPTIMISTIC_TTL_MS = 35000;

    // -------------------------------------------------------------------------
    // Safe Interop Helpers with index.html Globals
    // -------------------------------------------------------------------------
    function normMssv(val) {
        try {
            if (typeof normalizeMssv === 'function') return normalizeMssv(val);
        } catch (e) {}
        return String(val || '').trim().toUpperCase();
    }

    function esc(str) {
        try {
            if (typeof escapeHtml === 'function') return escapeHtml(str);
        } catch (e) {}
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toast(msg, icon = '🎄') {
        try {
            if (typeof showToast === 'function') {
                showToast(msg, icon);
                return;
            }
        } catch (e) {}
        if (global.console) console.log(icon, msg);
    }

    function nowStr() {
        try {
            if (typeof getFormattedNowStr === 'function') return getFormattedNowStr();
        } catch (e) {}
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
    }

    function getCurrentUser() {
        try {
            if (typeof currentStudentRecord !== 'undefined' && currentStudentRecord) return currentStudentRecord;
        } catch (e) {}
        return global.currentStudentRecord || null;
    }

    function getMembersList(explicitList) {
        if (Array.isArray(explicitList) && explicitList.length) return explicitList;
        try {
            if (typeof allSheetRecordsCache !== 'undefined' && Array.isArray(allSheetRecordsCache) && allSheetRecordsCache.length) {
                return allSheetRecordsCache;
            }
        } catch (e) {}
        if (Array.isArray(global._treeMembersList) && global._treeMembersList.length) return global._treeMembersList;
        if (Array.isArray(global.allSheetRecordsCache)) return global.allSheetRecordsCache;
        return [];
    }

    function getMemberScore(m) {
        try {
            if (typeof getScoreFromRow === 'function') return getScoreFromRow(m);
        } catch (e) {}
        return parseInt((m && (m.diem_tich_luoi || m.diem)) || 150, 10) || 150;
    }

    function getMemberAvatar(m, idx = 0) {
        if (m && m.phongban && String(m.phongban).startsWith('data:image')) {
            return m.phongban;
        }
        const label = (m && (m.mssv || m.hoten)) ? String(m.mssv || m.hoten).slice(0, 4) : String(idx + 1);
        return 'https://placehold.co/120x120/b91c1c/ffffff?text=' + encodeURIComponent(label);
    }

    function hashStr(str) {
        let h = 2166136261;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function prng(seed) {
        let s = seed >>> 0;
        return function () {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 4294967296;
        };
    }

    function burstParticles(x, y, count = 28) {
        try {
            if (typeof global._spawnCanvasBurst === 'function') {
                global._spawnCanvasBurst(x, y, count);
            }
        } catch (e) {}
    }

    // -------------------------------------------------------------------------
    // 10 Crisp SVG Noel Ornaments
    // -------------------------------------------------------------------------
    const ORNAMENTS = [
        {
            id: 'bauble-red',
            name: 'Quả Châu Đỏ',
            accent: '#f87171',
            bgTint: 'rgba(220, 38, 38, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <defs>
                        <radialGradient id="dt-br-${uid}" cx="35%" cy="32%" r="65%">
                            <stop offset="0%" stop-color="#fca5a5"/>
                            <stop offset="45%" stop-color="#dc2626"/>
                            <stop offset="100%" stop-color="#7f1d1d"/>
                        </radialGradient>
                    </defs>
                    <circle cx="32" cy="7" r="4.5" fill="none" stroke="#fde047" stroke-width="2.4"/>
                    <rect x="25" y="10" width="14" height="7" rx="2.5" fill="#f59e0b" stroke="#fef08a" stroke-width="1"/>
                    <circle cx="32" cy="41" r="24" fill="url(#dt-br-${uid})" stroke="#fecaca" stroke-width="1.2"/>
                    <path d="M10 38 Q32 48 54 38" fill="none" stroke="#fde047" stroke-width="2.6" stroke-dasharray="3 3"/>
                    <path d="M12 46 Q32 55 52 46" fill="none" stroke="#fef08a" stroke-width="1.8" opacity="0.8"/>
                    <ellipse cx="23" cy="29" rx="5.5" ry="3.2" transform="rotate(-28 23 29)" fill="#ffffff" opacity="0.55"/>
                    <circle cx="32" cy="31" r="2.2" fill="#fef08a"/>
                    <circle cx="24" cy="52" r="1.8" fill="#fef08a"/>
                    <circle cx="40" cy="52" r="1.8" fill="#fef08a"/>
                </svg>`
        },
        {
            id: 'bell-gold',
            name: 'Chuông Vàng',
            accent: '#fde047',
            bgTint: 'rgba(245, 158, 11, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <defs>
                        <linearGradient id="dt-bg-${uid}" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#fef9c3"/>
                            <stop offset="48%" stop-color="#facc15"/>
                            <stop offset="100%" stop-color="#b45309"/>
                        </linearGradient>
                    </defs>
                    <circle cx="32" cy="7" r="4" fill="none" stroke="#fde047" stroke-width="2.4"/>
                    <circle cx="32" cy="57" r="5.5" fill="#d97706" stroke="#fef08a" stroke-width="1"/>
                    <path d="M32 14 C19 14 16 27 14 42 L8 53 L56 53 L50 42 C48 27 45 14 32 14 Z" fill="url(#dt-bg-${uid})" stroke="#fef08a" stroke-width="1.5" stroke-linejoin="round"/>
                    <path d="M12 48 H52" stroke="#b45309" stroke-width="2.2" opacity="0.55"/>
                    <path d="M23 18 C20 26 19 36 17 44" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.55" fill="none"/>
                    <path d="M32 14 L22 9 L24 18 Z" fill="#ef4444" stroke="#fecaca" stroke-width="0.8"/>
                    <path d="M32 14 L42 9 L40 18 Z" fill="#ef4444" stroke="#fecaca" stroke-width="0.8"/>
                    <circle cx="32" cy="14" r="3.4" fill="#dc2626" stroke="#fef08a" stroke-width="1"/>
                </svg>`
        },
        {
            id: 'stocking',
            name: 'Tất Giáng Sinh',
            accent: '#fb7185',
            bgTint: 'rgba(225, 29, 72, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <defs>
                        <linearGradient id="dt-st-${uid}" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#f43f5e"/>
                            <stop offset="100%" stop-color="#9f1239"/>
                        </linearGradient>
                    </defs>
                    <circle cx="24" cy="7" r="3.8" fill="none" stroke="#fde047" stroke-width="2.2"/>
                    <path d="M20 18 H44 V39 C44 45 54 45 54 54 C54 62 46 65 37 64 C26 63 20 56 20 46 Z" fill="url(#dt-st-${uid})" stroke="#fecdd3" stroke-width="1.5"/>
                    <rect x="17" y="12" width="30" height="11" rx="5" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.4"/>
                    <path d="M47 47 C43 49 41 55 44 61" fill="none" stroke="#ffe4e6" stroke-width="2.5" opacity="0.65" stroke-linecap="round"/>
                    <path d="M21 31 H43" stroke="#fde047" stroke-width="2.2" stroke-dasharray="3 3"/>
                    <circle cx="32" cy="39" r="3" fill="#fef08a"/>
                </svg>`
        },
        {
            id: 'star-silver',
            name: 'Ngôi Sao Bạc',
            accent: '#bae6fd',
            bgTint: 'rgba(56, 189, 248, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <defs>
                        <linearGradient id="dt-ss-${uid}" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#ffffff"/>
                            <stop offset="50%" stop-color="#cbd5e1"/>
                            <stop offset="100%" stop-color="#64748b"/>
                        </linearGradient>
                    </defs>
                    <circle cx="32" cy="7" r="3.8" fill="none" stroke="#e2e8f0" stroke-width="2.2"/>
                    <polygon points="32,12 39,28 57,30 43,42 47,60 32,51 17,60 21,42 7,30 25,28" fill="url(#dt-ss-${uid})" stroke="#e0f2fe" stroke-width="1.8" stroke-linejoin="round"/>
                    <polygon points="32,20 36,31 48,32 39,40 41,51 32,45 23,51 25,40 16,32 28,31" fill="#f8fafc" opacity="0.55"/>
                    <circle cx="32" cy="37" r="4.5" fill="#bae6fd" stroke="#ffffff" stroke-width="1.2"/>
                </svg>`
        },
        {
            id: 'candy-cane',
            name: 'Kẹo Gậy',
            accent: '#fda4af',
            bgTint: 'rgba(244, 63, 94, 0.2)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#fde047" stroke-width="2.1"/>
                    <path d="M22 30 C22 14 44 14 44 29 V59 C44 63 36 63 36 59 V30 C36 23 30 23 30 30 C30 34 22 34 22 30 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
                    <path d="M23 26 L29 21 M27 20 L35 17 M35 20 L43 24 M36 29 L44 33 M36 39 L44 43 M36 49 L44 53" stroke="#dc2626" stroke-width="4.2" stroke-linecap="round"/>
                    <path d="M36 33 L27 28 L29 37 Z" fill="#16a34a"/>
                    <path d="M36 33 L45 28 L43 37 Z" fill="#16a34a"/>
                    <circle cx="36" cy="33" r="3" fill="#fde047"/>
                </svg>`
        },
        {
            id: 'gingerbread',
            name: 'Bánh Quy Gừng',
            accent: '#fdba74',
            bgTint: 'rgba(217, 119, 6, 0.24)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#fde047" stroke-width="2.1"/>
                    <circle cx="32" cy="21" r="10.5" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/>
                    <path d="M14 34 H50 C53 34 53 41 49 41 H40 L44 60 C45 64 38 66 36 61 L32 51 L28 61 C26 66 19 64 20 60 L24 41 H15 C11 41 11 34 14 34 Z" fill="#b45309" stroke="#fde68a" stroke-width="1.3" stroke-linejoin="round"/>
                    <circle cx="28.5" cy="19" r="1.8" fill="#ffffff"/>
                    <circle cx="35.5" cy="19" r="1.8" fill="#ffffff"/>
                    <path d="M28 24 Q32 28 36 24" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
                    <circle cx="32" cy="38" r="2.3" fill="#ef4444"/>
                    <circle cx="32" cy="45" r="2.3" fill="#22c55e"/>
                    <path d="M16 37.5 H20 M44 37.5 H48" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                </svg>`
        },
        {
            id: 'gift-mini',
            name: 'Hộp Quà Mini',
            accent: '#6ee7b7',
            bgTint: 'rgba(16, 185, 129, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <defs>
                        <linearGradient id="dt-gm-${uid}" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#34d399"/>
                            <stop offset="100%" stop-color="#065f46"/>
                        </linearGradient>
                    </defs>
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#fde047" stroke-width="2.1"/>
                    <path d="M32 22 C24 11 16 17 24 23 Z" fill="#ef4444" stroke="#fde047" stroke-width="1.2"/>
                    <path d="M32 22 C40 11 48 17 40 23 Z" fill="#ef4444" stroke="#fde047" stroke-width="1.2"/>
                    <rect x="13" y="29" width="38" height="33" rx="5" fill="url(#dt-gm-${uid})" stroke="#a7f3d0" stroke-width="1.4"/>
                    <rect x="10" y="22" width="44" height="10" rx="3.5" fill="#10b981" stroke="#a7f3d0" stroke-width="1.4"/>
                    <rect x="28.5" y="22" width="7" height="40" fill="#ef4444"/>
                    <rect x="13" y="42" width="38" height="6.5" fill="#ef4444"/>
                    <circle cx="32" cy="22" r="3.2" fill="#fde047"/>
                </svg>`
        },
        {
            id: 'snowflake',
            name: 'Bông Tuyết',
            accent: '#67e8f9',
            bgTint: 'rgba(34, 211, 238, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#bae6fd" stroke-width="2.1"/>
                    <g stroke="#e0f2fe" stroke-width="3.2" stroke-linecap="round" fill="none">
                        <line x1="32" y1="14" x2="32" y2="62"/>
                        <line x1="11" y1="26" x2="53" y2="50"/>
                        <line x1="53" y1="26" x2="11" y2="50"/>
                        <path d="M26 20 L32 25 L38 20 M26 56 L32 51 L38 56"/>
                        <path d="M14 33 L21 32 L18 25 M50 43 L43 44 L46 51"/>
                        <path d="M46 25 L43 32 L50 33 M18 51 L21 44 L14 43"/>
                    </g>
                    <circle cx="32" cy="38" r="5.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.8"/>
                </svg>`
        },
        {
            id: 'reindeer',
            name: 'Tuần Lộc',
            accent: '#fbbf24',
            bgTint: 'rgba(217, 119, 6, 0.22)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#fde047" stroke-width="2.1"/>
                    <path d="M22 25 L14 13 M17 17 L11 19 M19 20 L21 13" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
                    <path d="M42 25 L50 13 M47 17 L53 19 M45 20 L43 13" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
                    <ellipse cx="17" cy="31" rx="6" ry="3.5" transform="rotate(-20 17 31)" fill="#92400e"/>
                    <ellipse cx="47" cy="31" rx="6" ry="3.5" transform="rotate(20 47 31)" fill="#92400e"/>
                    <circle cx="32" cy="40" r="18" fill="#a16207" stroke="#fde68a" stroke-width="1.4"/>
                    <ellipse cx="32" cy="46" rx="11" ry="8.5" fill="#fde68a"/>
                    <circle cx="25" cy="36" r="2.5" fill="#0f172a"/>
                    <circle cx="39" cy="36" r="2.5" fill="#0f172a"/>
                    <circle cx="24.2" cy="35" r="0.9" fill="#ffffff"/>
                    <circle cx="38.2" cy="35" r="0.9" fill="#ffffff"/>
                    <circle cx="32" cy="44" r="4.5" fill="#ef4444" stroke="#fecaca" stroke-width="1"/>
                    <path d="M28 50 Q32 53 36 50" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
                </svg>`
        },
        {
            id: 'snowman',
            name: 'Người Tuyết',
            accent: '#e0f2fe',
            bgTint: 'rgba(148, 163, 184, 0.25)',
            renderSvg: (uid) => `
                <svg viewBox="0 0 64 72" width="100%" height="100%" aria-hidden="true">
                    <circle cx="32" cy="7" r="3.6" fill="none" stroke="#fde047" stroke-width="2.1"/>
                    <circle cx="32" cy="50" r="14.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
                    <circle cx="32" cy="30" r="10.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4"/>
                    <rect x="20" y="19" width="24" height="3.5" rx="1.5" fill="#1e293b"/>
                    <rect x="24" y="10" width="16" height="10" rx="2" fill="#0f172a" stroke="#ef4444" stroke-width="1.2"/>
                    <rect x="24" y="16.5" width="16" height="2.8" fill="#ef4444"/>
                    <path d="M23 39 Q32 43 41 39" fill="none" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/>
                    <rect x="35" y="39" width="4.5" height="9" rx="1.5" fill="#dc2626"/>
                    <circle cx="28.5" cy="28" r="1.7" fill="#0f172a"/>
                    <circle cx="35.5" cy="28" r="1.7" fill="#0f172a"/>
                    <polygon points="32,30 39,32 32,33.5" fill="#f97316"/>
                    <circle cx="32" cy="48" r="1.8" fill="#0f172a"/>
                    <circle cx="32" cy="54" r="1.8" fill="#0f172a"/>
                </svg>`
        }
    ];

    const ORNAMENT_MAP = new Map(ORNAMENTS.map(o => [o.id, o]));

    function getOrnament(ornamentId) {
        return ORNAMENT_MAP.get(ornamentId) || ORNAMENTS[0];
    }

    // -------------------------------------------------------------------------
    // Internal State & Store
    // -------------------------------------------------------------------------
    const state = {
        mode: 'personal',           // 'personal' | 'community'
        activeTargetMssv: '',       // currently viewed member MSSV
        memberSearch: '',           // search box in member switcher
        selectedOrnamentId: ORNAMENTS[0].id,
        allWishes: [],              // merged wishes
        wishesByTarget: new Map(),  // targetMssv -> wish[]
        optimisticWishes: [],       // pending optimistic wishes
        countdownTimer: null,
        composeTargetMssv: '',
        isSubmitting: false,
        readModalOpenWishKey: '',
        stylesInjected: false,
        _userPickedTree: false,
        svgUidSeq: 1
    };

    function nextUid() {
        state.svgUidSeq = (state.svgUidSeq % 100000) + 1;
        return state.svgUidSeq;
    }

    // -------------------------------------------------------------------------
    // Time-Lock & Countdown Helpers (GMT+7 / 2026-12-25 00:00:00+07:00)
    // -------------------------------------------------------------------------
    function isUnlocked(nowMs = Date.now()) {
        return nowMs >= UNLOCK_TS;
    }

    function canViewerReadTreeWish(targetMssv) {
        const me = getCurrentUser();
        const viewerMssv = me && me.mssv ? normMssv(me.mssv) : '';
        const tMssv = normMssv(targetMssv);
        const isAdminView = Boolean(me && me._isAdminSpectator) || (typeof global.isAdminSpectatorMode === 'function' && global.isAdminSpectatorMode());
        return Boolean(isUnlocked() && viewerMssv && tMssv && viewerMssv === tMssv && !isAdminView);
    }

    function formatRemaining(ms) {
        const diff = Math.max(0, ms);
        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hrs = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        const pad = (n) => String(n).padStart(2, '0');
        return days > 0
            ? `${days} ngày ${pad(hrs)}:${pad(mins)}:${pad(secs)}`
            : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }

    function getCountdownBannerText() {
        const now = Date.now();
        if (isUnlocked(now)) {
            return '🔓 Đã mở khóa Giáng Sinh 25/12 — Thư được bảo mật riêng tư: chỉ chủ cây thông mới đọc được thư của chính mình!';
        }
        return `🔒 Thư chúc sẽ mở khóa lúc 00:00 ngày 25/12/2026 • Còn ${formatRemaining(UNLOCK_TS - now)}`;
    }

    // -------------------------------------------------------------------------
    // Parsing & Merging TREE_WISH Rows
    // -------------------------------------------------------------------------
    function parseTreeWishRow(rawRow) {
        if (!rawRow) return null;
        const rawHoten = String(rawRow.hoten || '').trim();
        if (!rawHoten.startsWith('TREE_WISH |')) return null;

        const rawThoigian = String(rawRow.thoigian || '').trim();
        const hParts = rawHoten.split('|').map(s => s.trim());
        const targetFromHoten = normMssv(hParts[1] || '');
        const wishIdFromHoten = hParts[2] || '';

        const tParts = rawThoigian.split('|').map(s => s.trim());
        const cleanTime = tParts[0] || '';
        const senderMssvFromTime = normMssv(tParts[1] || '');

        let parsed = null;
        const rawWishStr = String(rawRow.wishlist || '').trim();
        if (rawWishStr.startsWith('{')) {
            try {
                parsed = JSON.parse(rawWishStr);
            } catch (e) {
                parsed = null;
            }
        }

        const wishId = String((parsed && parsed.wishId) || wishIdFromHoten || ('TW_' + hashStr(rawHoten + '|' + rawThoigian))).trim();
        const targetMssv = normMssv((parsed && parsed.targetMssv) || targetFromHoten);
        const targetName = String((parsed && parsed.targetName) || '').trim();
        const senderName = String((parsed && parsed.senderName) || 'Bạn bí mật').trim() || 'Bạn bí mật';
        const senderMssv = normMssv((parsed && parsed.senderMssv) || senderMssvFromTime);
        const ornamentId = String((parsed && parsed.ornamentId) || rawRow.phongban || ORNAMENTS[0].id).trim();
        const message = parsed ? String(parsed.message || '').trim() : rawWishStr;
        const createdAt = String((parsed && parsed.createdAt) || cleanTime || '').trim();
        const blacklist = String(rawRow.blacklist || 'UNLOCK_2026_12_25').trim();

        if (!targetMssv && !wishId) return null;

        return {
            wishId,
            targetMssv,
            targetName,
            senderName,
            senderMssv,
            ornamentId: ORNAMENT_MAP.has(ornamentId) ? ornamentId : ORNAMENTS[0].id,
            message,
            createdAt,
            blacklist,
            _rawHoten: rawHoten,
            _rawThoigian: rawThoigian,
            _optimistic: false
        };
    }

    function mergeTreeWishesFromRows(rawRows) {
        const rows = Array.isArray(rawRows) ? rawRows : [];
        const deduped = new Map();
        const seenSenderTarget = new Set();

        rows.forEach((r) => {
            const w = (r && r.wishId && r.targetMssv !== undefined && !r._rawHoten) ? r : parseTreeWishRow(r);
            if (!w) return;
            const sMssv = normMssv(w.senderMssv);
            const tMssv = normMssv(w.targetMssv);
            if (sMssv && tMssv && sMssv !== tMssv) {
                const pairKey = `${sMssv}=>${tMssv}`;
                if (seenSenderTarget.has(pairKey)) return;
                seenSenderTarget.add(pairKey);
            }
            const key = w.wishId || `${w.targetMssv}|${w.senderName}|${w.createdAt}`;
            deduped.set(key, w);
        });

        const nowMs = Date.now();
        state.optimisticWishes = state.optimisticWishes.filter((ow) => {
            const key = ow.wishId;
            const owPair = (ow.senderMssv && ow.targetMssv && normMssv(ow.senderMssv) !== normMssv(ow.targetMssv))
                ? `${normMssv(ow.senderMssv)}=>${normMssv(ow.targetMssv)}`
                : '';
            if (owPair && seenSenderTarget.has(owPair)) return false;
            return !deduped.has(key) && nowMs < (ow._expiresAt || 0);
        });

        const combined = [...deduped.values(), ...state.optimisticWishes];
        const byTarget = new Map();

        combined.forEach((w) => {
            const tKey = normMssv(w.targetMssv);
            if (!tKey) return;
            if (!byTarget.has(tKey)) byTarget.set(tKey, []);
            byTarget.get(tKey).push(w);
        });

        state.allWishes = combined;
        state.wishesByTarget = byTarget;
        return combined;
    }

    function hasSentWishToTarget(senderMssv, targetMssv) {
        const s = normMssv(senderMssv);
        const t = normMssv(targetMssv);
        if (!s || !t) return false;
        const pool = [...(state.allWishes || []), ...(state.optimisticWishes || [])];
        return pool.some(w => w && normMssv(w.senderMssv) === s && normMssv(w.targetMssv) === t);
    }

    function getWishesForMssv(mssv) {
        const key = normMssv(mssv);
        if (!key) return [];
        const list = state.wishesByTarget.get(key) || [];
        return list.slice();
    }

    function getGiftCheckinMapSafe() {
        try {
            if (global.giftCheckinMap && typeof global.giftCheckinMap.get === 'function') {
                return global.giftCheckinMap;
            }
        } catch (e) {}
        try {
            if (typeof giftCheckinMap !== 'undefined' && giftCheckinMap && typeof giftCheckinMap.get === 'function') {
                return giftCheckinMap;
            }
        } catch (e) {}
        return null;
    }

    function getEligibleRewardedWishIdsBySender(senderMssv) {
        const sMssv = normMssv(senderMssv);
        if (!sMssv) {
            return { wishIds: [], totalPts: 0, rewardedTargets: new Set() };
        }
        const rewardedTargets = new Set();
        const wishIds = [];
        const entries = [];

        (state.allWishes || []).forEach((w) => {
            if (!w || !w.wishId) return;
            const wSender = normMssv(w.senderMssv);
            const tMssv = normMssv(w.targetMssv);
            if (!wSender || wSender !== sMssv) return;
            if (!tMssv || tMssv === sMssv) return;
            if (rewardedTargets.has(tMssv)) return;
            rewardedTargets.add(tMssv);
            wishIds.push(w.wishId);
            entries.push({ wishId: w.wishId, targetMssv: tMssv });
        });

        return {
            wishIds,
            entries,
            totalPts: wishIds.length * TREE_WISH_REWARD_PTS,
            rewardedTargets
        };
    }

    function getEligibleRewardedWishIds(mssv) {
        return getEligibleRewardedWishIdsBySender(mssv);
    }

    function bootstrapFromLocalCache() {
        if (state.allWishes.length > 0) return;
        try {
            if (typeof getLocalCachedRows === 'function') {
                const cached = getLocalCachedRows();
                if (Array.isArray(cached) && cached.length) {
                    mergeTreeWishesFromRows(cached);
                }
            }
        } catch (e) {}
    }

    // -------------------------------------------------------------------------
    // Styles Injection (Self-Contained, dt-* Namespaced)
    // -------------------------------------------------------------------------
    function injectStyles() {
        if (state.stylesInjected || document.getElementById('decor-tree-204-styles')) {
            state.stylesInjected = true;
            return;
        }
        const style = document.createElement('style');
        style.id = 'decor-tree-204-styles';
        style.textContent = `
            #decorTreeRoot {
                position: relative;
                z-index: 5;
            }
            .dt-shell {
                background:
                    radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.2), transparent 52%),
                    radial-gradient(circle at 14% 24%, rgba(56, 189, 248, 0.14), transparent 36%),
                    radial-gradient(circle at 86% 28%, rgba(244, 63, 94, 0.15), transparent 36%),
                    linear-gradient(180deg, #091432 0%, #10214a 45%, #182c5c 80%, #203463 100%);
                border: 2px solid rgba(253, 224, 71, 0.55);
                border-radius: 1.5rem;
                padding: 1rem;
                color: #ffffff;
                box-shadow: 0 24px 55px rgba(2, 6, 23, 0.45);
                overflow: hidden;
                position: relative;
            }
            @media (min-width: 640px) {
                .dt-shell { padding: 1.5rem; }
            }
            .dt-topbar {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 0.75rem;
                margin-bottom: 0.9rem;
                position: relative;
                z-index: 4;
            }
            .dt-mode-tabs {
                display: inline-flex;
                flex-wrap: wrap;
                gap: 0.4rem;
                background: rgba(15, 23, 42, 0.55);
                border: 1px solid rgba(255, 255, 255, 0.16);
                padding: 0.3rem;
                border-radius: 1rem;
            }
            .dt-mode-btn {
                border: 0;
                border-radius: 0.78rem;
                padding: 0.5rem 0.9rem;
                font-size: 0.8rem;
                font-weight: 800;
                cursor: pointer;
                transition: all 0.2s ease;
                color: rgba(226, 232, 240, 0.9);
                background: transparent;
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
            }
            .dt-mode-btn:hover {
                color: #ffffff;
                background: rgba(255, 255, 255, 0.1);
            }
            .dt-mode-btn.is-active {
                background: linear-gradient(135deg, #fde047, #f59e0b);
                color: #450a0a;
                box-shadow: 0 4px 14px rgba(245, 158, 11, 0.45);
            }
            .dt-countdown-pill {
                display: inline-flex;
                align-items: center;
                gap: 0.4rem;
                padding: 0.45rem 0.85rem;
                border-radius: 9999px;
                font-size: 0.75rem;
                font-weight: 800;
                background: rgba(15, 23, 42, 0.7);
                border: 1px solid rgba(253, 224, 71, 0.45);
                color: #fef08a;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
            }
            .dt-countdown-pill.is-unlocked {
                background: rgba(6, 78, 59, 0.85);
                border-color: rgba(110, 231, 183, 0.65);
                color: #a7f3d0;
            }
            .dt-switcher-panel {
                background: rgba(15, 23, 42, 0.46);
                border: 1px solid rgba(255, 255, 255, 0.14);
                border-radius: 1.15rem;
                padding: 0.75rem;
                margin-bottom: 1rem;
                position: relative;
                z-index: 4;
            }
            .dt-switcher-controls {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.5rem;
                margin-bottom: 0.65rem;
            }
            .dt-search-wrap {
                position: relative;
                flex: 1 1 200px;
                min-width: 170px;
            }
            .dt-search-wrap input {
                width: 100%;
                padding: 0.5rem 0.75rem 0.5rem 2.1rem;
                border-radius: 0.8rem;
                border: 1px solid rgba(255, 255, 255, 0.22);
                background: rgba(255, 255, 255, 0.09);
                color: #ffffff;
                font-size: 0.8rem;
                outline: none;
            }
            .dt-search-wrap input::placeholder { color: rgba(226, 232, 240, 0.6); }
            .dt-search-wrap input:focus {
                border-color: #fde047;
                background: rgba(255, 255, 255, 0.14);
            }
            .dt-action-btn {
                border: 0;
                border-radius: 0.8rem;
                padding: 0.5rem 0.8rem;
                font-size: 0.75rem;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
                transition: transform 0.15s ease, filter 0.15s ease;
                white-space: nowrap;
            }
            .dt-action-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
            .dt-btn-gold {
                background: linear-gradient(135deg, #fde047, #f59e0b);
                color: #450a0a;
                box-shadow: 0 4px 12px rgba(245, 158, 11, 0.35);
            }
            .dt-btn-glass {
                background: rgba(255, 255, 255, 0.12);
                color: #f8fafc;
                border: 1px solid rgba(255, 255, 255, 0.22);
            }
            .dt-btn-crimson {
                background: linear-gradient(135deg, #ef4444, #b91c1c);
                color: #ffffff;
                border: 1px solid rgba(253, 224, 71, 0.65);
                box-shadow: 0 8px 20px rgba(185, 28, 28, 0.45);
            }
            .dt-member-strip {
                display: flex;
                gap: 0.5rem;
                overflow-x: auto;
                padding-bottom: 0.25rem;
                scrollbar-width: thin;
                scrollbar-color: rgba(253, 224, 71, 0.45) transparent;
            }
            .dt-member-chip {
                flex: 0 0 auto;
                display: inline-flex;
                align-items: center;
                gap: 0.45rem;
                padding: 0.38rem 0.65rem;
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.08);
                border: 1px solid rgba(255, 255, 255, 0.18);
                color: #f1f5f9;
                cursor: pointer;
                transition: all 0.18s ease;
                font-size: 0.74rem;
                font-weight: 700;
            }
            .dt-member-chip:hover {
                background: rgba(255, 255, 255, 0.16);
                border-color: rgba(253, 224, 71, 0.6);
            }
            .dt-member-chip.is-selected {
                background: linear-gradient(135deg, rgba(253, 224, 71, 0.28), rgba(245, 158, 11, 0.24));
                border-color: #fde047;
                color: #fef9c3;
                box-shadow: 0 0 14px rgba(253, 224, 71, 0.28);
            }
            .dt-member-chip img {
                width: 24px;
                height: 24px;
                border-radius: 9999px;
                object-fit: cover;
                border: 1.5px solid rgba(253, 224, 71, 0.7);
            }
            .dt-wish-badge {
                padding: 0.1rem 0.42rem;
                border-radius: 9999px;
                font-size: 0.68rem;
                font-weight: 900;
                background: rgba(15, 23, 42, 0.7);
                color: #fde047;
                border: 1px solid rgba(253, 224, 71, 0.35);
            }
            .dt-wish-badge.has-wishes {
                background: #dc2626;
                color: #ffffff;
                border-color: #fde047;
            }
            .dt-owner-header {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 0.75rem;
                background: linear-gradient(135deg, rgba(220, 38, 38, 0.22), rgba(20, 83, 45, 0.32));
                border: 1px solid rgba(253, 224, 71, 0.38);
                border-radius: 1.1rem;
                padding: 0.75rem 1rem;
                margin-bottom: 0.85rem;
                position: relative;
                z-index: 4;
            }
            .dt-owner-meta {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                min-width: 0;
            }
            .dt-owner-avatar {
                width: 48px;
                height: 48px;
                border-radius: 9999px;
                object-fit: cover;
                border: 2.5px solid #fde047;
                box-shadow: 0 0 14px rgba(253, 224, 71, 0.4);
                flex-shrink: 0;
            }
            .dt-tree-stage {
                position: relative;
                width: 100%;
                max-width: 660px;
                margin: 0 auto;
                border-radius: 1.25rem;
                background:
                    radial-gradient(circle at 50% 10%, rgba(253, 224, 71, 0.16), transparent 55%),
                    radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.14), transparent 52%);
                overflow: hidden;
                padding-bottom: 0.5rem;
            }
            .dt-tree-canvas {
                position: relative;
                width: 100%;
                margin: 0 auto;
                user-select: none;
            }
            .dt-tree-canvas svg.dt-tree-bg-svg {
                display: block;
                width: 100%;
                height: auto;
            }
            .dt-hanging-orn {
                position: absolute;
                transform: translate(-50%, -18%);
                display: flex;
                flex-direction: column;
                align-items: center;
                cursor: pointer;
                z-index: 6;
                transform-origin: 50% 0%;
                animation: dtOrnSway 3.4s ease-in-out infinite alternate;
                transition: filter 0.2s ease, z-index 0.1s;
                background: transparent;
                border: 0;
                padding: 0;
            }
            .dt-hanging-orn:hover,
            .dt-hanging-orn:focus-visible {
                z-index: 25;
                filter: drop-shadow(0 0 12px rgba(253, 224, 71, 0.85));
                outline: none;
            }
            .dt-hanging-orn:hover .dt-orn-icon-wrap {
                transform: scale(1.2);
            }
            .dt-orn-hook-line {
                width: 1.5px;
                height: 9px;
                background: linear-gradient(180deg, rgba(253, 224, 71, 0.35), #fde047);
                margin-bottom: -3px;
            }
            .dt-orn-icon-wrap {
                width: var(--orn-size, 48px);
                height: calc(var(--orn-size, 48px) * 1.12);
                transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
                filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.45));
            }
            .dt-sender-pill {
                margin-top: 2px;
                max-width: 96px;
                padding: 2px 7px;
                border-radius: 9999px;
                background: rgba(15, 23, 42, 0.88);
                border: 1px solid rgba(253, 224, 71, 0.6);
                color: #fef9c3;
                font-size: 10px;
                font-weight: 800;
                line-height: 1.25;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-shadow: 0 3px 8px rgba(0, 0, 0, 0.45);
                pointer-events: none;
            }
            .dt-hanging-orn.is-optimistic .dt-sender-pill {
                border-color: #6ee7b7;
                color: #a7f3d0;
            }
            @keyframes dtOrnSway {
                0% { transform: translate(-50%, -18%) rotate(-3.2deg); }
                100% { transform: translate(-50%, -18%) rotate(3.2deg); }
            }
            .dt-snow-dot {
                position: absolute;
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.82);
                pointer-events: none;
                animation: dtSnowFall linear infinite;
            }
            @keyframes dtSnowFall {
                0% { transform: translateY(-10px); opacity: 0; }
                15% { opacity: 0.9; }
                85% { opacity: 0.8; }
                100% { transform: translateY(520px); opacity: 0; }
            }
            .dt-empty-overlay {
                margin: 0.75rem auto 0.25rem;
                max-width: 460px;
                text-align: center;
                background: rgba(15, 23, 42, 0.65);
                border: 1px dashed rgba(253, 224, 71, 0.48);
                border-radius: 1rem;
                padding: 0.85rem 1rem;
                font-size: 0.82rem;
                color: #e2e8f0;
            }
            .dt-wish-roster {
                margin-top: 0.9rem;
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                gap: 0.45rem;
                position: relative;
                z-index: 4;
            }
            .dt-wish-chip-btn {
                border: 1px solid rgba(255, 255, 255, 0.2);
                background: rgba(15, 23, 42, 0.55);
                color: #f8fafc;
                border-radius: 9999px;
                padding: 0.3rem 0.68rem;
                font-size: 0.73rem;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
                transition: all 0.16s ease;
            }
            .dt-wish-chip-btn:hover {
                border-color: #fde047;
                background: rgba(253, 224, 71, 0.15);
                transform: translateY(-1px);
            }
            /* Upgraded Community Tree Styling */
            .tree-stage.dt-community-upgraded {
                background:
                    radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.24), transparent 52%),
                    radial-gradient(circle at 20% 25%, rgba(52, 211, 153, 0.14), transparent 40%),
                    radial-gradient(circle at 80% 30%, rgba(56, 189, 248, 0.16), transparent 40%),
                    linear-gradient(180deg, #071029 0%, #0f2149 48%, #162e5e 80%, #1e3a6e 100%) !important;
                box-shadow: 0 24px 55px rgba(2, 6, 23, 0.5), inset 0 0 40px rgba(253, 224, 71, 0.08);
            }
            .dt-comm-legend {
                position: relative;
                z-index: 10;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 0.5rem;
                margin-bottom: 0.6rem;
                padding: 0.5rem 0.85rem;
                border-radius: 0.9rem;
                background: rgba(15, 23, 42, 0.62);
                border: 1px solid rgba(253, 224, 71, 0.35);
                font-size: 0.74rem;
                color: #e2e8f0;
            }
            .dt-comm-legend-badge {
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
                padding: 0.2rem 0.65rem;
                border-radius: 9999px;
                background: linear-gradient(135deg, rgba(253, 224, 71, 0.24), rgba(16, 185, 129, 0.28));
                border: 1px solid rgba(110, 231, 183, 0.65);
                color: #fef08a;
                font-weight: 800;
            }
            .orn.dt-comm-orn-lit {
                z-index: 4;
                filter: drop-shadow(0 0 8px rgba(253, 224, 71, 0.72));
            }
            .orn.dt-comm-orn-lit::after {
                content: '';
                position: absolute;
                inset: -6px;
                border-radius: 9999px;
                background: radial-gradient(circle, rgba(253, 224, 71, 0.34) 0%, rgba(52, 211, 153, 0.42) 55%, transparent 74%);
                border: 1.5px solid rgba(253, 224, 71, 0.85);
                pointer-events: none;
                z-index: -1;
                animation: dtCommLitHalo 2.1s ease-in-out infinite;
            }
            .orn.dt-comm-orn-lit img {
                border: 2.5px solid #fde047 !important;
                box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.88), 0 0 15px #fde047, 0 0 26px rgba(52, 211, 153, 0.92) !important;
            }
            .dt-comm-lit-badge {
                position: absolute;
                right: -5px;
                bottom: -4px;
                z-index: 3;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 1px 4px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #fde047, #10b981);
                color: #052e16;
                border: 1.5px solid #ffffff;
                font-size: 9px;
                font-weight: 900;
                line-height: 1.1;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
                pointer-events: none;
            }
            @keyframes dtCommLitHalo {
                0%, 100% {
                    transform: scale(0.95);
                    opacity: 0.74;
                    box-shadow: 0 0 10px rgba(253, 224, 71, 0.72), 0 0 18px rgba(16, 185, 129, 0.6);
                }
                50% {
                    transform: scale(1.16);
                    opacity: 1;
                    box-shadow: 0 0 18px rgba(253, 224, 71, 0.96), 0 0 30px rgba(52, 211, 153, 0.95);
                }
            }
            .dt-community-jump-bar {
                margin-top: 0.65rem;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
                position: relative;
                z-index: 10;
            }
            /* Modals */
            .dt-modal-backdrop {
                position: fixed;
                inset: 0;
                z-index: 9999;
                background: rgba(2, 6, 23, 0.78);
                backdrop-filter: blur(6px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                overflow-y: auto;
            }
            .dt-modal-backdrop.hidden { display: none; }
            .dt-modal-card {
                width: 100%;
                max-width: 560px;
                max-height: 92vh;
                overflow-y: auto;
                border-radius: 1.5rem;
                border: 2px solid rgba(253, 224, 71, 0.7);
                background: linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #3b0764 100%);
                color: #f8fafc;
                box-shadow: 0 25px 60px rgba(0, 0, 0, 0.65);
                padding: 1.25rem;
                position: relative;
                animation: dtModalPop 0.22s ease-out;
            }
            @media (min-width: 640px) {
                .dt-modal-card { padding: 1.5rem; }
            }
            @keyframes dtModalPop {
                from { opacity: 0; transform: scale(0.94) translateY(8px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            .dt-orn-picker-grid {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.5rem;
            }
            @media (min-width: 480px) {
                .dt-orn-picker-grid {
                    grid-template-columns: repeat(5, minmax(0, 1fr));
                }
            }
            .dt-orn-choice {
                border: 1.5px solid rgba(255, 255, 255, 0.16);
                background: rgba(255, 255, 255, 0.06);
                border-radius: 0.9rem;
                padding: 0.45rem 0.3rem;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 0.25rem;
                cursor: pointer;
                transition: all 0.16s ease;
                color: #e2e8f0;
            }
            .dt-orn-choice:hover {
                border-color: rgba(253, 224, 71, 0.65);
                background: rgba(255, 255, 255, 0.12);
                transform: translateY(-2px);
            }
            .dt-orn-choice.is-picked {
                border-color: #fde047;
                background: rgba(253, 224, 71, 0.18);
                box-shadow: 0 0 0 2px rgba(253, 224, 71, 0.3);
                color: #fef08a;
            }
            .dt-orn-choice-svg {
                width: 38px;
                height: 42px;
            }
            .dt-orn-choice-label {
                font-size: 0.68rem;
                font-weight: 800;
                text-align: center;
                line-height: 1.15;
            }
            .dt-field-label {
                display: block;
                font-size: 0.75rem;
                font-weight: 800;
                color: #fde68a;
                margin-bottom: 0.3rem;
            }
            .dt-input, .dt-textarea {
                width: 100%;
                border-radius: 0.85rem;
                border: 1.5px solid rgba(255, 255, 255, 0.2);
                background: rgba(15, 23, 42, 0.65);
                color: #ffffff;
                padding: 0.6rem 0.85rem;
                font-size: 0.85rem;
                outline: none;
            }
            .dt-input:focus, .dt-textarea:focus {
                border-color: #fde047;
                background: rgba(15, 23, 42, 0.85);
            }
            .dt-sealed-card {
                background: linear-gradient(155deg, #450a0a 0%, #7f1d1d 55%, #1e293b 100%);
                border: 2px solid #fde047;
                border-radius: 1.25rem;
                padding: 1.25rem;
                text-align: center;
            }
            .dt-unlocked-letter {
                background: linear-gradient(170deg, #fffbeb 0%, #fef3c7 100%);
                color: #450a0a;
                border: 2px solid #f59e0b;
                border-radius: 1.25rem;
                padding: 1.25rem;
                box-shadow: inset 0 0 24px rgba(245, 158, 11, 0.16);
            }
        `;
        document.head.appendChild(style);
        state.stylesInjected = true;
    }

    // -------------------------------------------------------------------------
    // Personal Tree SVG & Branch Slot Layout
    // -------------------------------------------------------------------------
    function computePersonalTreeLayout(wishCount) {
        // Compute natural rows on the tree so any number of wishes fits cleanly
        const minWishesCap = 12;
        const needed = Math.max(wishCount, minWishesCap);
        let rows = 5;
        const capacity = (r) => {
            let sum = 0;
            for (let i = 0; i < r; i++) sum += (i + 2);
            return sum;
        };
        while (capacity(rows) < needed) rows++;

        const canvasW = 600;
        const starY = 58;
        const apexY = 92;
        const rowH = rows <= 6 ? 78 : Math.max(54, Math.floor(460 / rows));
        const baseY = apexY + rows * rowH + 46;
        const trunkH = 66;
        const canvasH = baseY + trunkH + 58;
        const cx = canvasW / 2;
        const hwBase = 248;

        const slots = [];
        for (let r = 0; r < rows; r++) {
            const countInRow = r + 2;
            const y = apexY + 46 + r * rowH;
            const progress = (y - apexY) / (baseY - apexY);
            const rowHalfW = Math.max(36, hwBase * progress * 0.78);
            for (let c = 0; c < countInRow; c++) {
                const frac = countInRow === 1 ? 0.5 : c / (countInRow - 1);
                const x = cx - rowHalfW + frac * (rowHalfW * 2);
                const stagger = ((r + c) % 2 === 0 ? -7 : 7);
                slots.push({
                    xPct: (x / canvasW) * 100,
                    yPct: ((y + stagger) / canvasH) * 100
                });
            }
        }

        // Order slots nicely from mid-upper down so 1-5 wishes sit centered and balanced
        return { canvasW, canvasH, cx, starY, apexY, baseY, hwBase, trunkH, rows, slots };
    }

    function buildPersonalTreeSvg(layout, ownerSeed) {
        const { canvasW, canvasH, cx, starY, apexY, baseY, hwBase, trunkH } = layout;
        const rand = prng(ownerSeed || 2042026);
        const uid = nextUid();
        const halfW = (y) => hwBase * Math.max(0, (y - apexY) / (baseY - apexY));

        let svg = `<svg class="dt-tree-bg-svg" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="dt-aura-${uid}" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stop-color="#fde047" stop-opacity="0.28"/>
                    <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.08"/>
                    <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="dt-pine-${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#063d25"/>
                    <stop offset="35%" stop-color="#15803d"/>
                    <stop offset="55%" stop-color="#22c55e"/>
                    <stop offset="100%" stop-color="#064e3b"/>
                </linearGradient>
                <linearGradient id="dt-pine-shade-${uid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
                    <stop offset="100%" stop-color="#022c22" stop-opacity="0.42"/>
                </linearGradient>
                <linearGradient id="dt-trunk-${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#3b1d0e"/>
                    <stop offset="50%" stop-color="#7c3f1d"/>
                    <stop offset="100%" stop-color="#3b1d0e"/>
                </linearGradient>
                <radialGradient id="dt-starglow-${uid}">
                    <stop offset="0%" stop-color="#fffbeb" stop-opacity="1"/>
                    <stop offset="45%" stop-color="#fde047" stop-opacity="0.5"/>
                    <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="dt-star-${uid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fffbeb"/>
                    <stop offset="50%" stop-color="#fde047"/>
                    <stop offset="100%" stop-color="#f59e0b"/>
                </linearGradient>
                <filter id="dt-shadow-${uid}" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#000000" flood-opacity="0.48"/>
                </filter>
            </defs>`;

        // Sky glow + twinkling background stars
        svg += `<ellipse cx="${cx}" cy="${(apexY + baseY) * 0.45}" rx="${hwBase * 1.25}" ry="${(baseY - apexY) * 0.65}" fill="url(#dt-aura-${uid})"/>`;
        for (let i = 0; i < 38; i++) {
            const sx = rand() * canvasW;
            const sy = rand() * (baseY - 20);
            if (Math.abs(sx - cx) < halfW(sy) + 18 && sy > apexY) continue;
            const sr = (0.8 + rand() * 1.7).toFixed(1);
            svg += `<circle class="tree-light" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${sr}" fill="#ffffff" style="animation-delay:${(rand() * 2).toFixed(2)}s"/>`;
        }

        // Snow ground hill
        svg += `<ellipse cx="${cx}" cy="${baseY + trunkH + 14}" rx="${hwBase * 1.18}" ry="38" fill="rgba(248, 250, 252, 0.92)"/>`;
        svg += `<ellipse cx="${cx}" cy="${baseY + trunkH + 22}" rx="${hwBase * 1.28}" ry="32" fill="rgba(226, 232, 240, 0.72)"/>`;

        // Trunk
        const trunkW = 52;
        svg += `<rect x="${cx - trunkW / 2}" y="${baseY - 8}" width="${trunkW}" height="${trunkH + 10}" rx="8" fill="url(#dt-trunk-${uid})"/>`;
        svg += `<rect x="${cx - trunkW / 2}" y="${baseY - 8}" width="${trunkW}" height="12" fill="#000000" opacity="0.28"/>`;

        // Multi-tiered lush pine boughs
        const tiers = Math.max(5, Math.min(8, layout.rows + 1));
        const fullH = baseY - apexY;
        const tierList = [];
        for (let k = tiers - 1; k >= 0; k--) {
            const yTop = k === 0 ? apexY - 6 : apexY + fullH * (k / tiers) * 0.74;
            const yBot = apexY + fullH * ((k + 1) / tiers);
            const bw = halfW(yBot) + 18;
            const tw = k === 0 ? 0 : halfW(yTop) * 0.36;
            const scallops = Math.max(5, Math.round(bw / 26));
            const step = (bw * 2) / scallops;
            const dip = 13;

            let botD = '';
            for (let j = 0; j < scallops; j++) {
                const x1 = cx - bw + step * j;
                const x2 = x1 + step;
                botD += ` Q ${(x1 + x2) / 2} ${yBot + dip} ${x2} ${yBot}`;
            }
            const midY = (yTop + yBot) / 2;
            const pathD = `M ${cx - tw} ${yTop} Q ${cx - bw * 0.44} ${midY} ${cx - bw} ${yBot}${botD} Q ${cx + bw * 0.44} ${midY} ${cx + tw} ${yTop} Z`;
            tierList.push({ k, pathD, yTop, yBot, bw, snowD: `M ${cx - bw} ${yBot}${botD}` });
        }

        tierList.forEach((tp) => {
            svg += `<path d="${tp.pathD}" fill="url(#dt-pine-${uid})" filter="url(#dt-shadow-${uid})"/>`;
            svg += `<path d="${tp.pathD}" fill="url(#dt-pine-shade-${uid})"/>`;
            svg += `<path d="${tp.snowD}" fill="none" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" opacity="0.88"/>`;
        });

        // Warm golden garlands & twinkling fairy lights
        const lightColors = ['#fde047', '#f87171', '#38bdf8', '#f472b6', '#a3e635', '#fb923c'];
        tierList.forEach((tp, ti) => {
            const h = tp.yBot - tp.yTop;
            const x0 = cx - tp.bw * 0.8;
            const y0 = tp.yBot - h * 0.46;
            const x2 = cx + tp.bw * 0.8;
            const y2 = tp.yBot - h * 0.2;
            const qx = cx;
            const qy = tp.yBot + h * 0.04;
            svg += `<path d="M ${x0} ${y0} Q ${qx} ${qy} ${x2} ${y2}" fill="none" stroke="#fcd34d" stroke-width="2.2" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.85"/>`;
            const nLights = Math.max(5, Math.round(tp.bw / 28));
            for (let i = 0; i <= nLights; i++) {
                const t = i / nLights;
                const lx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * qx + t * t * x2;
                const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * qy + t * t * y2;
                const col = lightColors[(i + ti) % lightColors.length];
                svg += `<circle class="tree-light" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.8" fill="${col}" style="filter:drop-shadow(0 0 5px ${col});animation-delay:${((i * 0.23 + ti * 0.35) % 1.5).toFixed(2)}s"/>`;
            }
        });

        // Base Gift Boxes around the trunk
        const boxY = baseY + trunkH - 18;
        svg += `
            <g transform="translate(${cx - 125}, ${boxY - 12})">
                <rect x="0" y="0" width="38" height="32" rx="4" fill="#dc2626" stroke="#fecaca" stroke-width="1.5"/>
                <rect x="16" y="0" width="6" height="32" fill="#fde047"/>
                <rect x="0" y="13" width="38" height="6" fill="#fde047"/>
                <circle cx="19" cy="-2" r="4" fill="#fde047"/>
            </g>
            <g transform="translate(${cx - 75}, ${boxY - 4})">
                <rect x="0" y="0" width="30" height="26" rx="4" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.5"/>
                <rect x="12" y="0" width="6" height="26" fill="#ffffff"/>
                <rect x="0" y="10" width="30" height="5" fill="#ffffff"/>
            </g>
            <g transform="translate(${cx + 46}, ${boxY - 10})">
                <rect x="0" y="0" width="36" height="30" rx="4" fill="#10b981" stroke="#a7f3d0" stroke-width="1.5"/>
                <rect x="15" y="0" width="6" height="30" fill="#ef4444"/>
                <rect x="0" y="12" width="36" height="5.5" fill="#ef4444"/>
            </g>
            <g transform="translate(${cx + 94}, ${boxY - 2})">
                <rect x="0" y="0" width="28" height="24" rx="4" fill="#f59e0b" stroke="#fef08a" stroke-width="1.5"/>
                <rect x="11" y="0" width="5" height="24" fill="#dc2626"/>
                <rect x="0" y="9" width="28" height="5" fill="#dc2626"/>
            </g>`;

        // Glowing Golden Star Topper
        const starR = 30;
        let pts = '';
        for (let i = 0; i < 10; i++) {
            const ang = -Math.PI / 2 + (i * Math.PI) / 5;
            const r = i % 2 === 0 ? starR : starR * 0.44;
            pts += `${(cx + r * Math.cos(ang)).toFixed(1)},${(starY + r * Math.sin(ang)).toFixed(1)} `;
        }
        svg += `<circle class="tree-star-glow" cx="${cx}" cy="${starY}" r="${starR * 2.1}" fill="url(#dt-starglow-${uid})"/>`;
        svg += `<g class="tree-star-svg">`;
        for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            svg += `<line x1="${(cx + Math.cos(ang) * starR * 1.08).toFixed(1)}" y1="${(starY + Math.sin(ang) * starR * 1.08).toFixed(1)}" x2="${(cx + Math.cos(ang) * starR * 1.85).toFixed(1)}" y2="${(starY + Math.sin(ang) * starR * 1.85).toFixed(1)}" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>`;
        }
        svg += `</g>`;
        svg += `<polygon points="${pts}" fill="url(#dt-star-${uid})" stroke="#b45309" stroke-width="1.6"/>`;
        svg += `</svg>`;
        return svg;
    }

    // -------------------------------------------------------------------------
    // Upgraded Community Tree Visual (#christmasTreePyramid)
    // -------------------------------------------------------------------------
    function renderUpgradedCommunityTree(membersList, force = false) {
        const container = document.getElementById('christmasTreePyramid');
        const countBadge = document.getElementById('treeMemberCountBadge');
        if (!container) return;

        const list = getMembersList(membersList);
        const totalMembers = list.length;
        global._treeMembersList = list;

        if (countBadge) countBadge.textContent = `🌟 ${totalMembers} Thành Viên Trên Cây Thông`;
        const hubTreeCount = document.getElementById('hubTreeCount');
        if (hubTreeCount) hubTreeCount.textContent = totalMembers;
        const homeTreeStat = document.getElementById('homeTreeStat');
        if (homeTreeStat) homeTreeStat.textContent = totalMembers;

        const stageEl = container.closest('.tree-stage');
        if (stageEl) stageEl.classList.add('dt-community-upgraded');

        const availW = container.clientWidth;
        if (!availW) {
            global._treeLastSig = '';
            return;
        }

        const me = getCurrentUser();
        const myMssv = me ? normMssv(me.mssv) : '';
        const ckMap = getGiftCheckinMapSafe();
        const ckSig = list.map(m => {
            const ck = ckMap ? ckMap.get(normMssv(m.mssv)) : null;
            return (ck && ck.status === 'APPROVED') ? '1' : '0';
        }).join('');
        const sig = 'UPGRADED|' + availW + '|' + myMssv + '|' + ckSig + '|' + list.map(m => (m.mssv || m.hoten) + ':' + String(m.phongban || '').length).join(',');
        if (!force && sig === global._treeLastSig) return;
        global._treeLastSig = sig;

        const slotsNeeded = Math.max(totalMembers, 10);
        let R = 1;
        while ((R * (R + 1)) / 2 < slotsNeeded) R++;

        const isMobile = availW < 520;
        const minS = isMobile ? 22 : 26;
        const s = Math.min(76, Math.max(minS, (availW - 40) / (R + 0.8)));
        const rowH = s * 1.02;
        const a = s * 0.8;
        const showNames = s >= 56;

        const canvasW = Math.max(availW, Math.ceil(R * s + 70));
        const cx = canvasW / 2;
        const starR = Math.max(24, Math.min(42, s * 0.65));
        const topPad = starR * 2 + 24;
        const apexY = topPad - rowH * 0.55;
        const baseY = topPad + R * rowH + rowH * 0.16;
        const hwBase = (R * s) / 2 + s * 0.88;
        const trunkW = Math.max(32, hwBase * 0.2);
        const trunkH = Math.max(36, s * 0.92);
        const canvasH = baseY + trunkH + 66;
        const halfW = (y) => hwBase * Math.max(0, y - apexY) / (baseY - apexY);

        const rand = prng(totalMembers * 9973 + 204);
        const uid = nextUid();

        let svg = `<svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="dt-comm-aurora-${uid}" cx="50%" cy="35%" r="60%">
                    <stop offset="0%" stop-color="#34d399" stop-opacity="0.2"/>
                    <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.1"/>
                    <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="dt-comm-leaf-${uid}" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stop-color="#063d25"/>
                    <stop offset="40%" stop-color="#15803d"/>
                    <stop offset="62%" stop-color="#22c55e"/>
                    <stop offset="100%" stop-color="#064e3b"/>
                </linearGradient>
                <linearGradient id="dt-comm-shade-${uid}" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stop-color="#000" stop-opacity="0"/>
                    <stop offset="100%" stop-color="#022c22" stop-opacity="0.34"/>
                </linearGradient>
                <linearGradient id="dt-comm-trunk-${uid}" x1="0" x2="1">
                    <stop offset="0%" stop-color="#3b1d0e"/>
                    <stop offset="50%" stop-color="#854d0e"/>
                    <stop offset="100%" stop-color="#3b1d0e"/>
                </linearGradient>
                <radialGradient id="dt-comm-sglow-${uid}">
                    <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.98"/>
                    <stop offset="42%" stop-color="#fde047" stop-opacity="0.5"/>
                    <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="dt-comm-star-${uid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fffbeb"/>
                    <stop offset="45%" stop-color="#fde047"/>
                    <stop offset="100%" stop-color="#f59e0b"/>
                </linearGradient>
                <filter id="dt-comm-soft-${uid}" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#000" flood-opacity="0.46"/>
                </filter>
            </defs>`;

        svg += `<ellipse cx="${cx}" cy="${canvasH * 0.42}" rx="${Math.min(canvasW * 0.48, hwBase * 1.4)}" ry="${canvasH * 0.36}" fill="url(#dt-comm-aurora-${uid})"/>`;

        for (let i = 0; i < 54; i++) {
            const x = rand() * canvasW;
            const y = rand() * canvasH * 0.86;
            if (Math.abs(x - cx) < halfW(y) + 16 && y > apexY - 10 && y < baseY) continue;
            const r = 0.7 + rand() * 1.7;
            svg += `<circle class="tree-light" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" style="animation-delay:${(rand() * 2).toFixed(2)}s;animation-duration:${(1.2 + rand() * 2).toFixed(2)}s"/>`;
        }

        svg += `<rect x="${cx - trunkW / 2}" y="${baseY - 6}" width="${trunkW}" height="${trunkH}" rx="6" fill="url(#dt-comm-trunk-${uid})"/>`;
        svg += `<rect x="${cx - trunkW / 2}" y="${baseY - 6}" width="${trunkW}" height="9" fill="#000" opacity="0.32"/>`;

        const T = Math.max(4, Math.min(8, Math.round(R / 2) + 1));
        const tierPaths = [];
        const fullH = baseY - apexY;
        for (let k = T - 1; k >= 0; k--) {
            const yTop = k === 0 ? apexY - 5 : apexY + fullH * (k / T) * 0.76;
            const yBot = apexY + fullH * ((k + 1) / T);
            const bw = halfW(yBot) + s * 0.28;
            const tw = k === 0 ? 0 : halfW(yTop) * 0.35;
            const scallops = Math.max(5, Math.round(bw / Math.max(16, s * 0.55)));
            const step = (bw * 2) / scallops;
            const dip = Math.min(14, s * 0.22);

            let bottom = '';
            for (let j = 0; j < scallops; j++) {
                const x1 = cx - bw + step * j;
                const x2 = x1 + step;
                bottom += ` Q ${(x1 + x2) / 2} ${yBot + dip} ${x2} ${yBot}`;
            }
            const midY = (yTop + yBot) / 2;
            const d = `M ${cx - tw} ${yTop} Q ${cx - bw * 0.42} ${midY} ${cx - bw} ${yBot}${bottom} Q ${cx + bw * 0.42} ${midY} ${cx + tw} ${yTop} Z`;
            tierPaths.push({ k, d, yTop, yBot, bw, bottomPath: `M ${cx - bw} ${yBot}${bottom}` });
        }

        tierPaths.forEach((tp) => {
            svg += `<path d="${tp.d}" fill="url(#dt-comm-leaf-${uid})" filter="url(#dt-comm-soft-${uid})"/>`;
            svg += `<path d="${tp.d}" fill="url(#dt-comm-shade-${uid})"/>`;
            svg += `<path d="${tp.bottomPath}" fill="none" stroke="#f8fafc" stroke-width="${Math.max(3.2, s * 0.085)}" stroke-linecap="round" opacity="0.92"/>`;
        });

        const lightColors = ['#fde047', '#f87171', '#60a5fa', '#f472b6', '#a3e635', '#fb923c'];
        tierPaths.forEach((tp, ti) => {
            const h = tp.yBot - tp.yTop;
            const x0 = cx - tp.bw * 0.82;
            const y0 = tp.yBot - h * 0.5;
            const x2 = cx + tp.bw * 0.82;
            const y2 = tp.yBot - h * 0.22;
            const qx = cx;
            const qy = tp.yBot + h * 0.02;
            svg += `<path d="M ${x0} ${y0} Q ${qx} ${qy} ${x2} ${y2}" fill="none" stroke="#fcd34d" stroke-width="2.2" stroke-dasharray="1.5 5.5" stroke-linecap="round" opacity="0.88"/>`;
            const nLights = Math.max(5, Math.round(tp.bw / 22));
            for (let i = 0; i <= nLights; i++) {
                const t = i / nLights;
                const lx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * qx + t * t * x2;
                const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * qy + t * t * y2;
                const col = lightColors[(i + ti) % lightColors.length];
                svg += `<circle class="tree-light" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" fill="${col}" style="filter:drop-shadow(0 0 4.5px ${col});animation-delay:${((i * 0.27 + ti * 0.4) % 1.6).toFixed(2)}s"/>`;
            }
        });

        const sy = apexY - starR * 0.35;
        let starPts = '';
        for (let i = 0; i < 10; i++) {
            const ang = -Math.PI / 2 + (i * Math.PI) / 5;
            const rr = i % 2 === 0 ? starR : starR * 0.45;
            starPts += `${(cx + rr * Math.cos(ang)).toFixed(1)},${(sy + rr * Math.sin(ang)).toFixed(1)} `;
        }
        svg += `<circle class="tree-star-glow" cx="${cx}" cy="${sy}" r="${starR * 2.25}" fill="url(#dt-comm-sglow-${uid})"/>`;
        svg += `<g class="tree-star-svg">`;
        for (let i = 0; i < 12; i++) {
            const ang = (i * Math.PI) / 6;
            svg += `<line x1="${cx + Math.cos(ang) * starR * 1.1}" y1="${sy + Math.sin(ang) * starR * 1.1}" x2="${cx + Math.cos(ang) * starR * 1.95}" y2="${sy + Math.sin(ang) * starR * 1.95}" stroke="#fef08a" stroke-width="1.7" stroke-linecap="round" opacity="0.76"/>`;
        }
        svg += `</g>`;
        svg += `<polygon points="${starPts}" fill="url(#dt-comm-star-${uid})" stroke="#b45309" stroke-width="1.5" style="cursor:pointer" onclick="showToast('🌟 Ngôi Sao Bắc Đẩu đang dẫn lối cho ${totalMembers} thành viên Secret Santa 2026!', '🎄')"/>`;
        svg += `</svg>`;

        const ringColors = ['#fde047', '#f87171', '#7dd3fc', '#f9a8d4', '#bef264', '#fdba74', '#c4b5fd'];
        const baubleColors = ['#ef4444', '#fbbf24', '#38bdf8', '#e879f9', '#f8fafc', '#a3e635'];
        let orns = '';
        let cursor = 0;
        let myRow = -1;
        let myIdx = -1;
        let litCount = 0;
        let myGiftApproved = false;

        for (let r = 0; r < R; r++) {
            const y = topPad + r * rowH + rowH * 0.35;
            for (let i = 0; i <= r; i++) {
                const x = cx + (i - r / 2) * s;
                if (cursor < totalMembers) {
                    const mIdx = cursor++;
                    const m = list[mIdx];
                    const avatar = getMemberAvatar(m, mIdx);
                    const isMe = myMssv && normMssv(m.mssv) === myMssv;
                    const ck = ckMap ? ckMap.get(normMssv(m.mssv)) : null;
                    const isGiftApproved = Boolean(ck && ck.status === 'APPROVED');
                    if (isGiftApproved) litCount++;
                    if (isMe) {
                        myRow = r + 1;
                        myIdx = mIdx;
                        myGiftApproved = isGiftApproved;
                    }
                    const ring = ringColors[mIdx % ringColors.length];
                    const searchKey = (String(m.hoten || '') + ' ' + String(m.mssv || '')).toLowerCase();
                    const wishCnt = getWishesForMssv(m.mssv).length;
                    const ornClasses = `orn${isMe ? ' is-me' : ''}${isGiftApproved ? ' dt-comm-orn-lit' : ''}`;
                    const giftStatusTip = isGiftApproved ? ' • ✨ Đã check-in quà & được BTC xác nhận' : '';
                    const litBadgeHtml = isGiftApproved
                        ? `<span class="dt-comm-lit-badge" title="✨ Đã check-in quà &amp; được BTC xác nhận">✨</span>`
                        : '';
                    orns += `
                        <div class="${ornClasses}" data-key="${esc(searchKey)}" data-idx="${mIdx}"
                             onclick="celebrateTreeMember(${mIdx}, event)"
                             style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${a.toFixed(1)}px;height:${a.toFixed(1)}px;--ring:${ring};animation-delay:${(-(mIdx % 7) * 0.45).toFixed(2)}s">
                            <img src="${avatar}" alt="" loading="lazy">
                            ${litBadgeHtml}
                            <span class="orn-tip">#${mIdx + 1} • ${esc(m.hoten || '---')}${m.mssv ? ' • ' + esc(m.mssv) : ''} • 🎁 ${wishCnt} lời chúc${giftStatusTip}</span>
                            ${showNames ? `<span class="orn-name">${esc(m.hoten || '---')}${isGiftApproved ? ' ✨' : ''}</span>` : ''}
                        </div>`;
                } else {
                    const bs = Math.max(8, a * 0.42);
                    const col = baubleColors[(r + i) % baubleColors.length];
                    orns += `<span class="bauble tree-light" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${bs.toFixed(1)}px;height:${bs.toFixed(1)}px;background:${col};color:${col};animation-delay:${(((r + i) * 0.3) % 1.6).toFixed(2)}s"></span>`;
                }
            }
        }

        const giftSize = Math.max(22, Math.min(40, s * 0.72));
        const gifts = ['🎁', '⛄', '🧸', '🎀', '🎁', '🍭', '🎁'];
        let giftsHtml = '';
        gifts.forEach((g, i) => {
            const off = (i - (gifts.length - 1) / 2) * giftSize * 1.05;
            giftsHtml += `<span style="position:absolute;left:${(cx + off).toFixed(1)}px;top:${(baseY + trunkH - giftSize * 0.55).toFixed(1)}px;transform:translateX(-50%);font-size:${giftSize}px;line-height:1;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));">${g}</span>`;
        });

        let legendEl = document.getElementById('dtCommunityLitLegend');
        if (!legendEl && container.parentNode) {
            legendEl = document.createElement('div');
            legendEl.id = 'dtCommunityLitLegend';
            legendEl.className = 'dt-comm-legend';
            container.parentNode.insertBefore(legendEl, container);
        }
        if (legendEl) {
            legendEl.innerHTML = `
                <span class="dt-comm-legend-badge">✨ Đã thắp sáng: <strong>${litCount}/${totalMembers}</strong> quả châu</span>
                <span class="text-emerald-200 font-bold">✨ Quả châu phát sáng = Đã check-in quà được BTC duyệt</span>
            `;
        }

        container.innerHTML = `
            <div class="tree-canvas" style="width:${canvasW}px;height:${canvasH}px">
                <div class="tree-snow-ground"></div>
                ${svg}
                ${orns}
                ${giftsHtml}
            </div>`;

        const info = document.getElementById('treeInfoLine');
        if (info) {
            const litSummary = `✨ Đang phát sáng <strong class="text-emerald-300">${litCount}/${totalMembers}</strong> quả châu (đã check-in quà được BTC duyệt)`;
            info.innerHTML = myIdx >= 0
                ? `📍 Bạn là quả châu <strong class="text-amber-300">#${myIdx + 1}</strong> ở <strong class="text-amber-300">tầng ${myRow}</strong> / ${R} tầng${myGiftApproved ? ' <strong class="text-emerald-300">(✨ Quả châu của bạn đang phát sáng!)</strong>' : ''} • ${litSummary} • Bấm vào quả châu để bắn pháo hoa hoặc sang <strong class="text-emerald-300">🎄 Cây Thông Cá Nhân</strong> để treo thư chúc!`
                : `Cây thông hiện có ${R} tầng • ${litSummary} • Rê chuột (hoặc chạm) vào quả châu để xem tên, bấm để bắn pháo hoa 🎆`;
        }

        if (global._treeSearchQuery && typeof global.filterTreeMembers === 'function') {
            global.filterTreeMembers(global._treeSearchQuery);
        }
    }

    // -------------------------------------------------------------------------
    // Mounting & Rendering #hubPanelTree
    // -------------------------------------------------------------------------
    function ensureDomMounted() {
        const panel = document.getElementById('hubPanelTree');
        if (!panel) return null;

        let root = document.getElementById('decorTreeRoot');
        let communityStage = document.getElementById('decorTreeCommunityStage');

        if (!communityStage) {
            const existingStage = panel.querySelector('.tree-stage');
            if (existingStage) {
                existingStage.id = 'decorTreeCommunityStage';
                communityStage = existingStage;
            }
        }

        if (!root) {
            root = document.createElement('div');
            root.id = 'decorTreeRoot';
            if (communityStage && communityStage.parentNode === panel) {
                panel.insertBefore(root, communityStage);
            } else {
                panel.appendChild(root);
            }
        }

        if (communityStage) {
            communityStage.classList.add('dt-community-upgraded');
            // Add quick back-to-personal button bar in Community view if not added yet
            if (!document.getElementById('dtCommunityQuickBar')) {
                const bar = document.createElement('div');
                bar.id = 'dtCommunityQuickBar';
                bar.className = 'dt-community-jump-bar';
                bar.innerHTML = `
                    <button type="button" class="dt-action-btn dt-btn-gold" onclick="DecorTree204.openTreeForMssv('')">
                        🎄 Quay lại Cây Thông Cá Nhân (DecorMyTree)
                    </button>
                `;
                communityStage.appendChild(bar);
            }
        }

        ensureModalsCreated();
        return { panel, root, communityStage };
    }

    function resolveActiveTargetMember(members) {
        const list = members || [];
        const me = getCurrentUser();
        const myMssv = me ? normMssv(me.mssv) : '';

        // Check URL deep link once if activeTargetMssv is not yet chosen
        if (!state._userPickedTree && !state.activeTargetMssv) {
            try {
                const params = new URLSearchParams(global.location.search || '');
                const qTree = normMssv(params.get('tree') || '');
                if (qTree && list.some(m => normMssv(m.mssv) === qTree)) {
                    state.activeTargetMssv = qTree;
                    state._userPickedTree = true;
                }
            } catch (e) {}
        }

        if (state._userPickedTree && state.activeTargetMssv) {
            const found = list.find(m => normMssv(m.mssv) === normMssv(state.activeTargetMssv));
            if (found) return found;
        }

        if (myMssv) {
            const mine = list.find(m => normMssv(m.mssv) === myMssv);
            if (mine) {
                state.activeTargetMssv = myMssv;
                return mine;
            }
            if (me) {
                state.activeTargetMssv = myMssv;
                return me;
            }
        }

        if (state.activeTargetMssv) {
            const found = list.find(m => normMssv(m.mssv) === normMssv(state.activeTargetMssv));
            if (found) return found;
        }

        if (list.length > 0) {
            state.activeTargetMssv = normMssv(list[0].mssv || list[0].hoten);
            return list[0];
        }
        return null;
    }

    function renderTreePanel(membersInput, force = false) {
        injectStyles();
        bootstrapFromLocalCache();

        const members = getMembersList(membersInput);
        global._treeMembersList = members;
        const hubTreeCount = document.getElementById('hubTreeCount');
        if (hubTreeCount) hubTreeCount.textContent = members.length;
        const homeTreeStat = document.getElementById('homeTreeStat');
        if (homeTreeStat) homeTreeStat.textContent = members.length;
        const countBadge = document.getElementById('treeMemberCountBadge');
        if (countBadge) countBadge.textContent = `🌟 ${members.length} Thành Viên Trên Cây Thông`;

        const refs = ensureDomMounted();
        if (!refs) return;

        const me = getCurrentUser();
        const myMssv = me ? normMssv(me.mssv) : '';
        const target = resolveActiveTargetMember(members);
        const targetMssv = target ? normMssv(target.mssv || target.hoten) : '';

        // Toggle community stage visibility cleanly
        if (refs.communityStage) {
            if (state.mode === 'community') {
                refs.communityStage.classList.remove('hidden');
            } else {
                refs.communityStage.classList.add('hidden');
            }
        }

        const unlocked = isUnlocked();
        const countdownText = getCountdownBannerText();

        // Filter member switcher list
        const query = state.memberSearch.trim().toLowerCase();
        const filteredMembers = members.filter((m) => {
            if (!query) return true;
            const hay = (String(m.hoten || '') + ' ' + String(m.mssv || '')).toLowerCase();
            return hay.includes(query);
        });

        // Build Member Switcher Chips
        let chipsHtml = '';
        if (filteredMembers.length === 0) {
            chipsHtml = `<div class="text-xs text-slate-300 py-1 px-2">Không tìm thấy thành viên nào khớp "${esc(state.memberSearch)}".</div>`;
        } else {
            chipsHtml = filteredMembers.map((m, idx) => {
                const mMssv = normMssv(m.mssv || m.hoten);
                const isSelected = mMssv === targetMssv;
                const isMine = myMssv && mMssv === myMssv;
                const wishes = getWishesForMssv(mMssv);
                const av = getMemberAvatar(m, idx);
                return `
                    <button type="button"
                            class="dt-member-chip${isSelected ? ' is-selected' : ''}"
                            onclick="DecorTree204.openTreeForMssv('${esc(mMssv)}')"
                            title="${esc(m.hoten || 'Thành viên')} (${esc(mMssv)})">
                        <img src="${av}" alt="" loading="lazy">
                        <span class="truncate max-w-[115px]">${esc(m.hoten || 'Thành viên')}${isMine ? ' (Tôi)' : ''}</span>
                        <span class="dt-wish-badge${wishes.length > 0 ? ' has-wishes' : ''}">🎁 ${wishes.length}</span>
                    </button>`;
            }).join('');
        }

        // Build Personal Tree Visual
        let personalSectionHtml = '';
        if (state.mode === 'personal') {
            if (!target) {
                personalSectionHtml = `
                    <div class="dt-empty-overlay">
                        🌲 Đang chờ dữ liệu thành viên Secret Santa 204 tải xong...
                    </div>`;
            } else {
                const wishes = getWishesForMssv(targetMssv);
                const layout = computePersonalTreeLayout(wishes.length);
                const treeSvg = buildPersonalTreeSvg(layout, hashStr(targetMssv || target.hoten));
                const ownerAvatar = getMemberAvatar(target, 0);
                const isMyTree = myMssv && targetMssv === myMssv;

                // Snowflakes overlay
                let snowHtml = '';
                const snowRand = prng(hashStr(targetMssv || '204'));
                for (let sIdx = 0; sIdx < 16; sIdx++) {
                    const left = (snowRand() * 96 + 2).toFixed(1);
                    const size = (2.5 + snowRand() * 3.5).toFixed(1);
                    const dur = (6 + snowRand() * 6).toFixed(2);
                    const delay = (snowRand() * 5).toFixed(2);
                    snowHtml += `<span class="dt-snow-dot" style="left:${left}%;top:0;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:-${delay}s;"></span>`;
                }

                // Hanging ornaments on branches (STRICT PRIVACY: only tree owner can read message even after UNLOCK_TS!)
                const canReadThisTree = canViewerReadTreeWish(targetMssv);
                const ornSizePx = wishes.length > 26 ? 38 : (wishes.length > 15 ? 43 : 48);
                const ornsHtml = wishes.map((w, idx) => {
                    const slot = layout.slots[idx] || layout.slots[idx % layout.slots.length];
                    const ornDef = getOrnament(w.ornamentId);
                    const uid = nextUid();
                    const swayDelay = (-(idx % 6) * 0.55).toFixed(2);
                    const hoverTitle = !unlocked
                        ? `🔒 Thư niêm phong từ ${w.senderName} — Mở khóa lúc 00:00 ngày 25/12/2026`
                        : (canReadThisTree
                            ? `💌 Thư từ ${w.senderName} — Bấm để mở đọc`
                            : `🔒 Thư riêng tư từ ${w.senderName} — Chỉ ${target.hoten || targetMssv} mới mở đọc được`);

                    return `
                        <button type="button"
                                class="dt-hanging-orn${w._optimistic ? ' is-optimistic' : ''}"
                                style="left:${slot.xPct.toFixed(2)}%;top:${slot.yPct.toFixed(2)}%;--orn-size:${ornSizePx}px;animation-delay:${swayDelay}s;"
                                onclick="DecorTree204.openReadWishModal('${esc(w.wishId)}', '${esc(targetMssv)}')"
                                title="${esc(hoverTitle)}">
                            <span class="dt-orn-hook-line"></span>
                            <span class="dt-orn-icon-wrap">${ornDef.renderSvg(uid)}</span>
                            <span class="dt-sender-pill">${esc(w.senderName)}</span>
                        </button>`;
                }).join('');

                const rosterHtml = wishes.length > 0
                    ? `<div class="dt-wish-roster">
                        ${wishes.map((w) => {
                            const ornDef = getOrnament(w.ornamentId);
                            return `
                                <button type="button"
                                        class="dt-wish-chip-btn"
                                        onclick="DecorTree204.openReadWishModal('${esc(w.wishId)}', '${esc(targetMssv)}')">
                                    <span>${(unlocked && canReadThisTree) ? '💌' : '🔒'}</span>
                                    <span>${esc(ornDef.name)}</span>
                                    <span class="text-amber-300">• ${esc(w.senderName)}</span>
                                </button>`;
                        }).join('')}
                       </div>`
                    : `<div class="dt-empty-overlay">
                        🎄 Cây thông của <strong>${esc(target.hoten || targetMssv)}</strong> chưa có quả châu lời chúc nào.<br>
                        Hãy là người đầu tiên bấm <strong>"✨ Treo Lời Chúc Lên Cây"</strong> nhé!
                       </div>`;

                personalSectionHtml = `
                    <div class="dt-switcher-panel">
                        <div class="dt-switcher-controls">
                            <div class="dt-search-wrap">
                                <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none">🔍</span>
                                <input type="text"
                                       id="dtMemberSearchInput"
                                       value="${esc(state.memberSearch)}"
                                       oninput="DecorTree204._onSearchInput(this.value)"
                                       placeholder="Tìm bạn bè theo tên hoặc MSSV để ghé thăm cây thông...">
                            </div>
                            <button type="button" class="dt-action-btn dt-btn-gold" onclick="DecorTree204._jumpToMyTree()">
                                🏠 Cây Thông Của Tôi
                            </button>
                            <button type="button" class="dt-action-btn dt-btn-glass" onclick="DecorTree204._visitRandomTree()">
                                🔀 Ghé Ngẫu Nhiên
                            </button>
                            <button type="button" class="dt-action-btn dt-btn-glass" onclick="DecorTree204._shareActiveTree()">
                                🔗 Chia Sẻ Cây Này
                            </button>
                        </div>
                        <div class="dt-member-strip" aria-label="Danh sách cây thông thành viên">
                            ${chipsHtml}
                        </div>
                    </div>

                    <div class="dt-owner-header">
                        <div class="dt-owner-meta">
                            <img src="${ownerAvatar}" alt="${esc(target.hoten || '')}" class="dt-owner-avatar">
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h4 class="text-sm sm:text-lg font-black text-amber-300 truncate">
                                        🎄 Cây Thông của ${esc(target.hoten || 'Thành viên')}
                                    </h4>
                                    ${isMyTree ? '<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950">CÂY CỦA BẠN</span>' : ''}
                                </div>
                                <p class="text-[11px] sm:text-xs text-sky-100/85">
                                    MSSV: <strong class="text-white">${esc(targetMssv || '---')}</strong>
                                    • Đang treo <strong class="text-amber-300">${wishes.length}</strong> lời chúc Giáng Sinh
                                    • Điểm BXH: <strong class="text-emerald-300">${getMemberScore(target)} PTS</strong>
                                </p>
                            </div>
                        </div>
                        <button type="button"
                                class="dt-action-btn ${(!isMyTree && myMssv && hasSentWishToTarget(myMssv, targetMssv)) ? 'dt-btn-glass opacity-90' : 'dt-btn-crimson'} px-4 py-2.5 text-xs sm:text-sm"
                                onclick="DecorTree204.openComposeWishModal('${esc(targetMssv)}')">
                            ${(!isMyTree && myMssv && hasSentWishToTarget(myMssv, targetMssv)) ? '✅ Đã Gửi Lời Chúc (1/1)' : '✨ Treo Lời Chúc Lên Cây'}
                        </button>
                    </div>

                    <div class="dt-tree-stage">
                        ${snowHtml}
                        <div class="dt-tree-canvas">
                            ${treeSvg}
                            ${ornsHtml}
                        </div>
                    </div>
                    ${rosterHtml}
                `;
            }
        }

        refs.root.innerHTML = `
            <div class="dt-shell${state.mode === 'community' ? ' mb-4' : ''}">
                <div class="dt-topbar">
                    <div class="dt-mode-tabs" role="tablist">
                        <button type="button"
                                role="tab"
                                aria-selected="${state.mode === 'personal'}"
                                class="dt-mode-btn${state.mode === 'personal' ? ' is-active' : ''}"
                                onclick="DecorTree204._setMode('personal')">
                            🎄 Cây Thông Cá Nhân (DecorMyTree)
                        </button>
                        <button type="button"
                                role="tab"
                                aria-selected="${state.mode === 'community'}"
                                class="dt-mode-btn${state.mode === 'community' ? ' is-active' : ''}"
                                onclick="DecorTree204._setMode('community')">
                            🌟 Cây Thông Chung Phòng 204
                        </button>
                    </div>
                    <div id="dtCountdownBanner" class="dt-countdown-pill${unlocked ? ' is-unlocked' : ''}">
                        ${esc(countdownText)}
                    </div>
                </div>
                ${personalSectionHtml}
            </div>
        `;

        // Restore focus if user is typing in search box
        if (state.mode === 'personal' && state._keepSearchFocus) {
            state._keepSearchFocus = false;
            const searchEl = document.getElementById('dtMemberSearchInput');
            if (searchEl) {
                searchEl.focus();
                const len = searchEl.value.length;
                try { searchEl.setSelectionRange(len, len); } catch (e) {}
            }
        }

        if (state.mode === 'community') {
            renderUpgradedCommunityTree(members, force);
        }

        startCountdownTicker();
    }

    // -------------------------------------------------------------------------
    // Countdown Ticker
    // -------------------------------------------------------------------------
    function startCountdownTicker() {
        if (state.countdownTimer) return;
        state.countdownTimer = setInterval(() => {
            const banner = document.getElementById('dtCountdownBanner');
            const unlocked = isUnlocked();
            if (banner) {
                banner.textContent = getCountdownBannerText();
                banner.classList.toggle('is-unlocked', unlocked);
            }
            const modalCd = document.getElementById('dtModalCountdown');
            if (modalCd) {
                if (unlocked) {
                    // Unlock just occurred while sealed modal was open: re-render modal
                    const [wId, tMssv] = String(state.readModalOpenWishKey || '').split('||');
                    if (wId && tMssv) {
                        openReadWishModal(wId, tMssv);
                    }
                } else {
                    modalCd.textContent = formatRemaining(UNLOCK_TS - Date.now());
                }
            }
        }, 1000);
    }

    // -------------------------------------------------------------------------
    // Navigation & Switcher Actions
    // -------------------------------------------------------------------------
    function setMode(mode) {
        state.mode = mode === 'community' ? 'community' : 'personal';
        renderTreePanel(getMembersList(), true);
    }

    function openTreeForMssv(mssv) {
        const members = getMembersList();
        const norm = normMssv(mssv);
        if (norm) {
            state.activeTargetMssv = norm;
            state._userPickedTree = true;
        } else {
            const me = getCurrentUser();
            if (me && me.mssv) {
                state.activeTargetMssv = normMssv(me.mssv);
                state._userPickedTree = true;
            }
        }
        state.mode = 'personal';
        const panel = document.getElementById('hubPanelTree');
        if (panel && panel.classList.contains('hidden') && typeof global.switchHubTab === 'function') {
            global.switchHubTab('tree');
        } else {
            renderTreePanel(members, true);
        }
    }

    function onSearchInput(val) {
        state.memberSearch = String(val || '');
        state._keepSearchFocus = true;
        renderTreePanel(getMembersList(), false);
    }

    function jumpToMyTree() {
        const me = getCurrentUser();
        if (!me || !me.mssv) {
            toast('Hãy đăng nhập bằng MSSV ở Trang Chính để mở Cây Thông của riêng bạn!', '🎄');
            return;
        }
        state.memberSearch = '';
        openTreeForMssv(me.mssv);
        toast(`🎄 Đang xem Cây Thông Cá Nhân của bạn (${me.hoten || me.mssv})!`, '✨');
    }

    function visitRandomTree() {
        const members = getMembersList();
        if (!members.length) return;
        const candidates = members.filter(m => normMssv(m.mssv || m.hoten) !== state.activeTargetMssv);
        const pool = candidates.length ? candidates : members;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const mKey = normMssv(pick.mssv || pick.hoten);
        openTreeForMssv(mKey);
        toast(`🦌 Đã ghé thăm cây thông của ${pick.hoten || mKey}!`, '🎄');
    }

    function shareActiveTree() {
        const members = getMembersList();
        const target = resolveActiveTargetMember(members);
        if (!target) return;
        const tMssv = normMssv(target.mssv || target.hoten);
        let shareUrl = '';
        try {
            const u = new URL(global.location.href);
            u.searchParams.set('tree', tMssv);
            shareUrl = u.toString();
        } catch (e) {
            shareUrl = global.location.href;
        }
        const text = `🎄 Ghé thăm Cây Thông Giáng Sinh của ${target.hoten || tMssv} (${tMssv}) và treo lời chúc bí mật nhé! ${shareUrl}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                toast(`🔗 Đã sao chép link Cây Thông của ${target.hoten || tMssv}!`, '🎄');
            }).catch(() => {
                toast(text, '🔗');
            });
        } else {
            toast(`🔗 Link cây: ?tree=${tMssv}`, '🎄');
        }
    }

    // -------------------------------------------------------------------------
    // Modals: Compose Wish & Read / Sealed Wish
    // -------------------------------------------------------------------------
    function ensureModalsCreated() {
        if (!document.getElementById('decorTreeComposeModal')) {
            const composeEl = document.createElement('div');
            composeEl.id = 'decorTreeComposeModal';
            composeEl.className = 'dt-modal-backdrop hidden';
            composeEl.addEventListener('click', (e) => {
                if (e.target === composeEl) closeComposeModal();
            });
            document.body.appendChild(composeEl);
        }

        if (!document.getElementById('decorTreeReadModal')) {
            const readEl = document.createElement('div');
            readEl.id = 'decorTreeReadModal';
            readEl.className = 'dt-modal-backdrop hidden';
            readEl.addEventListener('click', (e) => {
                if (e.target === readEl) closeReadModal();
            });
            document.body.appendChild(readEl);
        }

        if (!state._escBound) {
            state._escBound = true;
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    closeComposeModal();
                    closeReadModal();
                }
            });
        }
    }

    function closeComposeModal() {
        const el = document.getElementById('decorTreeComposeModal');
        if (el) el.classList.add('hidden');
    }

    function closeReadModal() {
        state.readModalOpenWishKey = '';
        const el = document.getElementById('decorTreeReadModal');
        if (el) {
            el.classList.add('hidden');
            el.innerHTML = '';
        }
    }

    function openComposeWishModal(targetMssv) {
        injectStyles();
        ensureModalsCreated();

        const members = getMembersList();
        const normTarget = normMssv(targetMssv || state.activeTargetMssv);
        const target = members.find(m => normMssv(m.mssv || m.hoten) === normTarget) || resolveActiveTargetMember(members);

        if (!target) {
            toast('Chưa chọn được thành viên để treo lời chúc!', '⚠️');
            return;
        }

        state.composeTargetMssv = normMssv(target.mssv || target.hoten);
        const me = getCurrentUser();
        if (me && me._isAdminSpectator) {
            toast('🛡️ Chế độ theo dõi Admin chỉ xem cây & trạng thái — không gửi lời chúc từ tài khoản ảo.', '🛡️');
            return;
        }
        const senderMssv = me && me.mssv ? normMssv(me.mssv) : '';
        const defaultSender = me && me.hoten ? String(me.hoten).trim() : '';
        const rewardInfo = getEligibleRewardedWishIdsBySender(senderMssv);
        const isSelfTree = Boolean(senderMssv && senderMssv === state.composeTargetMssv);
        const alreadyRewarded = Boolean(senderMssv && rewardInfo.rewardedTargets.has(state.composeTargetMssv));
        const alreadySentThisTarget = Boolean(!isSelfTree && senderMssv && hasSentWishToTarget(senderMssv, state.composeTargetMssv));
        if (alreadySentThisTarget) {
            toast(`💌 Bạn đã gửi lời chúc lên cây của ${target.hoten || state.composeTargetMssv} rồi! Mỗi người chỉ được gửi 1 lần cho mỗi bạn (+${TREE_WISH_REWARD_PTS} PTS/người).`, '🔒');
            closeComposeModal();
            return;
        }
        let rewardNoticeHtml = '';
        if (!senderMssv) {
            rewardNoticeHtml = '⚠️ Bạn cần đăng nhập bằng MSSV để gửi thư &amp; nhận ngay <strong>+200 PTS</strong> cho bản thân.';
        } else if (isSelfTree) {
            rewardNoticeHtml = '💡 Tự treo lên cây của mình không được cộng <strong>+200 PTS</strong> (chỉ gửi cho người khác mới cộng cho bạn).';
        } else if (alreadyRewarded) {
            rewardNoticeHtml = `✅ Bạn đã nhận <strong>+${TREE_WISH_REWARD_PTS} PTS</strong> cho bạn này rồi.`;
        } else {
            rewardNoticeHtml = `🎁 Gửi lời chúc cho bạn này sẽ cộng ngay <strong>+${TREE_WISH_REWARD_PTS} PTS</strong> cho BẠN (người viết) — tối đa 1 lần/người!`;
        }

        const modal = document.getElementById('decorTreeComposeModal');
        const pickerHtml = ORNAMENTS.map((orn) => {
            const picked = orn.id === state.selectedOrnamentId;
            return `
                <button type="button"
                        class="dt-orn-choice${picked ? ' is-picked' : ''}"
                        data-orn-id="${esc(orn.id)}"
                        onclick="DecorTree204._selectOrnament('${esc(orn.id)}')">
                    <span class="dt-orn-choice-svg">${orn.renderSvg(nextUid())}</span>
                    <span class="dt-orn-choice-label">${esc(orn.name)}</span>
                </button>`;
        }).join('');

        modal.innerHTML = `
            <div class="dt-modal-card" role="dialog" aria-modal="true" aria-labelledby="dtComposeTitle">
                <div class="flex items-start justify-between gap-3 mb-3">
                    <div>
                        <h3 id="dtComposeTitle" class="text-base sm:text-xl font-black text-amber-300 flex items-center gap-2">
                            <span>✨</span> Treo Đồ Trang Trí &amp; Lời Chúc
                        </h3>
                        <p class="text-xs text-sky-100/85 mt-0.5">
                            Treo lên cây của <strong class="text-white">${esc(target.hoten || state.composeTargetMssv)}</strong> (${esc(state.composeTargetMssv)})
                        </p>
                    </div>
                    <button type="button"
                            class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-black flex items-center justify-center shrink-0"
                            onclick="DecorTree204._closeComposeModal()"
                            aria-label="Đóng">✕</button>
                </div>

                <form onsubmit="DecorTree204._submitWishForm(event)" class="space-y-3.5">
                    <div>
                        <span class="dt-field-label">1. Chọn đồ trang trí Giáng Sinh (${ORNAMENTS.length} mẫu)</span>
                        <div class="dt-orn-picker-grid" id="dtOrnPickerGrid">
                            ${pickerHtml}
                        </div>
                    </div>

                    <div>
                        <label for="dtSenderNameInput" class="dt-field-label">2. Tên người gửi (hiển thị dưới đồ trang trí)</label>
                        <input type="text"
                               id="dtSenderNameInput"
                               class="dt-input"
                               maxlength="60"
                               required
                               value="${esc(defaultSender)}"
                               placeholder="Nhập tên hoặc biệt danh Noel của bạn...">
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-1">
                            <label for="dtWishMessageInput" class="dt-field-label mb-0">3. Lời chúc Giáng Sinh bí mật</label>
                            <span id="dtWishCharCount" class="text-[11px] text-slate-300 font-bold">0 / ${MAX_WISH_CHARS}</span>
                        </div>
                        <textarea id="dtWishMessageInput"
                                  class="dt-textarea"
                                  rows="4"
                                  maxlength="${MAX_WISH_CHARS}"
                                  required
                                  oninput="DecorTree204._updateCharCount(this.value)"
                                  placeholder="Viết những lời chúc ấm áp nhất gửi bạn ấy... (Nội dung sẽ được niêm phong cho tới 00:00 ngày 25/12/2026)"></textarea>
                    </div>

                    <div class="rounded-xl bg-amber-400/10 border border-amber-300/35 px-3 py-2 text-[11px] text-amber-100 space-y-1">
                        <div>🔒 <strong>Chế độ Niêm Phong DecorMyTree:</strong> Tên người gửi và đồ trang trí sẽ hiện ngay trên cây, còn nội dung thư được giữ kín tuyệt đối tới <strong>00:00 ngày 25/12/2026 (GMT+7)</strong>.</div>
                        <div class="text-emerald-200 font-bold">${rewardNoticeHtml}</div>
                    </div>

                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button"
                                class="dt-action-btn dt-btn-glass px-4 py-2.5"
                                onclick="DecorTree204._closeComposeModal()">Hủy</button>
                        <button type="submit"
                                id="dtComposeSubmitBtn"
                                class="dt-action-btn dt-btn-gold px-5 py-2.5 text-sm">
                            🎄 Treo Lên Cây Thông
                        </button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');
        setTimeout(() => {
            const msgEl = document.getElementById('dtWishMessageInput');
            const nameEl = document.getElementById('dtSenderNameInput');
            if (nameEl && !nameEl.value.trim()) nameEl.focus();
            else if (msgEl) msgEl.focus();
        }, 40);
    }

    function selectOrnament(ornId) {
        if (!ORNAMENT_MAP.has(ornId)) return;
        state.selectedOrnamentId = ornId;
        const buttons = document.querySelectorAll('#dtOrnPickerGrid .dt-orn-choice');
        buttons.forEach((btn) => {
            btn.classList.toggle('is-picked', btn.dataset.ornId === ornId);
        });
    }

    function updateCharCount(val) {
        const el = document.getElementById('dtWishCharCount');
        if (el) el.textContent = `${String(val || '').length} / ${MAX_WISH_CHARS}`;
    }

    async function submitWishForm(event) {
        event.preventDefault();
        if (state.isSubmitting) return;

        const nameInput = document.getElementById('dtSenderNameInput');
        const msgInput = document.getElementById('dtWishMessageInput');
        const submitBtn = document.getElementById('dtComposeSubmitBtn');

        const senderName = (nameInput ? nameInput.value : '').trim();
        const message = (msgInput ? msgInput.value : '').trim();
        const ornamentId = state.selectedOrnamentId || ORNAMENTS[0].id;
        const targetMssv = normMssv(state.composeTargetMssv);

        if (!senderName) {
            toast('Vui lòng nhập tên người gửi!', '⚠️');
            if (nameInput) nameInput.focus();
            return;
        }
        if (!message) {
            toast('Vui lòng viết lời chúc Giáng Sinh!', '⚠️');
            if (msgInput) msgInput.focus();
            return;
        }

        const members = getMembersList();
        const target = members.find(m => normMssv(m.mssv || m.hoten) === targetMssv);
        const targetName = target ? String(target.hoten || targetMssv) : targetMssv;
        const me = getCurrentUser();
        if (me && me._isAdminSpectator) {
            toast('🛡️ Chế độ theo dõi Admin không gửi lời chúc từ tài khoản ảo.', '🛡️');
            return;
        }
        const senderMssv = me && me.mssv ? normMssv(me.mssv) : '';
        if (!senderMssv) {
            toast('Vui lòng đăng nhập tài khoản trước khi gửi lời chúc lên cây thông!', '⚠️');
            return;
        }
        const isSelfTree = Boolean(senderMssv && targetMssv && senderMssv === targetMssv);
        if (!isSelfTree && hasSentWishToTarget(senderMssv, targetMssv)) {
            toast(`🔒 Mỗi người chỉ được gửi tối đa 1 lời chúc cho mỗi bạn (${targetName}) và nhận +${TREE_WISH_REWARD_PTS} PTS 1 lần!`, '⚠️');
            closeComposeModal();
            return;
        }
        const rewardBefore = getEligibleRewardedWishIdsBySender(senderMssv);
        const willAward200 = Boolean(senderMssv && targetMssv && senderMssv !== targetMssv && !rewardBefore.rewardedTargets.has(targetMssv));

        const wishId = 'TW_' + Date.now() + '_' + Math.floor(Math.random() * 900 + 100);
        const createdAt = nowStr();

        const wishObj = {
            wishId,
            targetMssv,
            targetName,
            senderName,
            senderMssv,
            ornamentId,
            message,
            createdAt,
            blacklist: 'UNLOCK_2026_12_25',
            _optimistic: true,
            _expiresAt: Date.now() + OPTIMISTIC_TTL_MS
        };

        const payload = {
            hoten: 'TREE_WISH | ' + targetMssv + ' | ' + wishId,
            thoigian: createdAt + ' | ' + senderMssv,
            phongban: ornamentId,
            wishlist: JSON.stringify({
                wishId,
                targetMssv,
                targetName,
                senderName,
                senderMssv,
                ornamentId,
                message,
                createdAt
            }),
            blacklist: 'UNLOCK_2026_12_25'
        };

        state.isSubmitting = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = '⏳ Đang treo lên cây...';
        }

        // Optimistic immediate UI update
        state.optimisticWishes.push(wishObj);
        mergeTreeWishesFromRows(state.allWishes);
        state.activeTargetMssv = targetMssv;
        state.mode = 'personal';
        closeComposeModal();
        renderTreePanel(members, true);
        if (typeof global.onTreeWishUpdated === 'function') {
            try { global.onTreeWishUpdated({ targetMssv, senderMssv, wishObj, willAward200 }); } catch (e) {}
        }
        burstParticles(global.innerWidth / 2, global.innerHeight / 3, 32);
        toast(
            willAward200
                ? `🎄 Đã treo ${getOrnament(ornamentId).name} lên cây của ${targetName} & bạn nhận ngay +${TREE_WISH_REWARD_PTS} PTS!`
                : `🎄 Đã treo ${getOrnament(ornamentId).name} và niêm phong thư chúc lên cây của ${targetName}!`,
            '✨'
        );

        try {
            if (typeof dbInsertRow === 'function') {
                await dbInsertRow(payload);
            } else {
                throw new Error('dbInsertRow is not available');
            }
            wishObj._optimistic = false;

            // Update local cached rows if supported by index.html
            try {
                if (typeof getLocalCachedRows === 'function' && typeof saveLocalCachedRows === 'function') {
                    const cached = getLocalCachedRows();
                    if (Array.isArray(cached)) {
                        cached.push(payload);
                        saveLocalCachedRows(cached);
                    }
                }
            } catch (e) {}

            // Credit daily quest if user is logged in
            try {
                if (me && typeof markPlayQuestCompleted === 'function') {
                    markPlayQuestCompleted('gift_or_wish', true);
                }
            } catch (e) {}

            if (typeof global.onTreeWishUpdated === 'function') {
                try { global.onTreeWishUpdated({ targetMssv, senderMssv, wishObj, willAward200, persist: true }); } catch (e) {}
            }

            renderTreePanel(getMembersList(), true);
        } catch (err) {
            // Rollback optimistic item on error
            state.optimisticWishes = state.optimisticWishes.filter(w => w.wishId !== wishId);
            mergeTreeWishesFromRows(state.allWishes.filter(w => w.wishId !== wishId));
            renderTreePanel(getMembersList(), true);
            if (typeof global.onTreeWishUpdated === 'function') {
                try { global.onTreeWishUpdated({ targetMssv, rollback: true }); } catch (e) {}
            }
            const msg = (typeof describeDbError === 'function')
                ? describeDbError(err)
                : 'Không thể lưu lời chúc lên máy chủ. Vui lòng thử lại!';
            toast(msg, '⚠️');
        } finally {
            state.isSubmitting = false;
        }
    }

    function openReadWishModal(wishId, targetMssv) {
        injectStyles();
        ensureModalsCreated();

        const tMssv = normMssv(targetMssv || state.activeTargetMssv);
        const wishes = getWishesForMssv(tMssv);
        const wish = wishes.find(w => w.wishId === wishId) || state.allWishes.find(w => w.wishId === wishId);
        if (!wish) {
            toast('Không tìm thấy lời chúc này trên cây!', '⚠️');
            return;
        }

        const members = getMembersList();
        const target = members.find(m => normMssv(m.mssv || m.hoten) === tMssv);
        const targetDisplay = (target && target.hoten) || wish.targetName || tMssv;
        const orn = getOrnament(wish.ornamentId);
        const modal = document.getElementById('decorTreeReadModal');
        const unlocked = isUnlocked();
        const canReadOwner = canViewerReadTreeWish(tMssv);

        state.readModalOpenWishKey = `${wish.wishId}||${tMssv}`;

        if (!unlocked) {
            // STRICT SECURITY: Do NOT render wish.message anywhere in the DOM before 2026-12-25T00:00:00+07:00
            const remainText = formatRemaining(UNLOCK_TS - Date.now());
            modal.innerHTML = `
                <div class="dt-modal-card" role="dialog" aria-modal="true" aria-labelledby="dtReadTitle">
                    <div class="flex items-start justify-between gap-3 mb-3">
                        <h3 id="dtReadTitle" class="text-base sm:text-lg font-black text-amber-300 flex items-center gap-2">
                            <span>🔒</span> Thư Chúc Đang Được Niêm Phong
                        </h3>
                        <button type="button"
                                class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-black flex items-center justify-center shrink-0"
                                onclick="DecorTree204._closeReadModal()"
                                aria-label="Đóng">✕</button>
                    </div>

                    <div class="dt-sealed-card space-y-3">
                        <div class="w-20 h-24 mx-auto drop-shadow-lg">
                            ${orn.renderSvg(nextUid())}
                        </div>
                        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-extrabold">
                            ${esc(orn.name)}
                        </div>
                        <div class="text-sm font-bold text-white">
                            Người gửi: <span class="text-amber-300">${esc(wish.senderName)}</span>
                            ${wish.senderMssv ? `<span class="text-xs text-sky-200/80">(${esc(wish.senderMssv)})</span>` : ''}
                        </div>
                        <div class="text-xs text-rose-100/90">
                            Gửi tới cây thông của: <strong class="text-white">${esc(targetDisplay)}</strong>
                            ${wish.createdAt ? `<br><span class="text-rose-200/75">Đã treo lúc ${esc(wish.createdAt)}</span>` : ''}
                        </div>

                        <div class="rounded-2xl bg-slate-950/65 border border-amber-300/45 p-3.5 space-y-1.5">
                            <div class="text-2xl">✉️🔴</div>
                            <div class="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                                Mở khóa lúc 00:00 ngày 25/12/2026 (GMT+7)
                            </div>
                            <div id="dtModalCountdown" class="text-lg sm:text-2xl font-black text-amber-300 tracking-wide">
                                ${esc(remainText)}
                            </div>
                            <p class="text-[11px] text-slate-300 leading-relaxed">
                                Nội dung lá thư được bảo mật hoàn toàn và sẽ tự động mở khóa đúng khoảnh khắc Giáng Sinh!
                            </p>
                        </div>

                        <button type="button"
                                class="dt-action-btn dt-btn-gold px-5 py-2 mx-auto"
                                onclick="DecorTree204._closeReadModal()">
                            Đóng Lại Chờ Giáng Sinh ✨
                        </button>
                    </div>
                </div>
            `;
        } else if (!canReadOwner) {
            // STRICT PRIVACY: Even after unlock time, ONLY the tree recipient can read the letter content!
            modal.innerHTML = `
                <div class="dt-modal-card" role="dialog" aria-modal="true" aria-labelledby="dtReadTitle">
                    <div class="flex items-start justify-between gap-3 mb-3">
                        <h3 id="dtReadTitle" class="text-base sm:text-lg font-black text-amber-300 flex items-center gap-2">
                            <span>🔒</span> Thư Riêng Tư — Chỉ Chính Chủ Được Đọc
                        </h3>
                        <button type="button"
                                class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-black flex items-center justify-center shrink-0"
                                onclick="DecorTree204._closeReadModal()"
                                aria-label="Đóng">✕</button>
                    </div>

                    <div class="dt-sealed-card space-y-3">
                        <div class="w-20 h-24 mx-auto drop-shadow-lg">
                            ${orn.renderSvg(nextUid())}
                        </div>
                        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-extrabold">
                            ${esc(orn.name)}
                        </div>
                        <div class="text-sm font-bold text-white">
                            Người gửi: <span class="text-amber-300">${esc(wish.senderName)}</span>
                            ${wish.senderMssv ? `<span class="text-xs text-sky-200/80">(${esc(wish.senderMssv)})</span>` : ''}
                        </div>
                        <div class="text-xs text-rose-100/90">
                            Gửi tới cây thông của: <strong class="text-white">${esc(targetDisplay)}</strong> (${esc(tMssv)})
                        </div>

                        <div class="rounded-2xl bg-slate-950/75 border border-rose-400/55 p-3.5 space-y-1.5">
                            <div class="text-2xl">🔐💌</div>
                            <div class="text-xs font-extrabold text-rose-300 uppercase tracking-wider">
                                Nội Dung Thư Được Bảo Mật Riêng Tư
                            </div>
                            <p class="text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                                Lời chúc trên cây thông của <strong>${esc(targetDisplay)}</strong> chỉ mở đọc được khi chính <strong>${esc(targetDisplay)} (${esc(tMssv)})</strong> đăng nhập tài khoản của mình. Người khác không thể đọc nội dung bên trong!
                            </p>
                        </div>

                        <div class="flex flex-wrap items-center justify-center gap-2">
                            <button type="button"
                                    class="dt-action-btn dt-btn-gold px-4 py-2"
                                    onclick="DecorTree204._jumpToMyTree(); DecorTree204._closeReadModal();">
                                🏠 Về Cây Thông Của Tôi
                            </button>
                            <button type="button"
                                    class="dt-action-btn dt-btn-glass px-4 py-2"
                                    onclick="DecorTree204._closeReadModal()">
                                Đóng Lại
                            </button>
                        </div>
                    </div>
                </div>
            `;
        } else {
            // OWNER ONLY & UNLOCKED: Render full decorated Christmas letter card
            const formattedMessage = esc(wish.message || '').replace(/\n/g, '<br>');
            modal.innerHTML = `
                <div class="dt-modal-card" role="dialog" aria-modal="true" aria-labelledby="dtReadTitle">
                    <div class="flex items-start justify-between gap-3 mb-3">
                        <h3 id="dtReadTitle" class="text-base sm:text-lg font-black text-emerald-300 flex items-center gap-2">
                            <span>💌</span> Thư Chúc Giáng Sinh Đã Mở Khóa
                        </h3>
                        <button type="button"
                                class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-black flex items-center justify-center shrink-0"
                                onclick="DecorTree204._closeReadModal()"
                                aria-label="Đóng">✕</button>
                    </div>

                    <div class="dt-unlocked-letter space-y-3">
                        <div class="flex items-center gap-3 border-b border-amber-900/15 pb-3">
                            <div class="w-14 h-16 shrink-0">${orn.renderSvg(nextUid())}</div>
                            <div class="min-w-0">
                                <div class="text-[11px] font-black uppercase tracking-wider text-red-700">
                                    🎄 Merry Christmas 2026 • ${esc(orn.name)}
                                </div>
                                <div class="text-base font-black text-red-950 truncate">
                                    Gửi tới: ${esc(targetDisplay)}
                                </div>
                                ${wish.createdAt ? `<div class="text-[11px] text-amber-900/75">Treo lúc ${esc(wish.createdAt)}</div>` : ''}
                            </div>
                        </div>

                        <div class="bg-white/75 rounded-xl border border-amber-300/70 p-3.5 text-sm leading-relaxed text-slate-800 font-medium break-words">
                            ${formattedMessage}
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div class="text-xs font-extrabold text-red-900">
                                Thân thương,<br>
                                <span class="text-sm text-red-700">${esc(wish.senderName)}</span>
                                ${wish.senderMssv ? `<span class="text-[11px] text-amber-900/75">(${esc(wish.senderMssv)})</span>` : ''}
                            </div>
                            <button type="button"
                                    class="dt-action-btn dt-btn-crimson px-4 py-2"
                                    onclick="DecorTree204._closeReadModal()">
                                💖 Đóng Thư
                            </button>
                        </div>
                    </div>
                </div>
            `;
            burstParticles(global.innerWidth / 2, global.innerHeight / 3, 28);
        }

        modal.classList.remove('hidden');
    }

    // -------------------------------------------------------------------------
    // Export Public API
    // -------------------------------------------------------------------------
    global.DecorTree204 = {
        parseTreeWishRow,
        mergeTreeWishesFromRows,
        getWishesForMssv,
        getEligibleRewardedWishIdsBySender,
        getEligibleRewardedWishIds,
        renderTreePanel,
        openTreeForMssv,
        openComposeWishModal,
        openReadWishModal,
        UNLOCK_TS,
        TREE_WISH_REWARD_PTS,
        // Internal UI callbacks used by generated inline handlers
        _setMode: setMode,
        _onSearchInput: onSearchInput,
        _jumpToMyTree: jumpToMyTree,
        _visitRandomTree: visitRandomTree,
        _shareActiveTree: shareActiveTree,
        _selectOrnament: selectOrnament,
        _updateCharCount: updateCharCount,
        _submitWishForm: submitWishForm,
        _closeComposeModal: closeComposeModal,
        _closeReadModal: closeReadModal
    };
})(window);
