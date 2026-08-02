/**
 * ABSENSI KELAS X RPL
 * Sidebar & Header Component
 * Digunakan di semua halaman untuk konsistensi navigasi
 */

(function() {
    // Dapatkan halaman aktif berdasarkan URL
    const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';

    const menuItems = [
        { href: 'dashboard.html', label: 'Dashboard', icon: '📊', page: 'dashboard.html' },
        { href: 'absensi.html', label: 'Absensi', icon: '✅', page: 'absensi.html' },
        { href: 'siswa.html', label: 'Data Siswa', icon: '👨‍🎓', page: 'siswa.html' },
        { href: 'rekap-bulanan.html', label: 'Rekap Bulanan', icon: '📅', page: 'rekap-bulanan.html' },
        { href: 'rekap-semester.html', label: 'Rekap Semester', icon: '📆', page: 'rekap-semester.html' },
        { href: 'jadwal.html', label: 'Jadwal Absensi', icon: '⏰', page: 'jadwal.html' },
        { href: 'pengaturan.html', label: 'Pengaturan', icon: '⚙️', page: 'pengaturan.html' },
    ];

    function renderSidebar() {
        const sidebarHTML = `
            <div class="sidebar-overlay" id="sidebarOverlay"></div>
            <aside class="sidebar" id="sidebar">
                <div class="sidebar-header">
                    <div class="sidebar-logo">📋</div>
                    <div class="sidebar-title">ABSENSI<br>KELAS X RPL</div>
                </div>
                <nav class="sidebar-nav">
                    ${menuItems.map(item => {
                        const isActive = currentPath === item.page ? ' active' : '';
                        return `<a href="${item.href}" class="${isActive}">
                            <span class="nav-icon">${item.icon}</span> ${item.label}
                        </a>`;
                    }).join('')}
                </nav>
                <div class="sidebar-footer">
                    <a href="#" id="logoutButton" style="display:flex;align-items:center;gap:0.75rem;padding:0.65rem 0.85rem;border-radius:8px;color:#94a3b8;font-size:0.9rem;text-decoration:none;transition:all 0.2s;" 
                       onmouseover="this.style.background='rgba(255,255,255,0.06)';this.style.color='white';" 
                       onmouseout="this.style.background='transparent';this.style.color='#94a3b8';">
                        <span>🚪</span> Logout
                    </a>
                </div>
            </aside>
        `;
        document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
    }

    function renderHeader(pageTitle) {
        const headerHTML = `
            <header class="header" id="header">
                <div class="header-left">
                    <button class="menu-toggle" id="menuToggle" aria-label="Toggle menu">
                        <span class="toggle-icon">☰</span>
                    </button>
                    <h2 class="page-title">${pageTitle || 'Dashboard'}</h2>
                </div>
                <div class="header-right">
                    <span style="font-size:0.85rem;color:#64748B;">📅 <span id="currentDate">-</span></span>
                    <span style="font-size:1.2rem;cursor:pointer;" title="Notifikasi">🔔</span>
                    <div style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;" title="Admin">
                        <div style="width:34px;height:34px;border-radius:50%;background:#2563EB;color:white;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.85rem;">A</div>
                        <span class="user-name" style="font-weight:500;font-size:0.9rem;">Admin</span>
                    </div>
                </div>
            </header>
        `;
        document.body.insertAdjacentHTML('afterbegin', headerHTML);
    }

    function setupEvents() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const logoutBtn = document.getElementById('logoutButton');
        const toggleIcon = menuToggle ? menuToggle.querySelector('.toggle-icon') : null;

        function openSidebar() {
            sidebar.classList.remove('collapsed');
            sidebar.classList.add('open');
            if (sidebarOverlay) sidebarOverlay.classList.add('active');
            if (toggleIcon) toggleIcon.textContent = '☰';
        }

        function closeSidebar() {
            sidebar.classList.remove('open');
            if (sidebarOverlay) sidebarOverlay.classList.remove('active');
        }

        function toggleSidebar() {
            if (window.innerWidth <= 1024) {
                if (sidebar.classList.contains('open')) {
                    closeSidebar();
                } else {
                    openSidebar();
                }
            } else {
                sidebar.classList.toggle('collapsed');
                if (sidebar.classList.contains('collapsed')) {
                    if (toggleIcon) toggleIcon.textContent = '☰';
                } else {
                    if (toggleIcon) toggleIcon.textContent = '✕';
                }
            }
        }

        if (menuToggle) {
            menuToggle.addEventListener('click', toggleSidebar);
        }

        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', closeSidebar);
        }

        // Logout dengan Auth.logout() dan redirect ke login?logout=1
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async function(e) {
                e.preventDefault();
                if (confirm('Apakah Anda yakin ingin keluar?')) {
                    await Auth.logout();
                    window.location.href = 'login.html?logout=1';
                }
            });
        }

        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (sidebar && !sidebar.contains(e.target) && menuToggle && !menuToggle.contains(e.target) && sidebarOverlay && !sidebarOverlay.contains(e.target)) {
                    closeSidebar();
                }
            }
        });

        function updateToggleIcon() {
            if (!toggleIcon) return;
            if (window.innerWidth <= 1024) {
                toggleIcon.textContent = '☰';
            } else {
                toggleIcon.textContent = sidebar.classList.contains('collapsed') ? '☰' : '✕';
            }
        }

        window.addEventListener('resize', function() {
            if (window.innerWidth > 1024) {
                sidebar.classList.remove('open');
                if (sidebarOverlay) sidebarOverlay.classList.remove('active');
            }
            updateToggleIcon();
        });

        const currentDateEl = document.getElementById('currentDate');
        if (currentDateEl) {
            const now = new Date();
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            currentDateEl.textContent = now.toLocaleDateString('id-ID', options);
        }

        updateToggleIcon();
    }

    window.initSidebar = function(pageTitle) {
        renderSidebar();
        renderHeader(pageTitle);
        setupEvents();
    };
})();