/**
 * avatar_gifts.js
 * Standalone module for Secret Santa 204 (2026)
 * Exposes window.AvatarGifts204:
 *   1. Avatar Item Overlays & Equip System (6 Noel Shop Items)
 *   2. BTC Real Gifts Showcase (Top 3 Water Bottles until 24/12 + 8 Lucky Wheel Prizes)
 */
(function (global) {
    'use strict';

    const STYLE_ID = 'ss26-avatar-gifts-styles';
    const MODAL_ID = 'ss26BtcGiftsModal';
    const HEADER_AVATAR_ID = 'hubHeaderAvatar';
    const HEADER_WRAP_ID = 'hubHeaderAvatarWrap';
    const LOCAL_EQUIP_PREFIX = 'ss26_equipped_';

    const SHOP_ITEM_META = {
        mu_noel: { id: 'mu_noel', name: 'Mũ Santa Thần Kỳ', icon: '🎅', layerOrder: 3 },
        sung_tuan_loc: { id: 'sung_tuan_loc', name: 'Sừng Tuần Lộc Tốc Độ', icon: '🦌', layerOrder: 2 },
        chuong_bac: { id: 'chuong_bac', name: 'Chuông Bạc Vang Vọng', icon: '🔔', layerOrder: 4 },
        tat_giang_sinh: { id: 'tat_giang_sinh', name: 'Tất Giáng Sinh May Mắn', icon: '🧦', layerOrder: 5 },
        cay_thong: { id: 'cay_thong', name: 'Cây Thông Noel 204', icon: '🎄', layerOrder: 1 },
        icon_204: { id: 'icon_204', name: 'Icon 204 Độc Quyền', icon: '🏷️', layerOrder: 6 }
    };

    const SHOP_ITEM_IDS = Object.keys(SHOP_ITEM_META);

    const BTC_REAL_GIFTS_LIST = [
        {
            id: 'binh_nuoc_top3',
            name: 'Bình nước (Top 3 Đua Top)',
            emoji: '🥤',
            category: 'Giải Đua Top • Giới Hạn 3 Bình',
            highlight: 'Top 3 BXH đến 24/12',
            giftType: 'TOP3',
            maxStock: 3,
            wheelWeight: 0,
            accentColor: '#0d9488',
            bgGradient: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
            borderColor: '#5eead4',
            badgeBg: '#ccfbf1',
            badgeText: '#115e59',
            shortDesc: '3 bình nước dành cho 3 người duy nhất dẫn đầu Đua Top tính đến hết 24/12',
            detailDesc: 'Phần thưởng đặc biệt dành riêng cho Top 3 thành viên có Tổng Điểm Đua Top cao nhất tính đến hết ngày 24/12/2026 (tổng cộng chỉ có 3 bình duy nhất!).',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#ccfbf1" stroke="#14b8a6" stroke-width="2.5"/>
                <rect x="25" y="12" width="14" height="6" rx="2" fill="#0f766e" stroke="#134e4a" stroke-width="1.6"/>
                <rect x="22" y="18" width="20" height="32" rx="6" fill="#2dd4bf" stroke="#0f766e" stroke-width="2"/>
                <path d="M22 29H42" stroke="#ffffff" stroke-width="2.5" opacity="0.7"/>
                <text x="32" y="40" text-anchor="middle" font-size="6.5" font-weight="900" fill="#134e4a" font-family="sans-serif">TOP 3</text>
            </svg>`
        },
        {
            id: 'ao_dau_fpoly',
            name: 'Áo đấu Fpoly',
            emoji: '👕',
            category: 'Quà Random • Cực Hiếm',
            highlight: 'Chỉ có 1 cái duy nhất',
            giftType: 'WHEEL',
            maxStock: 1,
            wheelWeight: 0.5,
            wheelColor: '#ea580c',
            accentColor: '#ea580c',
            bgGradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
            borderColor: '#fdba74',
            badgeBg: '#ffedd5',
            badgeText: '#9a3412',
            shortDesc: 'Áo đấu thể thao FPoly bản sưu tầm (chỉ có 1 cái duy nhất)',
            detailDesc: 'Thiết kế form thể thao năng động, thoáng mát, mang dấu ấn sinh viên FPoly. Số lượng toàn sự kiện chỉ có đúng 1 chiếc duy nhất trên Vòng Quay May Mắn!',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#ffedd5" stroke="#fb923c" stroke-width="2.5"/>
                <path d="M21 17L12 24L17 31L22 28V48H42V28L47 31L52 24L43 17L37 20C34.5 21.5 29.5 21.5 27 20L21 17Z" fill="#ea580c" stroke="#9a3412" stroke-width="2" stroke-linejoin="round"/>
                <path d="M27 20C29.5 22.5 34.5 22.5 37 20" stroke="#fed7aa" stroke-width="2.2" stroke-linecap="round"/>
                <rect x="26" y="29" width="12" height="7" rx="2" fill="#fff7ed"/>
                <text x="32" y="34.5" text-anchor="middle" font-size="6" font-weight="900" fill="#9a3412" font-family="sans-serif">FPOLY</text>
            </svg>`
        },
        {
            id: 'kem_danh_rang',
            name: 'Kem đánh răng',
            emoji: '🪥',
            category: 'Quà Random • Siêu Thiết Thực',
            highlight: 'Bất Ngờ • Vui Nhộn',
            giftType: 'WHEEL',
            maxStock: null,
            wheelWeight: 28.5 / 5,
            wheelColor: '#0284c7',
            accentColor: '#0284c7',
            bgGradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
            borderColor: '#7dd3fc',
            badgeBg: '#e0f2fe',
            badgeText: '#075985',
            shortDesc: 'Món quà bất ngờ siêu thiết thực & hài hước cho đêm hội',
            detailDesc: 'Món quà "mở ra là bật cười" nhưng lại hữu dụng mỗi ngày — đúng tinh thần troll nhẹ nhàng, ấm áp và thực tế của đại gia đình 204!',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>
                <rect x="14" y="34" width="36" height="6" rx="3" transform="rotate(-24 14 34)" fill="#0284c7" stroke="#075985" stroke-width="1.8"/>
                <rect x="36" y="19" width="11" height="7" rx="1.5" transform="rotate(-24 36 19)" fill="#ffffff" stroke="#075985" stroke-width="1.6"/>
                <path d="M37 18C39 14 44 13 47 15C45 17 44 19 40 20Z" fill="#34d399" stroke="#065f46" stroke-width="1.4" stroke-linejoin="round"/>
                <circle cx="20" cy="20" r="2.2" fill="#38bdf8"/>
                <circle cx="48" cy="42" r="2.5" fill="#7dd3fc"/>
            </svg>`
        },
        {
            id: 'mat_na',
            name: 'Mặt nạ',
            emoji: '🎭',
            category: 'Quà Random • Chăm Sóc',
            highlight: 'Thư Giãn • Xinh Xắn',
            giftType: 'WHEEL',
            maxStock: null,
            wheelWeight: 28.5 / 5,
            wheelColor: '#db2777',
            accentColor: '#db2777',
            bgGradient: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
            borderColor: '#f9a8d4',
            badgeBg: '#fce7f3',
            badgeText: '#9d174d',
            shortDesc: 'Mặt nạ chăm sóc / thư giãn & check-in vui nhộn mùa Noel',
            detailDesc: 'Giúp bạn cấp ẩm, thư giãn sau những ngày chạy deadline cuối năm, hoặc dùng để tạo dáng check-in hài hước cùng bạn bè trong đêm hội.',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#fce7f3" stroke="#f472b6" stroke-width="2.5"/>
                <path d="M18 22C18 16 46 16 46 22C47 34 42 48 32 49C22 48 17 34 18 22Z" fill="#ffffff" stroke="#db2777" stroke-width="2.2"/>
                <ellipse cx="26" cy="29" rx="3.4" ry="2.2" fill="#fbcfe8" stroke="#be185d" stroke-width="1.4"/>
                <ellipse cx="38" cy="29" rx="3.4" ry="2.2" fill="#fbcfe8" stroke="#be185d" stroke-width="1.4"/>
                <path d="M27 38C29.5 40.5 34.5 40.5 37 38" stroke="#db2777" stroke-width="2" stroke-linecap="round"/>
                <circle cx="47" cy="18" r="2.5" fill="#f472b6"/>
            </svg>`
        },
        {
            id: 'keo_mut',
            name: 'Kẹo mút',
            emoji: '🍭',
            category: 'Quà Random • Ngọt Ngào',
            highlight: 'Hương Vị Giáng Sinh',
            giftType: 'WHEEL',
            maxStock: null,
            wheelWeight: 70,
            wheelColor: '#dc2626',
            accentColor: '#dc2626',
            bgGradient: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            borderColor: '#fca5a5',
            badgeBg: '#fee2e2',
            badgeText: '#991b1b',
            shortDesc: 'Kẹo mút ngọt ngào mang hương vị Giáng Sinh ấm áp',
            detailDesc: 'Vị ngọt dịu đầy sắc màu lễ hội giúp buổi gặp mặt Secret Santa thêm rộn ràng, vui tươi và tràn đầy năng lượng tích cực!',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#fee2e2" stroke="#f87171" stroke-width="2.5"/>
                <line x1="32" y1="35" x2="32" y2="52" stroke="#cbd5e1" stroke-width="3.6" stroke-linecap="round"/>
                <circle cx="32" cy="25" r="12" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
                <path d="M32 25C32 22 35 20 37 22C39 24 37 29 33 30C28 31 24 27 25 22C26 17 32 15 37 17" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
                <circle cx="27" cy="20" r="1.5" fill="#fef08a"/>
            </svg>`
        },
        {
            id: 'mu_lien_quan_10_fest',
            name: 'Mũ Liên quân 10 Fest',
            emoji: '🧢',
            category: 'Quà Random • Hiếm (1 Cái)',
            highlight: 'Chỉ có 1 cái duy nhất',
            giftType: 'WHEEL',
            maxStock: 1,
            wheelWeight: 1.0,
            wheelColor: '#4f46e5',
            accentColor: '#4f46e5',
            bgGradient: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
            borderColor: '#a5b4fc',
            badgeBg: '#e0e7ff',
            badgeText: '#3730a3',
            shortDesc: 'Chiếc mũ kỷ niệm Liên Quân 10 Fest cực ngầu (chỉ có 1 cái duy nhất)',
            detailDesc: 'Mũ lưỡi trai kỷ niệm Liên Quân 10 Fest bản giới hạn duy nhất 1 chiếc dành cho kiện tướng 204 may mắn nhất trên Vòng Quay!',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#e0e7ff" stroke="#818cf8" stroke-width="2.5"/>
                <path d="M16 35C16 24 23 18 32 18C41 18 48 24 48 35H16Z" fill="#4338ca" stroke="#1e1b4b" stroke-width="2"/>
                <path d="M14 35H52C52 39 46 42 36 42H20C16 42 14 39 14 35Z" fill="#f59e0b" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/>
                <circle cx="32" cy="17" r="2.5" fill="#fbbf24" stroke="#78350f" stroke-width="1.4"/>
                <polygon points="32,22 34,26 38,26.5 35,29 35.8,33 32,31 28.2,33 29,29 26,26.5 30,26" fill="#fde047"/>
            </svg>`
        },
        {
            id: 'but_khong_lo',
            name: 'Bút khổng lồ',
            emoji: '🖊️',
            category: 'Quà Random • Độc Lạ (1 Cái)',
            highlight: 'Chỉ có 1 cái duy nhất',
            giftType: 'WHEEL',
            maxStock: 1,
            wheelWeight: 28.5 / 5,
            wheelColor: '#d97706',
            accentColor: '#d97706',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            borderColor: '#fcd34d',
            badgeBg: '#fef3c7',
            badgeText: '#92400e',
            shortDesc: 'Chiếc bút khổng lồ siêu hài hước — độc nhất 1 chiếc làm quà random!',
            detailDesc: 'Cầm lên viết là cả phòng ngoái nhìn! Một chiếc bút size khổng lồ vừa viết được vừa làm đạo cụ chụp ảnh cực mặn cho thành viên may mắn nhất.',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/>
                <rect x="26" y="14" width="12" height="30" rx="3" transform="rotate(24 32 32)" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
                <polygon points="21,46 29,49 21,54" fill="#fde68a" stroke="#78350f" stroke-width="1.6"/>
            </svg>`
        },
        {
            id: 'tui_thom',
            name: 'Túi thơm',
            emoji: '🌸',
            category: 'Quà Random • Thư Giãn (1 Cái)',
            highlight: 'Chỉ có 1 cái duy nhất',
            giftType: 'WHEEL',
            maxStock: 1,
            wheelWeight: 28.5 / 5,
            wheelColor: '#9333ea',
            accentColor: '#9333ea',
            bgGradient: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
            borderColor: '#d8b4fe',
            badgeBg: '#f3e8ff',
            badgeText: '#6b21a8',
            shortDesc: '1 túi thơm dịu nhẹ treo tủ đồ, bàn làm việc hoặc phòng ngủ',
            detailDesc: 'Hương thơm dễ chịu, nhỏ gọn và tinh tế giúp góc làm việc hay tủ quần áo của bạn lúc nào cũng thoang thoảng mùi lễ hội.',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#f3e8ff" stroke="#c084fc" stroke-width="2.5"/>
                <path d="M24 22L21 15H43L40 22H24Z" fill="#a855f7" stroke="#581c87" stroke-width="1.8"/>
                <rect x="20" y="23" width="24" height="25" rx="6" fill="#c084fc" stroke="#581c87" stroke-width="2"/>
                <path d="M22 23H42" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/>
                <circle cx="32" cy="35" r="4.5" fill="#fdf4ff"/>
            </svg>`
        },
        {
            id: 'do_choi_cho_cho',
            name: 'Đồ chơi cho chó',
            emoji: '🦴',
            category: 'Quà Random • Cực Lầy (1 Cái)',
            highlight: 'Chỉ có 1 cái duy nhất',
            giftType: 'WHEEL',
            maxStock: 1,
            wheelWeight: 28.5 / 5,
            wheelColor: '#16a34a',
            accentColor: '#16a34a',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            borderColor: '#86efac',
            badgeBg: '#dcfce7',
            badgeText: '#166534',
            shortDesc: '1 món đồ chơi cho cún cưng (hoặc tặng boss Goldy Phòng 204!)',
            detailDesc: 'Món quà troll siêu dễ thương dành cho hội yêu thú cưng — ai quay trúng nhớ đem khoe ngay hôm đi chơi hoặc tặng cho bé Poodle Goldy nhé!',
            svgBadge: `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#dcfce7" stroke="#4ade80" stroke-width="2.5"/>
                <path d="M21 26C17 26 15 29 17 32C15 35 17 38 21 38C23 38 24 36.5 25 35H39C40 36.5 41 38 43 38C47 38 49 35 47 32C49 29 47 26 43 26C41 26 40 27.5 39 29H25C24 27.5 23 26 21 26Z" fill="#fde047" stroke="#166534" stroke-width="2" stroke-linejoin="round"/>
            </svg>`
        }
    ];

    const WHEEL_PRIZES_LIST = BTC_REAL_GIFTS_LIST.filter(g => g.giftType === 'WHEEL');

    let _isSavingEquip = false;
    let _pendingEquipSync = false;

    function escapeHtmlSafe(str) {
        if (typeof global.escapeHtml === 'function') return global.escapeHtml(str);
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function escapeAttrSafe(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function normalizeMssvSafe(val) {
        if (typeof global.normalizeMssv === 'function') return global.normalizeMssv(val);
        return String(val || '').trim().toUpperCase();
    }

    function showToastSafe(msg, icon) {
        if (typeof global.showToast === 'function') {
            global.showToast(msg, icon || '🎄');
        }
    }

    function uniqueValidItems(arr) {
        if (!Array.isArray(arr)) return [];
        const seen = new Set();
        const out = [];
        for (let i = 0; i < arr.length; i++) {
            const id = String(arr[i] || '').trim();
            if (SHOP_ITEM_META[id] && !seen.has(id)) {
                seen.add(id);
                out.push(id);
            }
        }
        return out;
    }

    function getCurrentStudentRecord() {
        try {
            if (typeof currentStudentRecord !== 'undefined' && currentStudentRecord) return currentStudentRecord;
        } catch (e) {}
        return global.currentStudentRecord || null;
    }

    function setCurrentStudentRecord(val) {
        try {
            if (typeof currentStudentRecord !== 'undefined') currentStudentRecord = val;
        } catch (e) {}
        try {
            global.currentStudentRecord = val;
        } catch (e) {}
    }

    function getAllSheetRecordsCache() {
        try {
            if (typeof allSheetRecordsCache !== 'undefined' && Array.isArray(allSheetRecordsCache)) return allSheetRecordsCache;
        } catch (e) {}
        return Array.isArray(global.allSheetRecordsCache) ? global.allSheetRecordsCache : [];
    }

    function getStorageKeyUser() {
        try {
            if (typeof STORAGE_KEY_USER !== 'undefined' && STORAGE_KEY_USER) return STORAGE_KEY_USER;
        } catch (e) {}
        return global.STORAGE_KEY_USER || 'secret_santa_2026_logged_user';
    }

    function resolveRecord(recordOrMssv) {
        if (!recordOrMssv) return null;
        if (typeof recordOrMssv === 'string') {
            const norm = normalizeMssvSafe(recordOrMssv);
            if (!norm) return null;
            const cur = getCurrentStudentRecord();
            if (cur && normalizeMssvSafe(cur.mssv) === norm) {
                return cur;
            }
            const cache = getAllSheetRecordsCache();
            if (Array.isArray(cache) && cache.length > 0) {
                return cache.find(r => r && normalizeMssvSafe(r.mssv) === norm) || null;
            }
            return null;
        }
        if (typeof recordOrMssv === 'object') {
            if (Array.isArray(recordOrMssv.vat_pham_so_huu) || Array.isArray(recordOrMssv.equipped_items)) {
                return recordOrMssv;
            }
            if (recordOrMssv.mssv) {
                const full = resolveRecord(String(recordOrMssv.mssv));
                if (full) return Object.assign({}, full, recordOrMssv);
            }
            return recordOrMssv;
        }
        return null;
    }

    function readLocalEquippedCache(mssv) {
        const norm = normalizeMssvSafe(mssv);
        if (!norm) return null;
        try {
            const raw = global.localStorage && global.localStorage.getItem(LOCAL_EQUIP_PREFIX + norm);
            if (raw === null || raw === undefined) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? uniqueValidItems(parsed) : null;
        } catch (e) {
            return null;
        }
    }

    function writeLocalEquippedCache(mssv, equippedList) {
        const norm = normalizeMssvSafe(mssv);
        if (!norm) return;
        try {
            if (global.localStorage) {
                global.localStorage.setItem(LOCAL_EQUIP_PREFIX + norm, JSON.stringify(uniqueValidItems(equippedList)));
            }
        } catch (e) {}
    }

    /**
     * Returns array of equipped shop item IDs for a given student record or MSSV.
     * Smart-defaults to equipping all items currently in vat_pham_so_huu when equipped_items is undefined.
     */
    function getEquippedItems(recordOrMssv) {
        const rec = resolveRecord(recordOrMssv);
        if (!rec) return [];

        const owned = uniqueValidItems(Array.isArray(rec.vat_pham_so_huu) ? rec.vat_pham_so_huu : []);
        if (owned.length === 0) return [];
        const ownedSet = new Set(owned);

        if (Array.isArray(rec.equipped_items)) {
            return uniqueValidItems(rec.equipped_items).filter(id => ownedSet.has(id));
        }

        if (rec.mssv) {
            const cached = readLocalEquippedCache(rec.mssv);
            if (Array.isArray(cached)) {
                return cached.filter(id => ownedSet.has(id));
            }
        }

        // Legacy record smart-default: auto-equip all owned items
        return owned;
    }

    function ensureStyles() {
        if (typeof document === 'undefined' || !document.head) return;
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            .ss26-av-wrap {
                position: relative;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                overflow: visible !important;
                flex-shrink: 0;
                vertical-align: middle;
                line-height: 0;
            }
            .ss26-av-wrap > .ss26-av-img {
                width: 100%;
                height: 100%;
                display: block;
                object-fit: cover;
                position: relative;
                z-index: 1;
            }
            .ss26-av-overlays {
                position: absolute;
                inset: 0;
                pointer-events: none !important;
                overflow: visible !important;
                z-index: 4;
            }
            .ss26-av-item {
                position: absolute;
                pointer-events: none !important;
                user-select: none;
                line-height: 1;
            }

            /* Empty ring hint when showEmptyRing is enabled */
            .ss26-av-empty-ring > .ss26-av-img {
                box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.45), 0 0 8px rgba(245, 158, 11, 0.25);
            }

            /* 1. cay_thong: Glowing emerald-gold aura ring + mini Christmas tree charm */
            .ss26-has-cay-thong > .ss26-av-img {
                border-color: #10b981 !important;
                box-shadow: 0 0 0 2px #10b981, 0 0 0 4px rgba(251, 191, 36, 0.78), 0 0 14px rgba(16, 185, 129, 0.7) !important;
            }
            .ss26-av-aura-ring {
                inset: -3px;
                border-radius: 9999px;
                border: 1.5px dashed rgba(253, 224, 71, 0.85);
                animation: ss26AuraSpin 10s linear infinite;
                z-index: 2;
            }
            .ss26-av-tree-charm {
                bottom: -14%;
                right: -18%;
                width: 46%;
                height: 48%;
                z-index: 7;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.48));
            }
            .ss26-av-tree-charm svg {
                width: 100%;
                height: 100%;
                display: block;
            }

            /* 2. sung_tuan_loc: Brown-gold reindeer antlers sprouting from top */
            .ss26-av-antlers {
                top: -40%;
                left: 50%;
                transform: translateX(-50%);
                width: 126%;
                height: 56%;
                z-index: 5;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
            }
            .ss26-av-antlers svg {
                width: 100%;
                height: 100%;
                display: block;
            }

            /* 3. mu_noel: Cute red-and-white Santa hat perched on top */
            .ss26-av-santa-hat {
                top: -42%;
                left: 50%;
                transform: translateX(-46%) rotate(-7deg);
                width: 82%;
                height: 54%;
                z-index: 6;
                filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.38));
            }
            .ss26-av-santa-hat svg {
                width: 100%;
                height: 100%;
                display: block;
            }

            /* 4. chuong_bac: Shining silver bell charm at top-right/upper-right edge */
            .ss26-av-bell {
                top: 4%;
                right: -22%;
                width: 44%;
                height: 44%;
                z-index: 7;
                transform-origin: 50% 10%;
                animation: ss26BellSway 2.8s ease-in-out infinite;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.42));
            }
            .ss26-av-bell svg {
                width: 100%;
                height: 100%;
                display: block;
            }

            /* 5. tat_giang_sinh: Cozy Christmas stocking charm at bottom-left edge */
            .ss26-av-stocking {
                bottom: -10%;
                left: -18%;
                width: 44%;
                height: 44%;
                z-index: 7;
                transform: rotate(-10deg);
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.42));
            }
            .ss26-av-stocking svg {
                width: 100%;
                height: 100%;
                display: block;
            }

            /* 6. icon_204: Sleek golden [204] badge pill at bottom-center */
            .ss26-av-204-pill {
                bottom: -15%;
                left: 50%;
                transform: translateX(-50%);
                z-index: 8;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 1px 5px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #fef08a 0%, #facc15 50%, #d97706 100%);
                color: #7f1d1d;
                border: 1.5px solid #92400e;
                font-size: 8.5px;
                font-weight: 900;
                letter-spacing: 0.03em;
                line-height: 1.1;
                white-space: nowrap;
                box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35);
            }

            /* Compact tuning for smaller avatars (w-6 .. w-9, chat, table rows) */
            .ss26-av-compact .ss26-av-204-pill {
                font-size: 7px;
                padding: 0.5px 3.5px;
                border-width: 1px;
                bottom: -16%;
            }
            .ss26-av-compact .ss26-av-santa-hat {
                top: -38%;
                width: 80%;
            }
            .ss26-av-compact .ss26-av-antlers {
                top: -36%;
                width: 120%;
            }
            .ss26-av-compact .ss26-av-bell {
                right: -19%;
                width: 42%;
                height: 42%;
            }
            .ss26-av-compact .ss26-av-stocking {
                left: -16%;
                width: 42%;
                height: 42%;
            }

            /* Header avatar tuning so top hats/antlers fit cleanly inside the header card */
            .ss26-av-header {
                margin-top: 4px;
                margin-bottom: 2px;
            }
            .ss26-av-header .ss26-av-santa-hat {
                top: -34%;
            }
            .ss26-av-header .ss26-av-antlers {
                top: -33%;
            }

            /* Tree ornament compatibility when placed inside .orn */
            .orn .ss26-av-overlays {
                z-index: 6;
            }
            .orn.ss26-has-cay-thong img {
                border-color: #10b981 !important;
                box-shadow: 0 0 0 2px #10b981, 0 0 12px rgba(251, 191, 36, 0.85) !important;
            }

            @keyframes ss26AuraSpin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            @keyframes ss26BellSway {
                0%, 100% { transform: rotate(-7deg); }
                50% { transform: rotate(8deg); }
            }

            /* BTC Real Gifts Showcase & Modal */
            .ss26-btc-modal-backdrop {
                position: fixed;
                inset: 0;
                z-index: 95;
                background: rgba(15, 23, 42, 0.72);
                backdrop-filter: blur(6px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 12px;
                overflow-y: auto;
            }
            .ss26-btc-modal-backdrop.hidden {
                display: none !important;
            }
            .ss26-btc-modal-panel {
                width: 100%;
                max-width: 900px;
                max-height: 90vh;
                overflow-y: auto;
                background: #fffdf9;
                border-radius: 24px;
                border: 2px solid #fbbf24;
                box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
                position: relative;
            }
            .ss26-btc-showcase-root {
                font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            }
            .ss26-btc-banner {
                background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 45%, #b45309 100%);
                color: #ffffff;
                border-radius: 20px;
                padding: 18px 20px;
                border: 1.5px solid rgba(253, 224, 71, 0.65);
                box-shadow: 0 10px 25px rgba(127, 29, 29, 0.25);
            }
            .ss26-btc-note-pill {
                background: rgba(255, 255, 255, 0.14);
                border: 1px dashed rgba(253, 224, 71, 0.75);
                border-radius: 14px;
                padding: 10px 14px;
                color: #fef3c7;
                font-size: 13px;
                line-height: 1.5;
                font-weight: 700;
            }
            .ss26-btc-gifts-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
                gap: 14px;
                margin-top: 16px;
            }
            .ss26-btc-gift-card {
                border-radius: 18px;
                padding: 16px;
                border: 2px solid #fed7aa;
                transition: transform 0.18s ease, box-shadow 0.18s ease;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                gap: 10px;
                box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
            }
            .ss26-btc-gift-card:hover {
                transform: translateY(-3px);
                box-shadow: 0 12px 24px rgba(15, 23, 42, 0.12);
            }
            .ss26-btc-gift-tag {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-size: 10px;
                font-weight: 800;
                padding: 3px 9px;
                border-radius: 9999px;
                text-transform: uppercase;
                letter-spacing: 0.03em;
            }
            .ss26-btc-footer-bar {
                margin-top: 16px;
                background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
                color: #ffffff;
                border-radius: 18px;
                padding: 14px 18px;
                border: 1.5px solid rgba(251, 191, 36, 0.55);
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            }
            .ss26-btc-action-btn {
                background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                color: #450a0a;
                font-weight: 900;
                font-size: 12px;
                padding: 10px 16px;
                border-radius: 12px;
                border: none;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(245, 158, 11, 0.35);
                transition: filter 0.15s ease, transform 0.15s ease;
                white-space: nowrap;
            }
            .ss26-btc-action-btn:hover {
                filter: brightness(1.06);
                transform: translateY(-1px);
            }
        `;
        document.head.appendChild(style);
    }

    function getItemSvgOverlayHtml(itemId) {
        switch (itemId) {
            case 'cay_thong':
                return `
                    <span class="ss26-av-item ss26-av-aura-ring" title="Cây Thông Noel 204"></span>
                    <span class="ss26-av-item ss26-av-tree-charm" title="Cây Thông Noel 204">
                        <svg viewBox="0 0 44 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="19" y="38" width="6" height="7" rx="1.5" fill="#78350f" stroke="#451a03" stroke-width="1.2"/>
                            <path d="M22 10L34 23H10L22 10Z" fill="#16a34a" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/>
                            <path d="M22 17L37 31H7L22 17Z" fill="#15803d" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/>
                            <path d="M22 24L40 39H4L22 24Z" fill="#166534" stroke="#052e16" stroke-width="1.4" stroke-linejoin="round"/>
                            <polygon points="22,2 24,7 29,7.4 25.2,10.6 26.4,15.4 22,12.8 17.6,15.4 18.8,10.6 15,7.4 20,7" fill="#fde047" stroke="#b45309" stroke-width="1.1"/>
                            <circle cx="19" cy="21" r="2" fill="#ef4444"/>
                            <circle cx="27" cy="26" r="2" fill="#fbbf24"/>
                            <circle cx="15" cy="33" r="2.2" fill="#fde047"/>
                            <circle cx="29" cy="35" r="2.2" fill="#ef4444"/>
                        </svg>
                    </span>
                `;
            case 'sung_tuan_loc':
                return `
                    <span class="ss26-av-item ss26-av-antlers" title="Sừng Tuần Lộc Tốc Độ">
                        <svg viewBox="0 0 110 58" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <!-- Left Antler -->
                            <path d="M28 52C25 41 19 32 13 21C10 15 11 9 15 6C17 11 19 16 23 22C24 16 25 11 29 7C31 12 30 19 29 27C33 24 37 21 41 19C40 25 36 30 32 34C33 41 35 46 37 52" fill="#92400e" stroke="#451a03" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M16 14C19 21 24 31 29 44" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
                            <!-- Right Antler -->
                            <path d="M82 52C85 41 91 32 97 21C100 15 99 9 95 6C93 11 91 16 87 22C86 16 85 11 81 7C79 12 80 19 81 27C77 24 73 21 69 19C70 25 74 30 78 34C77 41 75 46 73 52" fill="#92400e" stroke="#451a03" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M94 14C91 21 86 31 81 44" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
                            <!-- Holly accents -->
                            <circle cx="31" cy="49" r="3.4" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2"/>
                            <circle cx="79" cy="49" r="3.4" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2"/>
                            <circle cx="20" cy="14" r="2.2" fill="#fde047"/>
                            <circle cx="90" cy="14" r="2.2" fill="#fde047"/>
                        </svg>
                    </span>
                `;
            case 'mu_noel':
                return `
                    <span class="ss26-av-item ss26-av-santa-hat" title="Mũ Santa Thần Kỳ">
                        <svg viewBox="0 0 84 58" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <!-- Red Santa hat cone -->
                            <path d="M13 42C16 20 31 7 49 8C61 9 67 16 70 25C64 25 58 24 53 27C55 32 58 37 61 42H13Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2" stroke-linejoin="round"/>
                            <path d="M23 36C26 22 36 14 48 13" stroke="#fca5a5" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
                            <path d="M51 24C56 21 63 21 68 24" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>
                            <!-- Pom-pom -->
                            <circle cx="71" cy="26" r="7.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
                            <circle cx="69" cy="24" r="2.2" fill="#f8fafc"/>
                            <!-- Fluffy white brim -->
                            <rect x="8" y="38" width="58" height="14" rx="7" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
                            <path d="M15 44C25 42 45 42 59 44" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </span>
                `;
            case 'chuong_bac':
                return `
                    <span class="ss26-av-item ss26-av-bell" title="Chuông Bạc Vang Vọng">
                        <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="22" cy="8" r="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.2"/>
                            <path d="M12 29C12 18 15 11 22 11C29 11 32 18 32 29L36 33H8L12 29Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>
                            <path d="M17 16C16 20 15.5 24 15.5 28" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
                            <circle cx="22" cy="35" r="3.4" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/>
                            <path d="M16 11L22 14L28 11L26 8L22 10L18 8L16 11Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.1" stroke-linejoin="round"/>
                        </svg>
                    </span>
                `;
            case 'tat_giang_sinh':
                return `
                    <span class="ss26-av-item ss26-av-stocking" title="Tất Giáng Sinh May Mắn">
                        <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16 12H31V27C31 32 27 36 21 38L14 40C10 41 7 38 7 34C7 31 9 28 13 27L16 26V12Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.8" stroke-linejoin="round"/>
                            <path d="M13 27C11 29 10 31 11 35C8.5 34.5 7.5 32.5 8.5 30C9.5 28 11 27.5 13 27Z" fill="#fde047"/>
                            <path d="M26 25C29 26 30 30 28 33C25 32 24 28 26 25Z" fill="#fde047"/>
                            <rect x="14" y="7" width="19" height="8" rx="3.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
                            <circle cx="23" cy="21" r="2" fill="#fef08a"/>
                        </svg>
                    </span>
                `;
            case 'icon_204':
                return `<span class="ss26-av-item ss26-av-204-pill" title="Icon 204 Độc Quyền">204</span>`;
            default:
                return '';
        }
    }

    function buildOverlaysInnerHtml(equippedList) {
        if (!Array.isArray(equippedList) || equippedList.length === 0) return '';
        const ordered = [...equippedList].sort((a, b) => {
            const oa = (SHOP_ITEM_META[a] && SHOP_ITEM_META[a].layerOrder) || 99;
            const ob = (SHOP_ITEM_META[b] && SHOP_ITEM_META[b].layerOrder) || 99;
            return oa - ob;
        });
        return ordered.map(getItemSvgOverlayHtml).join('');
    }

    function isCompactSize(sizeClass, imgClass) {
        const combined = `${sizeClass || ''} ${imgClass || ''}`;
        return /\b(w-6|w-7|w-8|w-9|ss26-av-xs|ss26-av-sm)\b/.test(combined);
    }

    function sanitizeFallbackSrc(src, rec, alt) {
        if (src && typeof src === 'string' && src.trim()) return src.trim();
        if (rec && rec.phongban && String(rec.phongban).startsWith('data:image')) return rec.phongban;
        const label = (rec && rec.mssv) || alt || '204';
        return 'https://placehold.co/120x120/8b0000/ffffff?text=' + encodeURIComponent(String(label).slice(0, 8));
    }

    /**
     * Renders an avatar wrapped in <span class="ss26-av-wrap ..."> with overflow-visible
     * SVG/CSS overlays for all equipped items.
     */
    function renderAvatarWithItemsHtml(opts) {
        ensureStyles();
        const cfg = opts || {};
        const rec = resolveRecord(cfg.record);
        const equipped = getEquippedItems(rec);
        const src = sanitizeFallbackSrc(cfg.src, rec, cfg.alt);
        const alt = escapeAttrSafe(cfg.alt || (rec && rec.hoten) || 'Avatar');
        const sizeClass = (cfg.sizeClass && String(cfg.sizeClass).trim()) || 'w-10 h-10 shrink-0';
        const rawImgClass = (cfg.imgClass && String(cfg.imgClass).trim()) || 'rounded-full object-cover border-2 border-red-500';
        const showEmptyRing = Boolean(cfg.showEmptyRing);

        const wrapClasses = ['ss26-av-wrap', sizeClass];
        if (!/\bshrink-0\b/.test(sizeClass)) wrapClasses.push('shrink-0');
        if (isCompactSize(sizeClass, rawImgClass)) wrapClasses.push('ss26-av-compact');
        if (equipped.includes('cay_thong')) wrapClasses.push('ss26-has-cay-thong');
        else if (showEmptyRing && equipped.length === 0) wrapClasses.push('ss26-av-empty-ring');

        // Strip redundant width/height from inner img if sizeClass sets wrapper size
        const imgClass = `ss26-av-img w-full h-full ${rawImgClass}`;

        let onClickPart = '';
        if (cfg.onClickAttr && String(cfg.onClickAttr).trim()) {
            const rawClick = String(cfg.onClickAttr).trim();
            if (/^onclick\s*=/i.test(rawClick)) {
                onClickPart = ' ' + rawClick;
            } else {
                onClickPart = ` onclick="${escapeAttrSafe(rawClick)}"`;
            }
        }

        const overlaysHtml = buildOverlaysInnerHtml(equipped);
        const overlaySpan = overlaysHtml
            ? `<span class="ss26-av-overlays" aria-hidden="true">${overlaysHtml}</span>`
            : '';

        return `<span class="${escapeAttrSafe(wrapClasses.join(' '))}"><img src="${escapeAttrSafe(src)}" alt="${alt}" decoding="async" class="${escapeAttrSafe(imgClass)}"${onClickPart}>${overlaySpan}</span>`;
    }

    /**
     * Renders/updates equipped item overlays directly onto #hubHeaderAvatar without breaking clicks.
     */
    function syncHeaderAvatarOverlay(record) {
        ensureStyles();
        if (typeof document === 'undefined') return false;
        const img = document.getElementById(HEADER_AVATAR_ID);
        if (!img || !img.parentElement) return false;

        let wrap = document.getElementById(HEADER_WRAP_ID);
        if (!wrap || img.parentElement !== wrap) {
            wrap = document.createElement('span');
            wrap.id = HEADER_WRAP_ID;
            wrap.className = 'ss26-av-wrap ss26-av-header w-11 h-11 sm:w-12 sm:h-12 shrink-0';
            img.parentElement.insertBefore(wrap, img);
            wrap.appendChild(img);

            // Preserve id, onclick, alt while sizing img cleanly to wrapper
            img.className = 'ss26-av-img w-full h-full rounded-full object-cover border-2 border-red-600 shadow cursor-pointer';
        }

        let overlayLayer = wrap.querySelector('.ss26-av-overlays');
        if (!overlayLayer) {
            overlayLayer = document.createElement('span');
            overlayLayer.className = 'ss26-av-overlays';
            overlayLayer.setAttribute('aria-hidden', 'true');
            wrap.appendChild(overlayLayer);
        }

        const rec = resolveRecord(record || getCurrentStudentRecord());
        const equipped = getEquippedItems(rec);
        wrap.classList.toggle('ss26-has-cay-thong', equipped.includes('cay_thong'));
        overlayLayer.innerHTML = buildOverlaysInnerHtml(equipped);
        return true;
    }

    /**
     * Renders an interactive equip/unequip button for an owned Shop item.
     * Returns '' if the user does not own itemId.
     */
    function buildShopEquipButtonHtml(itemId, record) {
        ensureStyles();
        const rec = resolveRecord(record || getCurrentStudentRecord());
        if (!rec || !Array.isArray(rec.vat_pham_so_huu) || !rec.vat_pham_so_huu.includes(itemId)) {
            return '';
        }
        const equipped = getEquippedItems(rec);
        const isEquipped = equipped.includes(itemId);
        const safeId = escapeAttrSafe(itemId);

        if (isEquipped) {
            return `<button type="button" onclick="window.AvatarGifts204.toggleEquipShopItem('${safeId}')" class="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white font-black text-[11px] shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"><span>✨</span><span>Đang gắn Avatar • Bấm để tháo</span></button>`;
        }
        return `<button type="button" onclick="window.AvatarGifts204.toggleEquipShopItem('${safeId}')" class="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-300 font-black text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer"><span>🎩</span><span>Đội / Gắn lên Avatar</span></button>`;
    }

    function refreshAllAvatarViews() {
        const rec = getCurrentStudentRecord();
        const cache = getAllSheetRecordsCache();
        syncHeaderAvatarOverlay(rec);

        if (typeof global.renderRewardShopAndInventory === 'function') {
            try { global.renderRewardShopAndInventory(); } catch (e) {}
        }
        if (typeof global.renderLeaderboard === 'function' && Array.isArray(cache)) {
            try { global.renderLeaderboard(cache); } catch (e) {}
        }
        if (typeof global.renderPublicFeed === 'function') {
            try { global.renderPublicFeed(); } catch (e) {}
        }
        if (typeof global.renderChatMessages === 'function') {
            try { global.renderChatMessages(false); } catch (e) {}
        }
        if (typeof global.renderChristmasTreePyramid === 'function' && Array.isArray(cache)) {
            try { global.renderChristmasTreePyramid(cache, true); } catch (e) {}
        }
    }

    async function persistCurrentEquippedToSheet() {
        const rec = getCurrentStudentRecord();
        if (!rec || !rec.mssv || typeof global.saveOrUpdateStudentToSheet !== 'function') return;

        if (_isSavingEquip) {
            _pendingEquipSync = true;
            return;
        }
        _isSavingEquip = true;

        try {
            const latestRec = getCurrentStudentRecord();
            if (!latestRec || !latestRec.mssv) return;
            const cache = getAllSheetRecordsCache();
            const mssvVal = normalizeMssvSafe(latestRec.mssv);
            const wishData = (typeof global.buildUniqueWishData === 'function')
                ? global.buildUniqueWishData(latestRec, cache)
                : { wishId: latestRec.wishId || '' };
            const scoreVal = (typeof global.getScoreFromRow === 'function')
                ? global.getScoreFromRow(latestRec)
                : (parseInt(latestRec.diem_tich_luoi || latestRec.diem, 10) || 150);

            const equippedArr = getEquippedItems(latestRec);
            const nextMeta = Object.assign({}, latestRec, { equipped_items: equippedArr });

            const hotenFormatted = (typeof global.formatHotenForSheet === 'function')
                ? global.formatHotenForSheet(mssvVal, latestRec.hoten)
                : (mssvVal ? `${mssvVal} - ${latestRec.hoten || ''}` : (latestRec.hoten || ''));

            const thoigianFormatted = (typeof global.formatTimeForSheet === 'function')
                ? global.formatTimeForSheet(mssvVal, wishData.wishId, scoreVal, nextMeta)
                : String(latestRec._rawThoigian || '');

            const payload = {
                mssv: mssvVal,
                email: String(latestRec.email || ''),
                hoten: hotenFormatted,
                thoigian: thoigianFormatted,
                phongban: latestRec.phongban || '',
                wishlist: latestRec.wishlist || '',
                blacklist: latestRec.blacklist || '',
                equipped_items: JSON.stringify(equippedArr)
            };

            const updated = await global.saveOrUpdateStudentToSheet(payload, latestRec);
            if (updated) {
                if (!Array.isArray(updated.equipped_items)) {
                    updated.equipped_items = [...equippedArr];
                }
                setCurrentStudentRecord(updated);
                try {
                    const storageKey = getStorageKeyUser();
                    global.localStorage.setItem(storageKey, JSON.stringify(updated));
                } catch (e) {}
                const latestCache = getAllSheetRecordsCache();
                if (Array.isArray(latestCache)) {
                    const idx = latestCache.findIndex(r => r && normalizeMssvSafe(r.mssv) === mssvVal);
                    if (idx >= 0) latestCache[idx] = updated;
                }
            }
        } catch (err) {
            console.warn('[AvatarGifts204] Không thể đồng bộ equipped_items lên server:', err);
        } finally {
            _isSavingEquip = false;
            if (_pendingEquipSync) {
                _pendingEquipSync = false;
                persistCurrentEquippedToSheet();
            }
        }
    }

    /**
     * Toggles equipping/unequipping an owned shop item on the logged-in user's avatar
     * and persists to localStorage + Google Sheets / SQL Server.
     */
    async function toggleEquipShopItem(itemId) {
        ensureStyles();
        const rec = getCurrentStudentRecord();
        if (!rec || !rec.mssv) {
            showToastSafe('Vui lòng đăng nhập để trang trí Avatar nhé!', '🔒');
            return false;
        }
        const meta = SHOP_ITEM_META[itemId];
        if (!meta) return false;

        const owned = Array.isArray(rec.vat_pham_so_huu) ? rec.vat_pham_so_huu : [];
        if (!owned.includes(itemId)) {
            showToastSafe(`Bạn chưa sở hữu "${meta.name}" trong Túi đồ!`, '🛒');
            return false;
        }

        const curEquipped = getEquippedItems(rec);
        const alreadyEquipped = curEquipped.includes(itemId);
        const nextEquipped = alreadyEquipped
            ? curEquipped.filter(id => id !== itemId)
            : uniqueValidItems([...curEquipped, itemId]);

        rec.equipped_items = nextEquipped;
        const mssvVal = normalizeMssvSafe(rec.mssv);
        writeLocalEquippedCache(mssvVal, nextEquipped);

        try {
            const storageKey = getStorageKeyUser();
            if (global.localStorage) {
                global.localStorage.setItem(storageKey, JSON.stringify(rec));
            }
        } catch (e) {}

        const cache = getAllSheetRecordsCache();
        if (Array.isArray(cache)) {
            const idx = cache.findIndex(r => r && normalizeMssvSafe(r.mssv) === mssvVal);
            if (idx >= 0) {
                cache[idx] = Object.assign({}, cache[idx], {
                    equipped_items: [...nextEquipped]
                });
            }
        }

        refreshAllAvatarViews();

        if (alreadyEquipped) {
            showToastSafe(`Đã tháo "${meta.name}" khỏi Avatar.`, meta.icon);
        } else {
            showToastSafe(`✨ Đã gắn "${meta.name}" lên Avatar của bạn!`, meta.icon);
        }

        await persistCurrentEquippedToSheet();
        return !alreadyEquipped;
    }

    function navigateToRewardShopAndTickets() {
        closeBtcGiftsShowcaseModal();
        try {
            if (typeof global.switchEventPart === 'function') global.switchEventPart(1);
            if (typeof global.switchHubTab === 'function') global.switchHubTab('shop');
            setTimeout(function () {
                const target = document.getElementById('btcCollectionProgressText') || document.getElementById('noelShopItemsGrid');
                if (target && typeof target.scrollIntoView === 'function') {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 120);
        } catch (e) {}
    }

    function navigateToWheel() {
        closeBtcGiftsShowcaseModal();
        try {
            if (typeof global.switchEventPart === 'function') global.switchEventPart(1);
            if (typeof global.switchHubTab === 'function') global.switchHubTab('shop');
            setTimeout(function () {
                const target = document.getElementById('luckyWheelSectionCard') || document.getElementById('btcCollectionProgressText');
                if (target && typeof target.scrollIntoView === 'function') {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 140);
        } catch (e) {}
    }

    function buildBtcGiftsShowcaseHtml() {
        const rec = getCurrentStudentRecord();
        const ownedCount = (rec && Array.isArray(rec.vat_pham_so_huu))
            ? SHOP_ITEM_IDS.filter(id => rec.vat_pham_so_huu.includes(id)).length
            : 0;

        const cardsHtml = BTC_REAL_GIFTS_LIST.map((gift, index) => `
            <div class="ss26-btc-gift-card" style="background:${escapeAttrSafe(gift.bgGradient)};border-color:${escapeAttrSafe(gift.borderColor)};">
                <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                        <span class="ss26-btc-gift-tag" style="background:${escapeAttrSafe(gift.badgeBg)};color:${escapeAttrSafe(gift.badgeText)};border:1px solid ${escapeAttrSafe(gift.borderColor)};">
                            <span>#${index + 1}</span>
                            <span>•</span>
                            <span>${escapeHtmlSafe(gift.category)}</span>
                        </span>
                        <span style="font-size:11px;font-weight:800;color:${escapeAttrSafe(gift.accentColor)};">${escapeHtmlSafe(gift.highlight)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;">
                        <div style="flex-shrink:0;display:flex;align-items:center;justify-content:center;position:relative;">
                            ${gift.svgBadge}
                            <span style="position:absolute;bottom:-4px;right:-4px;font-size:16px;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.25));">${gift.emoji}</span>
                        </div>
                        <div style="min-width:0;">
                            <h4 style="margin:0;font-size:15px;font-weight:900;color:#1e293b;line-height:1.25;">${escapeHtmlSafe(gift.name)}</h4>
                            <p style="margin:4px 0 0;font-size:12px;font-weight:700;color:${escapeAttrSafe(gift.accentColor)};line-height:1.35;">${escapeHtmlSafe(gift.shortDesc)}</p>
                        </div>
                    </div>
                    <p style="margin:10px 0 0;font-size:12px;color:#475569;line-height:1.5;">${escapeHtmlSafe(gift.detailDesc)}</p>
                </div>
            </div>
        `).join('');

        return `
            <div class="ss26-btc-showcase-root">
                <div class="ss26-btc-banner">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
                        <div>
                            <span style="display:inline-block;background:#fde047;color:#450a0a;font-size:10px;font-weight:900;padding:3px 10px;border-radius:9999px;text-transform:uppercase;letter-spacing:0.05em;">
                                🎄 Secret Santa 204 • Kho Quà Thật Từ BTC
                            </span>
                            <h3 style="margin:6px 0 0;font-size:20px;font-weight:900;color:#ffffff;line-height:1.25;">
                                🎁 Thông Tin Các Phần Quà Thực Tế Từ BTC (${BTC_REAL_GIFTS_LIST.length} Loại Quà)
                            </h3>
                        </div>
                        <span style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.3);color:#fef08a;font-size:11px;font-weight:800;padding:5px 12px;border-radius:9999px;white-space:nowrap;">
                            ✨ Top 3 Đua Top + ${WHEEL_PRIZES_LIST.length} Quà Vòng Quay
                        </span>
                    </div>
                    <div class="ss26-btc-note-pill">
                        🥤 <strong>3 Bình nước</strong> tặng 3 người dẫn đầu BXH Đua Top đến hết <strong>24/12</strong> • 🎡 <strong>8 món quà Random</strong> trên Vòng Quay May Mắn (đổi 10.000 PTS/thẻ sau khi sưu tập đủ 6/6 vật phẩm)!
                    </div>
                </div>

                <div class="ss26-btc-gifts-grid">
                    ${cardsHtml}
                </div>

                <div class="ss26-btc-footer-bar">
                    <div style="min-width:200px;flex:1;">
                        <p style="margin:0;font-size:13px;font-weight:900;color:#fde047;">
                            🎫 Đổi đủ 6/6 Vật Phẩm Noel → Nhận Vé &amp; Mở Khóa Đổi Thẻ Quay (10.000 PTS/thẻ)!
                        </p>
                        <p style="margin:4px 0 0;font-size:11.5px;color:#cbd5e1;line-height:1.45;">
                            Khi sở hữu đủ trọn bộ 6 món tại Cửa Hàng Noel${rec && rec.mssv ? ` (bạn đang có <strong style="color:#6ee7b7;">${ownedCount}/6 món</strong>)` : ''}, bạn nhận <strong>Vé Xác Nhận Đủ Bộ</strong> và cứ mỗi <strong>+10.000 PTS</strong> dư ra sẽ đổi được <strong>1 Thẻ Quay Random Quà BTC</strong> (lưu lại để trao trực tiếp hôm đi chơi!).
                        </p>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                        <button type="button" onclick="window.AvatarGifts204.navigateToRewardShopAndTickets()" class="ss26-btc-action-btn">
                            <span>🛍️</span>
                            <span>Cửa Hàng (6/6)</span>
                        </button>
                        <button type="button" onclick="window.AvatarGifts204.navigateToWheel()" class="ss26-btc-action-btn" style="background:linear-gradient(135deg,#34d399,#10b981);color:#052e16;">
                            <span>🎡</span>
                            <span>Vòng Quay Quà</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Renders the BTC Gift Info Showcase inside a target DOM element (or CSS selector).
     */
    function renderBtcGiftsShowcase(containerEl) {
        ensureStyles();
        if (typeof document === 'undefined') return false;
        const target = (typeof containerEl === 'string')
            ? document.querySelector(containerEl)
            : containerEl;
        if (!target) return false;

        target.innerHTML = buildBtcGiftsShowcaseHtml();
        return true;
    }

    function ensureBtcShowcaseModal() {
        ensureStyles();
        if (typeof document === 'undefined' || !document.body) return null;

        let modal = document.getElementById(MODAL_ID);
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = MODAL_ID;
        modal.className = 'ss26-btc-modal-backdrop hidden';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Thông tin các món quà BTC');
        modal.innerHTML = `
            <div class="ss26-btc-modal-panel">
                <button type="button" id="ss26BtcGiftsModalCloseBtn" aria-label="Đóng cửa sổ quà BTC"
                    style="position:sticky;top:12px;float:right;margin:12px 12px 0 0;z-index:5;width:34px;height:34px;border-radius:9999px;border:1.5px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:900;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.12);">
                    ✕
                </button>
                <div id="ss26BtcGiftsModalBody" style="padding:18px 20px 20px;"></div>
            </div>
        `;

        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeBtcGiftsShowcaseModal();
        });

        document.body.appendChild(modal);

        const closeBtn = document.getElementById('ss26BtcGiftsModalCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeBtcGiftsShowcaseModal);
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                const el = document.getElementById(MODAL_ID);
                if (el && !el.classList.contains('hidden')) {
                    closeBtcGiftsShowcaseModal();
                }
            }
        });

        return modal;
    }

    /**
     * Opens the BTC Gift Info Showcase in a modal dialog from anywhere.
     */
    function openBtcGiftsShowcaseModal() {
        const modal = ensureBtcShowcaseModal();
        if (!modal) return false;
        const bodyEl = document.getElementById('ss26BtcGiftsModalBody');
        if (bodyEl) {
            renderBtcGiftsShowcase(bodyEl);
        }
        modal.classList.remove('hidden');
        return true;
    }

    function closeBtcGiftsShowcaseModal() {
        if (typeof document === 'undefined') return;
        const modal = document.getElementById(MODAL_ID);
        if (modal) modal.classList.add('hidden');
    }

    ensureStyles();

    global.AvatarGifts204 = {
        SHOP_ITEM_META: SHOP_ITEM_META,
        SHOP_ITEM_IDS: SHOP_ITEM_IDS,
        BTC_REAL_GIFTS_LIST: BTC_REAL_GIFTS_LIST,
        WHEEL_PRIZES_LIST: WHEEL_PRIZES_LIST,
        getEquippedItems: getEquippedItems,
        getItemSvgOverlayHtml: getItemSvgOverlayHtml,
        buildOverlaysInnerHtml: buildOverlaysInnerHtml,
        renderAvatarWithItemsHtml: renderAvatarWithItemsHtml,
        syncHeaderAvatarOverlay: syncHeaderAvatarOverlay,
        buildShopEquipButtonHtml: buildShopEquipButtonHtml,
        toggleEquipShopItem: toggleEquipShopItem,
        renderBtcGiftsShowcase: renderBtcGiftsShowcase,
        openBtcGiftsShowcaseModal: openBtcGiftsShowcaseModal,
        closeBtcGiftsShowcaseModal: closeBtcGiftsShowcaseModal,
        navigateToRewardShopAndTickets: navigateToRewardShopAndTickets,
        navigateToWheel: navigateToWheel
    };
})(window);
