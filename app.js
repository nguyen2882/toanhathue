/* ==========================================================================
   LuxApart Manager v2.1 - Core JavaScript Engine
   Tòa Nhà 10 Tầng (20 Phòng: P101 - P1002)
   ========================================================================== */

(function () {
    const STORAGE_KEY = 'luxapart_manager_v21';

    // Current Date Context
    const now = new Date();
    const currentMonthStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

    // Default Application State
    let state = {
        settings: {
            elecPrice: 4000,
            waterPrice: 30000,
            netPrice: 100000,
            servicePrice: 150000,
            motorbikePrice: 100000,
            carPrice: 1200000,
            bankName: 'MB',
            bankAcc: '999988889999',
            bankOwner: 'CHỦ TÒA NHÀ LUXAPART'
        },
        rooms: [],
        invoices: [],
        incidents: [],
        selectedMonth: currentMonthStr,
        theme: 'dark'
    };

    // Initialize Demo Rooms Structure (10 Floors x 2 Rooms = 20 Rooms)
    function generateDemoRooms() {
        const rooms = [];
        const tenantNames = [
            "Nguyễn Văn An", "Trần Thị Bích", "Lê Hoàng Cường", "Phạm Minh Đức",
            "Vũ Thu Trang", "Đỗ Hữu Hùng", "Bùi Ngọc Anh", "Hoàng Kim Long",
            "Đặng Thanh Thảo", "Ngo Quang Huy", "Dương Quốc Bảo", "Lý Mỹ Linh"
        ];
        
        let nameIdx = 0;

        for (let floor = 10; floor >= 1; floor--) {
            for (let num = 1; num <= 2; num++) {
                const roomNumber = floor === 10 ? `100${num}` : `${floor}0${num}`;
                
                // Determine initial room status & tenant for demo richness
                let status = 'occupied';
                let tenant = null;
                let price = 8500000;

                if (floor === 10) price = 12500000; // Penthouse rate
                else if (floor >= 7) price = 9500000;
                else if (floor >= 4) price = 8500000;
                else price = 7800000;

                // Set a few rooms vacant or in cleaning for realistic demo
                if (roomNumber === '202' || roomNumber === '601' || roomNumber === '902') {
                    status = 'vacant';
                } else if (roomNumber === '402') {
                    status = 'cleaning';
                } else if (roomNumber === '701') {
                    status = 'maintenance';
                } else {
                    const tName = tenantNames[nameIdx % tenantNames.length];
                    nameIdx++;
                    tenant = {
                        name: tName,
                        phone: `090${Math.floor(1000000 + Math.random() * 9000000)}`,
                        idCard: `0340${Math.floor(100000000 + Math.random() * 900000000)}`,
                        startDate: '2026-01-15',
                        deposit: price,
                        services: ['net', 'sec', 'moto']
                    };
                }

                // Randomize sample electricity/water meters
                const prevElec = Math.floor(100 + Math.random() * 200);
                const currElec = status === 'occupied' ? prevElec + Math.floor(80 + Math.random() * 100) : prevElec;
                
                const prevWater = Math.floor(10 + Math.random() * 20);
                const currWater = status === 'occupied' ? prevWater + Math.floor(5 + Math.random() * 10) : prevWater;

                rooms.push({
                    id: roomNumber,
                    floor: floor,
                    number: roomNumber,
                    rentPrice: price,
                    status: status,
                    tenant: tenant,
                    prevElec: prevElec,
                    currElec: currElec,
                    prevWater: prevWater,
                    currWater: currWater
                });
            }
        }

        return rooms;
    }

    // Initialize Demo Invoices
    function generateDemoInvoices(rooms, settings) {
        const invoices = [];
        rooms.filter(r => r.status === 'occupied').forEach((room, idx) => {
            const elecUsage = Math.max(0, room.currElec - room.prevElec);
            const waterUsage = Math.max(0, room.currWater - room.prevWater);

            const elecAmount = elecUsage * settings.elecPrice;
            const waterAmount = waterUsage * settings.waterPrice;
            const netAmount = room.tenant.services.includes('net') ? settings.netPrice : 0;
            const secAmount = room.tenant.services.includes('sec') ? settings.servicePrice : 0;
            const motoAmount = room.tenant.services.includes('moto') ? settings.motorbikePrice : 0;
            const carAmount = room.tenant.services.includes('car') ? settings.carPrice : 0;

            const total = room.rentPrice + elecAmount + waterAmount + netAmount + secAmount + motoAmount + carAmount;
            const isPaid = idx % 2 === 0; // Alternate paid / pending for demo

            invoices.push({
                id: `INV-${room.number}-${currentMonthStr.replace('/', '')}`,
                roomId: room.number,
                tenantName: room.tenant.name,
                month: currentMonthStr,
                createdDate: '01/08/2026',
                rentPrice: room.rentPrice,
                elecUsage: elecUsage,
                elecAmount: elecAmount,
                waterUsage: waterUsage,
                waterAmount: waterAmount,
                otherServicesAmount: netAmount + secAmount + motoAmount + carAmount,
                totalAmount: total,
                status: isPaid ? 'paid' : 'pending',
                paidDate: isPaid ? '03/08/2026' : null
            });
        });

        return invoices;
    }

    // Initialize Demo Maintenance Incidents
    function generateDemoIncidents() {
        return [
            {
                id: 'INC-101',
                date: '05/08/2026',
                roomId: '801',
                priority: 'Urgent',
                desc: 'Điều hòa chảy nước ở phòng khách',
                cost: 350000,
                status: 'pending'
            },
            {
                id: 'INC-102',
                date: '02/08/2026',
                roomId: '701',
                priority: 'Normal',
                desc: 'Thay thế vòi hoa sen bị gãy',
                cost: 200000,
                status: 'completed'
            }
        ];
    }

    // Load state from localStorage or initialize
    function loadState() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                state = JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse stored state, resetting.", e);
                resetToDefaults();
            }
        } else {
            resetToDefaults();
        }
    }

    function resetToDefaults() {
        state.settings = {
            elecPrice: 4000,
            waterPrice: 30000,
            netPrice: 100000,
            servicePrice: 150000,
            motorbikePrice: 100000,
            carPrice: 1200000,
            bankName: 'MB',
            bankAcc: '999988889999',
            bankOwner: 'CHỦ TÒA NHÀ LUXAPART',
            syncEnabled: true,
            syncKey: 'toanhathue-2026',
            cloudObjectId: 'ff8081819ff5b110019ffaaeb0e0105f'
        };
        state.updatedAt = Date.now();
        state.rooms = generateDemoRooms();
        state.invoices = generateDemoInvoices(state.rooms, state.settings);
        state.incidents = generateDemoIncidents();
        state.selectedMonth = currentMonthStr;
        state.theme = 'dark';
        saveState();
    }

    function saveState() {
        state.updatedAt = Date.now();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        if (state.settings && state.settings.syncEnabled) {
            pushToCloud();
        }
    }

    // CLOUD REALTIME SYNC ENGINE
    let isCloudSyncing = false;

    function updateCloudStatusUI(status, text) {
        const topPill = document.getElementById('top-cloud-status');
        const textEl = document.getElementById('cloud-status-text');
        if (!topPill || !textEl) return;

        if (status === 'online') {
            topPill.className = 'cloud-status-wrap';
            textEl.textContent = text || `Cloud: Đã Đồng Bộ (${state.settings.syncKey || 'toanhathue-2026'})`;
        } else {
            topPill.className = 'cloud-status-wrap cloud-status-offline';
            textEl.textContent = text || 'Cloud: Tắt Đồng Bộ';
        }
    }

    async function pushToCloud() {
        if (!state.settings.syncEnabled || isCloudSyncing) return;
        isCloudSyncing = true;

        try {
            const objectId = state.settings.cloudObjectId || 'ff8081819ff5b110019ffaaeb0e0105f';
            const res = await fetch(`https://api.restful-api.dev/objects/${objectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: `luxapart_${state.settings.syncKey || 'toanhathue-2026'}`,
                    data: state
                })
            });

            if (res.ok) {
                updateCloudStatusUI('online', `Cloud: Đã Đồng Bộ (${new Date().toLocaleTimeString('vi-VN')})`);
            } else {
                updateCloudStatusUI('offline', 'Cloud: Ngoại Tuyến');
            }
        } catch (err) {
            updateCloudStatusUI('offline', 'Cloud: Ngoại Tuyến');
        } finally {
            isCloudSyncing = false;
        }
    }

    async function pullFromCloud(isManual = false) {
        if (!state.settings || !state.settings.syncEnabled || isCloudSyncing) return;

        try {
            const objectId = state.settings.cloudObjectId || 'ff8081819ff5b110019ffaaeb0e0105f';
            const res = await fetch(`https://api.restful-api.dev/objects/${objectId}`);
            if (!res.ok) return;

            const cloudRes = await res.json();
            if (cloudRes && cloudRes.data && cloudRes.data.rooms) {
                const remoteState = cloudRes.data;
                const remoteTime = remoteState.updatedAt || 0;
                const localTime = state.updatedAt || 0;

                if (remoteTime > localTime + 1000) {
                    state = remoteState;
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                    renderAll();
                    updateCloudStatusUI('online', `Cloud: Vừa Đồng Bộ (${new Date().toLocaleTimeString('vi-VN')})`);
                    if (isManual) {
                        showToast('Đã tải dữ liệu mới nhất từ Cloud thành công!', 'success');
                    } else {
                        showToast('🔄 Dữ liệu vừa được tự động cập nhật từ thiết bị khác!', 'info');
                    }
                } else if (isManual) {
                    showToast('Dữ liệu trên máy bạn hiện tại đã mới nhất!', 'info');
                }
            }
        } catch (err) {
            if (isManual) showToast('Không thể kết nối đến Cloud. Kiểm tra mạng.', 'error');
        }
    }

    // Toast Notification helper
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconClass = 'fa-circle-info';
        if (type === 'success') iconClass = 'fa-circle-check';
        if (type === 'error') iconClass = 'fa-triangle-exclamation';

        toast.innerHTML = `<i class="fa-solid ${iconClass}"></i><span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // Currency Formatter
    function formatMoney(amount) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    }

    // RENDER FUNCTIONS

    // 1. Render Dashboard KPIs & Mini Tower
    function renderDashboard() {
        const totalRooms = state.rooms.length; // 20
        const occupiedRooms = state.rooms.filter(r => r.status === 'occupied').length;
        const occRate = Math.round((occupiedRooms / totalRooms) * 100);

        document.getElementById('kpi-occupied-count').textContent = `${occupiedRooms} / ${totalRooms}`;
        document.getElementById('kpi-occupancy-bar').style.width = `${occRate}%`;
        document.getElementById('kpi-occupancy-rate').textContent = `Tỷ lệ lấp đầy: ${occRate}%`;

        // Calculate Revenue KPIs for selected month
        const currentMonthInvoices = state.invoices.filter(i => i.month === state.selectedMonth);
        const totalRev = currentMonthInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
        const collectedRev = currentMonthInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.totalAmount, 0);
        const pendingInvoices = currentMonthInvoices.filter(i => i.status === 'pending');
        const pendingAmount = pendingInvoices.reduce((sum, i) => sum + i.totalAmount, 0);

        document.getElementById('kpi-total-revenue').textContent = formatMoney(totalRev);
        document.getElementById('kpi-collected-amount').textContent = formatMoney(collectedRev);
        document.getElementById('kpi-collected-percent').textContent = totalRev > 0 ? `${Math.round((collectedRev / totalRev) * 100)}% tổng hóa đơn` : '0%';
        document.getElementById('kpi-pending-amount').textContent = formatMoney(pendingAmount);
        document.getElementById('kpi-pending-count').textContent = `${pendingInvoices.length} phòng chưa đóng`;

        // Render Mini Tower Grid on Dashboard (10 floors)
        const miniTowerEl = document.getElementById('dash-mini-tower');
        if (miniTowerEl) {
            miniTowerEl.innerHTML = '';
            for (let floor = 10; floor >= 1; floor--) {
                const floorRooms = state.rooms.filter(r => r.floor === floor);
                const row = document.createElement('div');
                row.className = 'mini-floor-row';
                
                let roomsHTML = floorRooms.map(r => {
                    let statusClass = `status-${r.status}`;
                    let statusText = r.status === 'occupied' ? (r.tenant ? r.tenant.name : 'Đã thuê') : 
                                    r.status === 'vacant' ? 'Phòng Trống' : 
                                    r.status === 'cleaning' ? 'Vệ sinh' : 'Bảo trì';
                    return `
                        <div class="mini-room-card ${statusClass}" data-room-id="${r.number}">
                            <span class="mini-room-num">P.${r.number}</span>
                            <span class="mini-room-tenant">${statusText}</span>
                        </div>
                    `;
                }).join('');

                row.innerHTML = `
                    <span class="mini-floor-label">Tầng ${floor}</span>
                    <div class="mini-rooms-flex">${roomsHTML}</div>
                `;
                miniTowerEl.appendChild(row);
            }
        }

        // Render Incidents list on Dashboard side card
        const dashIncList = document.getElementById('dash-incidents-list');
        if (dashIncList) {
            if (state.incidents.length === 0) {
                dashIncList.innerHTML = `<p class="text-muted text-center">Không có sự cố nào cần xử lý.</p>`;
            } else {
                dashIncList.innerHTML = state.incidents.map(inc => `
                    <div class="mini-floor-row" style="margin-bottom: 8px;">
                        <div style="flex:1;">
                            <strong>Phòng ${inc.roomId}:</strong> ${inc.desc}
                            <div class="text-muted" style="font-size:0.75rem;">Mức độ: ${inc.priority} - ${formatMoney(inc.cost)}</div>
                        </div>
                        <button class="btn btn-sm ${inc.status === 'completed' ? 'btn-success' : 'btn-outline'} btn-toggle-inc-dash" data-inc-id="${inc.id}">
                            ${inc.status === 'completed' ? 'Đã xong' : 'Xử lý'}
                        </button>
                    </div>
                `).join('');
            }
        }

        // Update badges
        document.getElementById('badge-pending-bills').textContent = pendingInvoices.length;
        document.getElementById('badge-pending-bills').classList.toggle('hidden', pendingInvoices.length === 0);

        const openIncidents = state.incidents.filter(i => i.status !== 'completed').length;
        document.getElementById('badge-open-incidents').textContent = openIncidents;
        document.getElementById('badge-open-incidents').classList.toggle('hidden', openIncidents === 0);
    }

    // 2. Render Full 10-Floor Tower Map
    function renderTowerMap() {
        const container = document.getElementById('tower-floors-container');
        if (!container) return;
        container.innerHTML = '';

        for (let floor = 10; floor >= 1; floor--) {
            const floorRooms = state.rooms.filter(r => r.floor === floor);

            const floorBlock = document.createElement('div');
            floorBlock.className = 'floor-block';

            const roomsHTML = floorRooms.map(r => {
                let statusClass = `status-${r.status}`;
                let statusLabel = r.status === 'occupied' ? 'Đã Cho Thuê' :
                                  r.status === 'vacant' ? 'Phòng Trống' :
                                  r.status === 'cleaning' ? 'Chờ Vệ Sinh' : 'Đang Bảo Trì';

                let tenantInfo = r.tenant ? `
                    <p>Khách thuê: <strong>${r.tenant.name}</strong></p>
                    <p>SĐT: ${r.tenant.phone}</p>
                    <p>Giá thuê: ${formatMoney(r.rentPrice)}</p>
                ` : `
                    <p>Giá thuê niêm yết: <strong>${formatMoney(r.rentPrice)}</strong></p>
                    <p class="text-muted">Chưa có hợp đồng thuê</p>
                `;

                return `
                    <div class="room-card-full ${statusClass}" data-room-id="${r.number}">
                        <div class="room-card-header">
                            <span class="room-number-badge"><i class="fa-solid fa-door-open"></i> PHÒNG ${r.number}</span>
                            <span class="room-status-badge ${statusClass}">${statusLabel}</span>
                        </div>
                        <div class="room-card-body">
                            ${tenantInfo}
                        </div>
                    </div>
                `;
            }).join('');

            floorBlock.innerHTML = `
                <div class="floor-tag">
                    <span class="floor-title">TẦNG ${floor}</span>
                    <span class="floor-sub">2 Căn Hộ</span>
                </div>
                <div class="floor-rooms-container">
                    ${roomsHTML}
                </div>
            `;

            container.appendChild(floorBlock);
        }
    }

    // 3. Render Batch Utilities Entry Table (Grouped by Floor 1 to 10 - Compact 4 Columns)
    function renderUtilitiesTable() {
        const tbody = document.getElementById('utilities-tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        for (let floor = 1; floor <= 10; floor++) {
            const floorRooms = state.rooms.filter(r => r.floor === floor).sort((a, b) => a.number.localeCompare(b.number));
            if (floorRooms.length === 0) continue;

            // Add Floor Divider Header Row
            const floorTr = document.createElement('tr');
            floorTr.className = 'floor-divider-row';
            floorTr.innerHTML = `
                <td colspan="4">
                    <div class="floor-divider-content">
                        <i class="fa-solid fa-layer-group"></i>
                        <span>TẦNG ${floor}</span>
                        <small class="text-muted">(Phòng ${floorRooms.map(r => r.number).join(', ')})</small>
                    </div>
                </td>
            `;
            tbody.appendChild(floorTr);

            floorRooms.forEach(room => {
                const tr = document.createElement('tr');
                if (room.status === 'vacant') tr.className = 'row-vacant';

                const elecUsage = Math.max(0, room.currElec - room.prevElec);
                const waterUsage = Math.max(0, room.currWater - room.prevWater);
                const estElec = elecUsage * state.settings.elecPrice;
                const estWater = waterUsage * state.settings.waterPrice;
                const estTotal = estElec + estWater;

                const tenantText = room.tenant ? room.tenant.name : '<span class="badge-vacant">Phòng trống</span>';

                tr.innerHTML = `
                    <td class="room-cell">
                        <div class="room-cell-info">
                            <span class="room-cell-num">P.${room.number}</span>
                            <span class="room-cell-tenant">${tenantText}</span>
                        </div>
                    </td>
                    <td>
                        <div class="meter-group">
                            <input type="number" class="meter-input-sm util-prev-elec" data-room="${room.number}" value="${room.prevElec}" title="Số Điện Cũ">
                            <i class="fa-solid fa-arrow-right-long meter-arrow"></i>
                            <input type="number" class="meter-input-sm util-curr-elec" data-room="${room.number}" value="${room.currElec}" title="Số Điện Mới">
                            <span class="usage-pill pill-elec util-usage-elec">+${elecUsage} kWh</span>
                        </div>
                    </td>
                    <td>
                        <div class="meter-group">
                            <input type="number" class="meter-input-sm util-prev-water" data-room="${room.number}" value="${room.prevWater}" title="Số Nước Cũ">
                            <i class="fa-solid fa-arrow-right-long meter-arrow"></i>
                            <input type="number" class="meter-input-sm util-curr-water" data-room="${room.number}" value="${room.currWater}" title="Số Nước Mới">
                            <span class="usage-pill pill-water util-usage-water">+${waterUsage} m³</span>
                        </div>
                    </td>
                    <td class="text-right">
                        <strong class="text-success price-md util-est-total">${formatMoney(estTotal)}</strong>
                    </td>
                `;

                tbody.appendChild(tr);
            });
        }
    }

    // 4. Render Invoices Grid & Filtering
    function renderInvoices(filter = 'all', searchQuery = '') {
        const container = document.getElementById('invoices-grid-container');
        if (!container) return;
        container.innerHTML = '';

        let filtered = state.invoices.filter(i => i.month === state.selectedMonth);
        if (filter === 'pending') filtered = filtered.filter(i => i.status === 'pending');
        if (filter === 'paid') filtered = filtered.filter(i => i.status === 'paid');

        if (searchQuery.trim() !== '') {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(i => i.roomId.toLowerCase().includes(q) || i.tenantName.toLowerCase().includes(q));
        }

        // Count totals
        const currentMonthInvs = state.invoices.filter(i => i.month === state.selectedMonth);
        document.getElementById('count-all-invoices').textContent = currentMonthInvs.length;
        document.getElementById('count-pending-invoices').textContent = currentMonthInvs.filter(i => i.status === 'pending').length;
        document.getElementById('count-paid-invoices').textContent = currentMonthInvs.filter(i => i.status === 'paid').length;

        if (filtered.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fa-solid fa-file-invoice" style="font-size: 3rem; margin-bottom: 12px;"></i>
                    <p>Chưa có hóa đơn nào phù hợp với bộ lọc trong tháng ${state.selectedMonth}.</p>
                    <button class="btn btn-success" style="margin-top: 12px;" id="btn-empty-gen-invoices">
                        <i class="fa-solid fa-plus"></i> Tạo Hóa Đơn Cho 20 Phòng Ngay
                    </button>
                </div>
            `;
            return;
        }

        filtered.forEach(inv => {
            const card = document.createElement('div');
            card.className = 'invoice-card';

            const statusBadge = inv.status === 'paid' ? 
                `<span class="badge badge-count status-occupied"><i class="fa-solid fa-check"></i> ĐÃ THU</span>` :
                `<span class="badge badge-warning"><i class="fa-solid fa-clock"></i> CHỜ THU</span>`;

            card.innerHTML = `
                <div>
                    <div class="inv-card-header">
                        <span class="inv-room-num">PHÒNG ${inv.roomId}</span>
                        ${statusBadge}
                    </div>
                    <div class="inv-details">
                        <p>Khách hàng: <strong>${inv.tenantName}</strong></p>
                        <p>Kỳ thu: <strong>${inv.month}</strong></p>
                        <p>Tiền nhà: <span>${formatMoney(inv.rentPrice)}</span></p>
                        <p>Tiền điện (${inv.elecUsage} kWh): <span>${formatMoney(inv.elecAmount)}</span></p>
                        <p>Tiền nước (${inv.waterUsage} m³): <span>${formatMoney(inv.waterAmount)}</span></p>
                        <p>Dịch vụ khác: <span>${formatMoney(inv.otherServicesAmount)}</span></p>
                    </div>
                </div>

                <div>
                    <div class="inv-total-row">
                        <span>Tổng Cộng:</span>
                        <strong class="text-success price-lg">${formatMoney(inv.totalAmount)}</strong>
                    </div>

                    <div class="inv-card-actions">
                        <button class="btn btn-sm btn-outline btn-view-inv" data-inv-id="${inv.id}">
                            <i class="fa-solid fa-eye"></i> Xem & QR
                        </button>
                        <button class="btn btn-sm btn-outline btn-copy-zalo-card" data-inv-id="${inv.id}">
                            <i class="fa-solid fa-comment-sms"></i> Copy Zalo
                        </button>
                        ${inv.status === 'pending' ? `
                            <button class="btn btn-sm btn-success btn-mark-paid" data-inv-id="${inv.id}">
                                <i class="fa-solid fa-check"></i> Đã Thu
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // 5. Render Incidents Table
    function renderIncidents() {
        const tbody = document.getElementById('incidents-tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        if (state.incidents.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">Chưa có sự cố bảo trì nào.</td></tr>`;
            return;
        }

        state.incidents.forEach(inc => {
            const tr = document.createElement('tr');
            const prioBadge = inc.priority === 'Urgent' ? `<span class="badge badge-danger">🔴 Khẩn cấp</span>` :
                              inc.priority === 'Normal' ? `<span class="badge badge-warning">🟡 Bình thường</span>` :
                              `<span class="badge badge-count">🔵 Thấp</span>`;

            const statusBtn = inc.status === 'completed' ?
                `<button class="btn btn-sm btn-success btn-toggle-inc" data-inc-id="${inc.id}">Hoàn thành</button>` :
                `<button class="btn btn-sm btn-outline btn-toggle-inc" data-inc-id="${inc.id}">Đang xử lý</button>`;

            tr.innerHTML = `
                <td>${inc.date}</td>
                <td><strong>Phòng ${inc.roomId}</strong></td>
                <td>${prioBadge}</td>
                <td>${inc.desc}</td>
                <td class="text-rose font-weight-bold">${formatMoney(inc.cost)}</td>
                <td>${inc.status === 'completed' ? '<span class="text-success"><i class="fa-solid fa-circle-check"></i> Đã sửa xong</span>' : '<span class="text-amber"><i class="fa-solid fa-clock"></i> Chờ xử lý</span>'}</td>
                <td>
                    ${statusBtn}
                    <button class="btn btn-sm btn-danger btn-del-inc" data-inc-id="${inc.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // 6. Render Financial Reports
    function renderReports() {
        const tbody = document.getElementById('report-tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        const currentInvs = state.invoices.filter(i => i.month === state.selectedMonth);

        let totalRev = 0;
        let actualRev = 0;

        currentInvs.forEach(inv => {
            totalRev += inv.totalAmount;
            if (inv.status === 'paid') actualRev += inv.totalAmount;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>Phòng ${inv.roomId}</strong></td>
                <td>${inv.tenantName}</td>
                <td>${formatMoney(inv.rentPrice)}</td>
                <td>${formatMoney(inv.elecAmount)}</td>
                <td>${formatMoney(inv.waterAmount)}</td>
                <td>${formatMoney(inv.otherServicesAmount)}</td>
                <td><strong class="text-success">${formatMoney(inv.totalAmount)}</strong></td>
                <td>${inv.status === 'paid' ? '<span class="badge status-occupied">Đã Thu</span>' : '<span class="badge badge-warning">Chờ Thu</span>'}</td>
            `;
            tbody.appendChild(tr);
        });

        const totalExp = state.incidents.reduce((sum, inc) => sum + (inc.cost || 0), 0);
        const netProfit = actualRev - totalExp;

        document.getElementById('report-total-rev').textContent = formatMoney(totalRev);
        document.getElementById('report-actual-rev').textContent = formatMoney(actualRev);
        document.getElementById('report-total-exp').textContent = formatMoney(totalExp);
        document.getElementById('report-net-profit').textContent = formatMoney(netProfit);
    }

    // 7. Render Settings Form
    function renderSettings() {
        document.getElementById('set-elec-price').value = state.settings.elecPrice;
        document.getElementById('set-water-price').value = state.settings.waterPrice;
        document.getElementById('set-net-price').value = state.settings.netPrice;
        document.getElementById('set-service-price').value = state.settings.servicePrice;
        document.getElementById('set-motorbike-price').value = state.settings.motorbikePrice;
        document.getElementById('set-car-price').value = state.settings.carPrice;

        document.getElementById('set-bank-name').value = state.settings.bankName;
        document.getElementById('set-bank-acc').value = state.settings.bankAcc;
        document.getElementById('set-bank-owner').value = state.settings.bankOwner;

        const syncKeyEl = document.getElementById('set-sync-key');
        if (syncKeyEl) syncKeyEl.value = state.settings.syncKey || 'toanhathue-2026';

        const syncEnableEl = document.getElementById('set-sync-enabled');
        if (syncEnableEl) syncEnableEl.checked = state.settings.syncEnabled !== false;
    }

    // Populate Month Dropdown Selectors
    function populateMonthSelectors() {
        const select = document.getElementById('current-month-select');
        if (!select) return;
        select.innerHTML = '';

        const months = [];
        for (let i = -3; i <= 3; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
            const mStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            months.push(mStr);
        }

        months.forEach(m => {
            const opt = document.createElement('option');
            opt.value = m;
            opt.textContent = `Tháng ${m}`;
            if (m === state.selectedMonth) opt.selected = true;
            select.appendChild(opt);
        });
    }

    // Overall Render Trigger
    function renderAll() {
        renderDashboard();
        renderTowerMap();
        renderUtilitiesTable();
        renderInvoices();
        renderIncidents();
        renderReports();
        renderSettings();
    }

    // ACTION HANDLERS & MODALS

    // Open Room Detail Modal
    function openRoomModal(roomId) {
        const room = state.rooms.find(r => r.number === roomId);
        if (!room) return;

        document.getElementById('modal-room-title').innerHTML = `<i class="fa-solid fa-door-open"></i> Chi Tiết Căn Hộ ${room.number} (Tầng ${room.floor})`;
        document.getElementById('drawer-room-num').textContent = `Phòng ${room.number} (Tầng ${room.floor})`;
        document.getElementById('drawer-room-status').textContent = room.status === 'occupied' ? 'Đã Cho Thuê' : 
                                                                     room.status === 'vacant' ? 'Phòng Trống' : 
                                                                     room.status === 'cleaning' ? 'Chờ Vệ Sinh' : 'Đang Bảo Trì';
        document.getElementById('drawer-room-price').textContent = formatMoney(room.rentPrice);

        if (room.tenant) {
            document.getElementById('drawer-tenant-name').textContent = room.tenant.name;
            document.getElementById('drawer-tenant-phone').textContent = room.tenant.phone;
            document.getElementById('drawer-tenant-id').textContent = room.tenant.idCard || 'N/A';
            document.getElementById('drawer-start-date').textContent = room.tenant.startDate || 'N/A';
            document.getElementById('drawer-deposit').textContent = formatMoney(room.tenant.deposit);

            const servicesHTML = room.tenant.services.map(s => {
                let label = s === 'net' ? 'Internet WiFi' : s === 'sec' ? 'Phí An Ninh/Thang Máy' : s === 'moto' ? 'Gửi Xe Máy' : 'Gửi Ô Tô';
                return `<span class="tag"><i class="fa-solid fa-check text-success"></i> ${label}</span>`;
            }).join('');
            document.getElementById('drawer-registered-services').innerHTML = servicesHTML;
        } else {
            document.getElementById('drawer-tenant-name').textContent = 'Chưa có khách thuê';
            document.getElementById('drawer-tenant-phone').textContent = '---';
            document.getElementById('drawer-tenant-id').textContent = '---';
            document.getElementById('drawer-start-date').textContent = '---';
            document.getElementById('drawer-deposit').textContent = '0 đ';
            document.getElementById('drawer-registered-services').innerHTML = '<span class="text-muted">Không có dịch vụ</span>';
        }

        // Fill Checkin Form with room data
        document.getElementById('checkin-room-id').value = room.number;
        if (room.tenant) {
            document.getElementById('checkin-tenant-name').value = room.tenant.name;
            document.getElementById('checkin-tenant-phone').value = room.tenant.phone;
            document.getElementById('checkin-tenant-id').value = room.tenant.idCard || '';
            document.getElementById('checkin-rent-price').value = room.rentPrice;
            document.getElementById('checkin-start-date').value = room.tenant.startDate || '';
            document.getElementById('checkin-deposit').value = room.tenant.deposit;
        } else {
            document.getElementById('checkin-tenant-name').value = '';
            document.getElementById('checkin-tenant-phone').value = '';
            document.getElementById('checkin-tenant-id').value = '';
            document.getElementById('checkin-rent-price').value = room.rentPrice;
            document.getElementById('checkin-start-date').value = new Date().toISOString().split('T')[0];
            document.getElementById('checkin-deposit').value = room.rentPrice;
        }
        document.getElementById('checkin-init-elec').value = room.prevElec;
        document.getElementById('checkin-init-water').value = room.prevWater;

        // Render Invoice History for this room
        const roomInvs = state.invoices.filter(i => i.roomId === room.number);
        const histTbody = document.getElementById('drawer-invoice-history-tbody');
        if (histTbody) {
            if (roomInvs.length === 0) {
                histTbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Chưa có lịch sử hóa đơn.</td></tr>`;
            } else {
                histTbody.innerHTML = roomInvs.map(i => `
                    <tr>
                        <td>Tháng ${i.month}</td>
                        <td><strong>${formatMoney(i.totalAmount)}</strong></td>
                        <td>${i.status === 'paid' ? '<span class="text-success">Đã thu</span>' : '<span class="text-amber">Chờ thu</span>'}</td>
                        <td>${i.paidDate || '---'}</td>
                    </tr>
                `).join('');
            }
        }

        // Show modal backdrop
        document.getElementById('modal-room-detail').classList.add('active');
    }

    // Open Invoice & VietQR Preview Modal
    function openInvoiceModal(invId) {
        const inv = state.invoices.find(i => i.id === invId);
        if (!inv) return;

        document.getElementById('inv-modal-number').textContent = `HÓA ĐƠN #${inv.id}`;
        document.getElementById('inv-modal-date').textContent = `Ngày lập: ${inv.createdDate}`;
        document.getElementById('inv-modal-room').textContent = `Phòng ${inv.roomId}`;
        document.getElementById('inv-modal-tenant').textContent = inv.tenantName;
        document.getElementById('inv-modal-period').textContent = `Tháng ${inv.month}`;

        const tbody = document.getElementById('inv-modal-table-body');
        tbody.innerHTML = `
            <tr>
                <td>Tiền thuê căn hộ</td>
                <td>1 Tháng</td>
                <td>${formatMoney(inv.rentPrice)}</td>
                <td class="text-right">${formatMoney(inv.rentPrice)}</td>
            </tr>
            <tr>
                <td>Chỉ số Điện tiêu thụ</td>
                <td>${inv.elecUsage} kWh</td>
                <td>${formatMoney(state.settings.elecPrice)}/kWh</td>
                <td class="text-right">${formatMoney(inv.elecAmount)}</td>
            </tr>
            <tr>
                <td>Chỉ số Nước tiêu thụ</td>
                <td>${inv.waterUsage} m³</td>
                <td>${formatMoney(state.settings.waterPrice)}/m³</td>
                <td class="text-right">${formatMoney(inv.waterAmount)}</td>
            </tr>
            <tr>
                <td>Phí Internet, An ninh & Xe</td>
                <td>Gói Dịch Vụ</td>
                <td>---</td>
                <td class="text-right">${formatMoney(inv.otherServicesAmount)}</td>
            </tr>
        `;

        document.getElementById('inv-modal-grand-total').textContent = formatMoney(inv.totalAmount);

        // Generate VietQR Image Link
        // VietQR API format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-compact2.png?amount=<AMOUNT>&addInfo=<MEMO>&accountName=<NAME>
        const memo = `P${inv.roomId} THANG${inv.month.replace('/', '')}`;
        const qrUrl = `https://img.vietqr.io/image/${state.settings.bankName}-${state.settings.bankAcc}-compact2.png?amount=${inv.totalAmount}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(state.settings.bankOwner)}`;
        
        document.getElementById('inv-modal-qr-img').src = qrUrl;
        document.getElementById('inv-bank-name').textContent = state.settings.bankName;
        document.getElementById('inv-bank-acc').textContent = state.settings.bankAcc;
        document.getElementById('inv-bank-owner').textContent = state.settings.bankOwner;
        document.getElementById('inv-bank-memo').textContent = memo;

        // Store invId on modal for quick actions
        document.getElementById('modal-invoice-view').dataset.invId = inv.id;

        document.getElementById('modal-invoice-view').classList.add('active');
    }

    // Generate and Copy Zalo Message
    function copyZaloNotice(invId) {
        const inv = state.invoices.find(i => i.id === invId);
        if (!inv) return;

        const memo = `P${inv.roomId} THANG${inv.month.replace('/', '')}`;

        const msg = `[LUXAPART TOWER] THÔNG BÁO TIỀN NHÀ THÁNG ${inv.month}
----------------------------------
Kính gửi Quý khách: ${inv.tenantName} (Phòng ${inv.roomId})

Chi tiết các khoản phí tháng ${inv.month}:
• Tiền thuê phòng: ${formatMoney(inv.rentPrice)}
• Tiền điện (${inv.elecUsage} kWh x ${formatMoney(state.settings.elecPrice)}): ${formatMoney(inv.elecAmount)}
• Tiền nước (${inv.waterUsage} m³ x ${formatMoney(state.settings.waterPrice)}): ${formatMoney(inv.waterAmount)}
• Phí Dịch vụ & Internet: ${formatMoney(inv.otherServicesAmount)}
----------------------------------
=> TỔNG CỘNG THANH TOÁN: ${formatMoney(inv.totalAmount)}

THÔNG TIN CHUYỂN KHOẢN:
• Ngân hàng: ${state.settings.bankName}
• Số tài khoản: ${state.settings.bankAcc}
• Chủ tài khoản: ${state.settings.bankOwner}
• Nội dung chuyển khoản: ${memo}

Xin chân thành cảm ơn Quý khách!`;

        navigator.clipboard.writeText(msg).then(() => {
            showToast(`Đã sao chép tin nhắn Zalo cho Phòng ${inv.roomId}!`, 'success');
        }).catch(err => {
            console.error('Failed to copy', err);
            showToast('Không thể tự động sao chép. Vui lòng thử lại.', 'error');
        });
    }

    // Auto Generate Monthly Invoices for all occupied rooms
    function generateMonthlyInvoices() {
        const occupiedRooms = state.rooms.filter(r => r.status === 'occupied');
        if (occupiedRooms.length === 0) {
            showToast('Không có phòng nào đang ở trạng thái Cho thuê để lập hóa đơn.', 'warning');
            return;
        }

        let newCount = 0;
        occupiedRooms.forEach(room => {
            const invId = `INV-${room.number}-${state.selectedMonth.replace('/', '')}`;
            let existing = state.invoices.find(i => i.id === invId);

            const elecUsage = Math.max(0, room.currElec - room.prevElec);
            const waterUsage = Math.max(0, room.currWater - room.prevWater);
            const elecAmount = elecUsage * state.settings.elecPrice;
            const waterAmount = waterUsage * state.settings.waterPrice;
            
            const netAmount = (room.tenant && room.tenant.services.includes('net')) ? state.settings.netPrice : 0;
            const secAmount = (room.tenant && room.tenant.services.includes('sec')) ? state.settings.servicePrice : 0;
            const motoAmount = (room.tenant && room.tenant.services.includes('moto')) ? state.settings.motorbikePrice : 0;
            const carAmount = (room.tenant && room.tenant.services.includes('car')) ? state.settings.carPrice : 0;
            const otherAmount = netAmount + secAmount + motoAmount + carAmount;

            const total = room.rentPrice + elecAmount + waterAmount + otherAmount;

            if (!existing) {
                state.invoices.push({
                    id: invId,
                    roomId: room.number,
                    tenantName: room.tenant ? room.tenant.name : 'Khách',
                    month: state.selectedMonth,
                    createdDate: new Date().toLocaleDateString('vi-VN'),
                    rentPrice: room.rentPrice,
                    elecUsage: elecUsage,
                    elecAmount: elecAmount,
                    waterUsage: waterUsage,
                    waterAmount: waterAmount,
                    otherServicesAmount: otherAmount,
                    totalAmount: total,
                    status: 'pending',
                    paidDate: null
                });
                newCount++;
            }
        });

        saveState();
        renderAll();
        showToast(`Đã tự động khởi tạo/cập nhật hóa đơn tháng ${state.selectedMonth} cho ${occupiedRooms.length} phòng!`, 'success');
    }

    // EVENT LISTENERS BINDING
    function bindEvents() {
        // Mobile Hamburger Drawer Controls
        const toggleMobileBtn = document.getElementById('btn-toggle-mobile-menu');
        const closeMobileBtn = document.getElementById('btn-close-mobile-menu');
        const sidebarOverlay = document.getElementById('sidebar-overlay');
        const sidebar = document.getElementById('app-sidebar');

        const closeMobileDrawer = () => {
            if (sidebar) sidebar.classList.remove('mobile-open');
            if (sidebarOverlay) sidebarOverlay.classList.remove('active');
        };

        if (toggleMobileBtn) {
            toggleMobileBtn.addEventListener('click', () => {
                if (sidebar) sidebar.classList.add('mobile-open');
                if (sidebarOverlay) sidebarOverlay.classList.add('active');
            });
        }

        if (closeMobileBtn) closeMobileBtn.addEventListener('click', closeMobileDrawer);
        if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeMobileDrawer);

        // Sidebar Navigation SPA view toggling
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                document.querySelectorAll('.mobile-nav-item').forEach(i => i.classList.remove('active'));
                document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));

                item.classList.add('active');
                const targetId = item.dataset.target;
                const matchingMobileItem = document.querySelector(`.mobile-nav-item[data-target="${targetId}"]`);
                if (matchingMobileItem) matchingMobileItem.classList.add('active');

                const targetView = document.getElementById(targetId);
                if (targetView) targetView.classList.add('active');

                closeMobileDrawer();
            });
        });

        // Mobile Bottom Nav items navigation
        document.querySelectorAll('.mobile-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.dataset.target;
                
                document.querySelectorAll('.mobile-nav-item').forEach(i => i.classList.remove('active'));
                document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));

                item.classList.add('active');
                const matchingMenuItem = document.querySelector(`.menu-item[data-target="${targetId}"]`);
                if (matchingMenuItem) matchingMenuItem.classList.add('active');

                const targetView = document.getElementById(targetId);
                if (targetView) targetView.classList.add('active');

                closeMobileDrawer();
            });
        });

        // Theme Switcher (Desktop & Mobile)
        const toggleTheme = () => {
            const isDark = document.body.classList.contains('dark-theme');
            if (isDark) {
                document.body.classList.remove('dark-theme');
                document.body.classList.add('light-theme');
                document.getElementById('theme-text').textContent = 'Giao diện Sáng';
                
                const mobileThemeBtn = document.getElementById('btn-toggle-theme-mobile');
                if (mobileThemeBtn) mobileThemeBtn.innerHTML = '<i class="fa-solid fa-sun text-amber"></i>';

                state.theme = 'light';
            } else {
                document.body.classList.remove('light-theme');
                document.body.classList.add('dark-theme');
                document.getElementById('theme-text').textContent = 'Giao diện Tối';

                const mobileThemeBtn = document.getElementById('btn-toggle-theme-mobile');
                if (mobileThemeBtn) mobileThemeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';

                state.theme = 'dark';
            }
            saveState();
        };

        const desktopThemeBtn = document.getElementById('btn-toggle-theme');
        if (desktopThemeBtn) desktopThemeBtn.addEventListener('click', toggleTheme);

        const mobileThemeBtn = document.getElementById('btn-toggle-theme-mobile');
        if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', toggleTheme);

        // Apply initial theme state to mobile button
        if (state.theme === 'light') {
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
            document.getElementById('theme-text').textContent = 'Giao diện Sáng';
            if (mobileThemeBtn) mobileThemeBtn.innerHTML = '<i class="fa-solid fa-sun text-amber"></i>';
        }

        // Month Selection
        document.getElementById('current-month-select').addEventListener('change', (e) => {
            state.selectedMonth = e.target.value;
            saveState();
            renderAll();
            showToast(`Đã đổi kỳ xem dữ liệu sang Tháng ${state.selectedMonth}`, 'info');
        });

        // Click Room Card on Tower Map or Mini Tower
        document.addEventListener('click', (e) => {
            const roomCard = e.target.closest('[data-room-id]');
            if (roomCard && !e.target.closest('button')) {
                const roomId = roomCard.dataset.roomId;
                openRoomModal(roomId);
            }
        });

        // Tab buttons in Room Drawer Modal
        document.querySelectorAll('.room-drawer-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.room-drawer-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('#modal-room-detail .tab-content').forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                const tabId = btn.dataset.tab;
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Modal Close Buttons
        document.querySelectorAll('.modal-close, [data-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
            });
        });

        // Checkin Form Submit
        document.getElementById('form-checkin').addEventListener('submit', (e) => {
            e.preventDefault();
            const roomId = document.getElementById('checkin-room-id').value;
            const room = state.rooms.find(r => r.number === roomId);
            if (!room) return;

            const name = document.getElementById('checkin-tenant-name').value.trim();
            const phone = document.getElementById('checkin-tenant-phone').value.trim();
            const idCard = document.getElementById('checkin-tenant-id').value.trim();
            const rentPrice = parseFloat(document.getElementById('checkin-rent-price').value) || room.rentPrice;
            const startDate = document.getElementById('checkin-start-date').value;
            const deposit = parseFloat(document.getElementById('checkin-deposit').value) || rentPrice;

            const services = [];
            if (document.getElementById('checkin-service-net').checked) services.push('net');
            if (document.getElementById('checkin-service-sec').checked) services.push('sec');
            if (document.getElementById('checkin-service-moto').checked) services.push('moto');
            if (document.getElementById('checkin-service-car').checked) services.push('car');

            room.status = 'occupied';
            room.rentPrice = rentPrice;
            room.tenant = {
                name, phone, idCard, startDate, deposit, services
            };

            const initElec = parseInt(document.getElementById('checkin-init-elec').value) || 0;
            const initWater = parseInt(document.getElementById('checkin-init-water').value) || 0;
            room.prevElec = initElec;
            room.currElec = initElec;
            room.prevWater = initWater;
            room.currWater = initWater;

            saveState();
            renderAll();
            document.getElementById('modal-room-detail').classList.remove('active');
            showToast(`Đã làm hợp đồng nhận phòng thành công cho Phòng ${roomId}!`, 'success');
        });

        // Room Checkout / Liquidation
        document.getElementById('btn-drawer-checkout').addEventListener('click', () => {
            const roomId = document.getElementById('checkin-room-id').value;
            const room = state.rooms.find(r => r.number === roomId);
            if (!room || !room.tenant) return;

            if (confirm(`Bạn có chắc chắn muốn làm thủ tục trả phòng cho Phòng ${roomId} (Khách: ${room.tenant.name})?`)) {
                room.status = 'cleaning';
                room.tenant = null;
                saveState();
                renderAll();
                document.getElementById('modal-room-detail').classList.remove('active');
                showToast(`Phòng ${roomId} đã làm thủ tục trả phòng & chuyển sang trạng thái Chờ Vệ Sinh!`, 'info');
            }
        });

        // Quick Invoice from Drawer
        document.getElementById('btn-drawer-quick-invoice').addEventListener('click', () => {
            const roomId = document.getElementById('checkin-room-id').value;
            document.getElementById('modal-room-detail').classList.remove('active');
            
            let inv = state.invoices.find(i => i.roomId === roomId && i.month === state.selectedMonth);
            if (!inv) {
                generateMonthlyInvoices();
                inv = state.invoices.find(i => i.roomId === roomId && i.month === state.selectedMonth);
            }
            if (inv) openInvoiceModal(inv.id);
        });

        // Batch Utilities inputs realtime usage calculation
        document.getElementById('utilities-tbody').addEventListener('input', (e) => {
            if (e.target.classList.contains('meter-input-sm') || e.target.classList.contains('meter-input')) {
                const roomId = e.target.dataset.room;
                const tr = e.target.closest('tr');
                const room = state.rooms.find(r => r.number === roomId);
                if (!room || !tr) return;

                const pElec = parseInt(tr.querySelector('.util-prev-elec').value) || 0;
                const cElec = parseInt(tr.querySelector('.util-curr-elec').value) || 0;
                const pWater = parseInt(tr.querySelector('.util-prev-water').value) || 0;
                const cWater = parseInt(tr.querySelector('.util-curr-water').value) || 0;

                const uElec = Math.max(0, cElec - pElec);
                const uWater = Math.max(0, cWater - pWater);

                const elecPill = tr.querySelector('.util-usage-elec');
                if (elecPill) elecPill.textContent = `+${uElec} kWh`;

                const waterPill = tr.querySelector('.util-usage-water');
                if (waterPill) waterPill.textContent = `+${uWater} m³`;

                const estTotal = (uElec * state.settings.elecPrice) + (uWater * state.settings.waterPrice);
                const totalEl = tr.querySelector('.util-est-total');
                if (totalEl) totalEl.textContent = formatMoney(estTotal);
            }
        });

        // Save All Utilities Button
        document.getElementById('btn-save-all-utilities').addEventListener('click', () => {
            const rows = document.querySelectorAll('#utilities-tbody tr');
            rows.forEach(tr => {
                const prevElecEl = tr.querySelector('.util-prev-elec');
                if (!prevElecEl) return;
                const roomId = prevElecEl.dataset.room;
                const room = state.rooms.find(r => r.number === roomId);
                if (room) {
                    room.prevElec = parseInt(tr.querySelector('.util-prev-elec').value) || 0;
                    room.currElec = parseInt(tr.querySelector('.util-curr-elec').value) || 0;
                    room.prevWater = parseInt(tr.querySelector('.util-prev-water').value) || 0;
                    room.currWater = parseInt(tr.querySelector('.util-curr-water').value) || 0;
                }
            });

            saveState();
            renderAll();
            showToast('Đã lưu tất cả chỉ số điện nước cho 20 phòng thành công!', 'success');
        });

        // Sync previous month meters button
        document.getElementById('btn-copy-prev-meters').addEventListener('click', () => {
            state.rooms.forEach(r => {
                r.prevElec = r.currElec;
                r.prevWater = r.currWater;
            });
            saveState();
            renderUtilitiesTable();
            showToast('Đã chuyển chỉ số mới tháng trước làm chỉ số cũ tháng này!', 'info');
        });

        // Invoice Actions in Grid & Modals
        document.addEventListener('click', (e) => {
            // View & QR
            const viewBtn = e.target.closest('.btn-view-inv');
            if (viewBtn) {
                openInvoiceModal(viewBtn.dataset.invId);
            }

            // Copy Zalo from Card
            const zaloBtn = e.target.closest('.btn-copy-zalo-card');
            if (zaloBtn) {
                copyZaloNotice(zaloBtn.dataset.invId);
            }

            // Mark Paid
            const paidBtn = e.target.closest('.btn-mark-paid');
            if (paidBtn) {
                const invId = paidBtn.dataset.invId;
                const inv = state.invoices.find(i => i.id === invId);
                if (inv) {
                    inv.status = 'paid';
                    inv.paidDate = new Date().toLocaleDateString('vi-VN');
                    saveState();
                    renderAll();
                    showToast(`Đã xác nhận thanh toán cho Hóa đơn #${invId}!`, 'success');
                }
            }
        });

        // Copy Zalo from Modal
        document.getElementById('btn-copy-zalo-msg').addEventListener('click', () => {
            const invId = document.getElementById('modal-invoice-view').dataset.invId;
            if (invId) copyZaloNotice(invId);
        });

        // Mark Paid from Modal
        document.getElementById('btn-mark-paid-modal').addEventListener('click', () => {
            const invId = document.getElementById('modal-invoice-view').dataset.invId;
            const inv = state.invoices.find(i => i.id === invId);
            if (inv) {
                inv.status = 'paid';
                inv.paidDate = new Date().toLocaleDateString('vi-VN');
                saveState();
                renderAll();
                document.getElementById('modal-invoice-view').classList.remove('active');
                showToast(`Đã xác nhận thanh toán cho Hóa đơn #${invId}!`, 'success');
            }
        });

        // Print Invoice
        document.getElementById('btn-print-invoice').addEventListener('click', () => {
            window.print();
        });

        // Generate All Invoices Buttons
        document.getElementById('btn-generate-all-bills').addEventListener('click', generateMonthlyInvoices);
        document.getElementById('btn-generate-invoices-view').addEventListener('click', generateMonthlyInvoices);
        document.addEventListener('click', (e) => {
            if (e.target.id === 'btn-empty-gen-invoices') generateMonthlyInvoices();
        });

        // Invoice Filter Buttons
        document.querySelectorAll('.invoices-filter-bar .filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.invoices-filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const searchQ = document.getElementById('search-invoice-input').value;
                renderInvoices(btn.dataset.filter, searchQ);
            });
        });

        // Invoice Search Input
        document.getElementById('search-invoice-input').addEventListener('input', (e) => {
            const activeFilter = document.querySelector('.invoices-filter-bar .filter-btn.active').dataset.filter;
            renderInvoices(activeFilter, e.target.value);
        });

        // Incident Desk Actions
        document.getElementById('btn-open-incident-modal').addEventListener('click', () => {
            const select = document.getElementById('inc-room-select');
            select.innerHTML = '<option value="Building">🏢 Tòa nhà chung (Khu vực công cộng)</option>';
            state.rooms.forEach(r => {
                select.innerHTML += `<option value="${r.number}">Phòng ${r.number} (Tầng ${r.floor})</option>`;
            });
            document.getElementById('modal-add-incident').classList.add('active');
        });

        document.getElementById('btn-dash-add-incident').addEventListener('click', () => {
            document.getElementById('btn-open-incident-modal').click();
        });

        document.getElementById('form-add-incident').addEventListener('submit', (e) => {
            e.preventDefault();
            const roomId = document.getElementById('inc-room-select').value;
            const priority = document.getElementById('inc-priority').value;
            const desc = document.getElementById('inc-desc').value.trim();
            const cost = parseFloat(document.getElementById('inc-cost').value) || 0;

            state.incidents.unshift({
                id: `INC-${Math.floor(100 + Math.random() * 900)}`,
                date: new Date().toLocaleDateString('vi-VN'),
                roomId: roomId,
                priority: priority,
                desc: desc,
                cost: cost,
                status: 'pending'
            });

            saveState();
            renderAll();
            document.getElementById('modal-add-incident').classList.remove('active');
            showToast('Đã thêm sự cố sửa chữa mới thành công!', 'success');
        });

        // Toggle incident completed
        document.addEventListener('click', (e) => {
            const incBtn = e.target.closest('.btn-toggle-inc, .btn-toggle-inc-dash');
            if (incBtn) {
                const incId = incBtn.dataset.incId;
                const inc = state.incidents.find(i => i.id === incId);
                if (inc) {
                    inc.status = inc.status === 'completed' ? 'pending' : 'completed';
                    saveState();
                    renderAll();
                    showToast(`Cập nhật trạng thái sự cố #${incId}`, 'info');
                }
            }

            const delIncBtn = e.target.closest('.btn-del-inc');
            if (delIncBtn) {
                const incId = delIncBtn.dataset.incId;
                state.incidents = state.incidents.filter(i => i.id !== incId);
                saveState();
                renderAll();
                showToast(`Đã xóa thông tin sự cố #${incId}`, 'info');
            }
        });

        // Settings Form Submit
        document.getElementById('settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            state.settings.elecPrice = parseFloat(document.getElementById('set-elec-price').value) || 4000;
            state.settings.waterPrice = parseFloat(document.getElementById('set-water-price').value) || 30000;
            state.settings.netPrice = parseFloat(document.getElementById('set-net-price').value) || 100000;
            state.settings.servicePrice = parseFloat(document.getElementById('set-service-price').value) || 150000;
            state.settings.motorbikePrice = parseFloat(document.getElementById('set-motorbike-price').value) || 100000;
            state.settings.carPrice = parseFloat(document.getElementById('set-car-price').value) || 1200000;

            state.settings.bankName = document.getElementById('set-bank-name').value;
            state.settings.bankAcc = document.getElementById('set-bank-acc').value.trim();
            state.settings.bankOwner = document.getElementById('set-bank-owner').value.trim();

            saveState();
            renderAll();
            showToast('Đã lưu cài đặt đơn giá & thông tin ngân hàng thành công!', 'success');
        });

        // Export JSON Backup
        const exportJSON = () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `LuxApart_Backup_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            showToast('Đã tải file sao lưu dữ liệu (.json) thành công!', 'success');
        };

        document.getElementById('btn-export-json').addEventListener('click', exportJSON);
        document.getElementById('btn-export-backup-dash').addEventListener('click', exportJSON);
        document.getElementById('shortcut-backup').addEventListener('click', exportJSON);

        // Import JSON Backup
        document.getElementById('btn-trigger-import').addEventListener('click', () => {
            document.getElementById('import-json-file').click();
        });

        document.getElementById('import-json-file').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedState = JSON.parse(event.target.result);
                    if (importedState && importedState.rooms && Array.isArray(importedState.rooms)) {
                        state = importedState;
                        saveState();
                        renderAll();
                        showToast('Phục hồi dữ liệu từ file sao lưu thành công!', 'success');
                    } else {
                        showToast('File backup không đúng định dạng LuxApart.', 'error');
                    }
                } catch (err) {
                    showToast('Lỗi đọc file JSON backup!', 'error');
                }
            };
            reader.readAsText(file);
        });

        // Reset to Demo Data
        document.getElementById('btn-reset-demo').addEventListener('click', () => {
            if (confirm('Bạn có chắc chắn muốn đặt lại dữ liệu mẫu 20 phòng không? Tất cả thay đổi của bạn sẽ được làm mới.')) {
                resetToDefaults();
                renderAll();
                showToast('Đã khởi tạo lại dữ liệu mẫu 20 phòng thành công!', 'info');
            }
        });

        // Global Search Bar
        document.getElementById('global-search').addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase().trim();
            if (!q) {
                renderAll();
                return;
            }

            // If user searches room number e.g. 501, highlight or filter
            const matchedRoom = state.rooms.find(r => r.number.toLowerCase() === q);
            if (matchedRoom) {
                openRoomModal(matchedRoom.number);
            }
        });

        // Shortcuts
        document.getElementById('shortcut-utilities').addEventListener('click', () => {
            document.querySelector('[data-target="view-utilities"]').click();
        });
        document.getElementById('shortcut-invoices').addEventListener('click', () => {
            document.querySelector('[data-target="view-invoices"]').click();
        });
        document.getElementById('shortcut-report').addEventListener('click', () => {
            document.querySelector('[data-target="view-reports"]').click();
        });
        document.getElementById('btn-quick-add-tenant').addEventListener('click', () => {
            // Find first vacant room
            const vacantRoom = state.rooms.find(r => r.status === 'vacant');
            if (vacantRoom) {
                openRoomModal(vacantRoom.number);
                // Switch to checkin tab
                document.querySelector('.room-drawer-tabs [data-tab="tab-room-checkin"]').click();
            } else {
                showToast('Tất cả 20 phòng hiện đã có người thuê!', 'info');
            }
        });
        // Cloud Sync Form Submit
        const cloudForm = document.getElementById('cloud-sync-form');
        if (cloudForm) {
            cloudForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const key = document.getElementById('set-sync-key').value.trim() || 'toanhathue-2026';
                const enabled = document.getElementById('set-sync-enabled').checked;

                state.settings.syncKey = key;
                state.settings.syncEnabled = enabled;

                saveState();
                if (enabled) {
                    pushToCloud();
                    showToast(`Đã lưu Mã Sync Key: [${key}] & bật đồng bộ Cloud tự động!`, 'success');
                } else {
                    updateCloudStatusUI('offline', 'Cloud: Tắt Đồng Bộ');
                    showToast('Đã tắt đồng bộ Cloud.', 'info');
                }
            });
        }

        // Force Pull Cloud button
        const forcePullBtn = document.getElementById('btn-force-pull-cloud');
        if (forcePullBtn) {
            forcePullBtn.addEventListener('click', () => {
                pullFromCloud(true);
            });
        }

        // Top Cloud Status Pill click
        const topCloudPill = document.getElementById('top-cloud-status');
        if (topCloudPill) {
            topCloudPill.addEventListener('click', () => {
                pullFromCloud(true);
            });
        }

        document.getElementById('btn-print-financial-report').addEventListener('click', () => {
            window.print();
        });
    }

    // INITIALIZATION ENTRY POINT
    window.addEventListener('DOMContentLoaded', () => {
        loadState();
        populateMonthSelectors();
        renderAll();
        bindEvents();

        // Initial Cloud Sync Pull
        if (state.settings && state.settings.syncEnabled) {
            pullFromCloud(false);
        }

        // Poll Cloud every 4 seconds for instant cross-device updates
        setInterval(() => {
            if (state.settings && state.settings.syncEnabled) {
                pullFromCloud(false);
            }
        }, 4000);
    });
})();
