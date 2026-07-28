// UI Interactions, Toasts, Sections swapping, Tables, and Charts
const UI = {
    toastContainer: null,

    init() {
        // Create toast container dynamically if not present
        if (!document.querySelector('.toast-container')) {
            this.toastContainer = document.createElement('div');
            this.toastContainer.className = 'toast-container';
            document.body.appendChild(this.toastContainer);
        } else {
            this.toastContainer = document.querySelector('.toast-container');
        }
    },

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast-msg ${type}`;
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';

        toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
        this.toastContainer.appendChild(toast);

        // Slide in
        setTimeout(() => toast.classList.add('show'), 50);

        // Slide out and remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => modal.classList.add('active'), 50);
        }
    },

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.style.display = 'none', 300);
        }
    },

    // Swaps SPA active view
    switchSection(sectionId) {
        if (!sectionId || !document.getElementById(sectionId)) {
            sectionId = 'home';
        }

        const sections = document.querySelectorAll('.page-section');
        const navItems = document.querySelectorAll('.nav-item');

        sections.forEach(s => {
            if (s.id === sectionId) {
                s.classList.add('active');
                s.classList.add('fade-in');
            } else {
                s.classList.remove('active');
                s.classList.remove('fade-in');
            }
        });

        navItems.forEach(item => {
            const link = item.querySelector('a');
            if (link && link.getAttribute('href') === `#${sectionId}`) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Specific section hooks
        if (sectionId === 'detect') {
            // Trigger gesture AI start
            try {
                GestureAI.start().then(() => {
                    this.showToast('Webcam stream active. Present hand.', 'success');
                }).catch(err => {
                    this.showToast('Could not access webcam: ' + err.message, 'error');
                });
            } catch (e) {
                console.error(e);
            }
        } else {
            // Ensure camera stops when leaving detector page
            try {
                GestureAI.stop();
            } catch (e) {}
        }

        if (sectionId === 'dashboard') {
            this.loadDashboardData();
        }

        if (sectionId === 'history') {
            this.loadHistoryData();
        }

        if (sectionId === 'library') {
            this.loadLibraryData();
        }

        if (sectionId === 'admin') {
            this.loadAdminPanelData();
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    async loadDashboardData() {
        const statsVal = document.querySelectorAll('.stat-card .stat-value');
        if (statsVal.length === 0) return;

        // Visual loading state
        statsVal.forEach(sv => sv.textContent = '...');

        try {
            const stats = await API.getAdminStats();
            
            document.getElementById('dash-users').textContent = stats.totalUsers || 0;
            document.getElementById('dash-gestures').textContent = stats.totalGestures || 0;
            document.getElementById('dash-predictions').textContent = stats.totalPredictions || 0;
            document.getElementById('dash-confidence').textContent = (stats.averageConfidence * 100).toFixed(1) + '%';
            
            // Draw visual neon statistics chart
            this.drawStatsChart(stats);
        } catch (e) {
            this.showToast('Failed to load dashboard metrics', 'error');
        }
    },

    async loadHistoryData() {
        const tableBody = document.getElementById('history-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Retrieving logs...</td></tr>';

        try {
            const logs = await API.getUserHistory();
            if (logs.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No prediction logs found. Make predictions in Live Detection!</td></tr>';
                return;
            }

            tableBody.innerHTML = '';
            logs.forEach(log => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${new Date(log.timestamp).toLocaleString()}</td>
                    <td><strong>${log.gesture.name}</strong></td>
                    <td><span class="glass-badge badge-info">${(log.confidence * 100).toFixed(1)}%</span></td>
                    <td>${log.gesture.meaning || 'N/A'}</td>
                `;
                tableBody.appendChild(tr);
            });
        } catch (e) {
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: #ff007f;">Error fetching history logs</td></tr>';
        }
    },

    async loadLibraryData() {
        const grid = document.getElementById('library-grid');
        if (!grid) return;

        grid.innerHTML = '<div style="text-align:center; grid-column: 1/-1;">Loading library...</div>';

        try {
            const gestures = await API.getGestures();
            grid.innerHTML = '';
            gestures.forEach(g => {
                const safeMeaning = (g.meaning || g.name).replace(/'/g, "\\'");
                const card = document.createElement('div');
                card.className = 'glass-card floating-item';
                card.innerHTML = `
                    <h3 style="color: var(--primary); margin-bottom: 0.5rem;">${g.name}</h3>
                    <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">${g.description}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
                        <span class="glass-badge badge-success">${g.meaning}</span>
                        <button class="glass-btn" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="ThreeScene.triggerDemoGesture('${g.name}', '${safeMeaning}')">⚡ Demo 3D</button>
                    </div>
                `;
                grid.appendChild(card);
            });
        } catch (e) {
            grid.innerHTML = '<div style="color: #ff007f; grid-column: 1/-1;">Failed to load gesture library</div>';
        }
    },

    async loadAdminPanelData() {
        // Admin configurations
        const feedbackContainer = document.getElementById('admin-feedback-list');
        const gestureTable = document.getElementById('admin-gestures-body');
        if (!feedbackContainer || !gestureTable) return;

        feedbackContainer.innerHTML = '<li>Loading reviews...</li>';
        gestureTable.innerHTML = '<tr><td colspan="4">Loading items...</td></tr>';

        try {
            // Load gestures list to delete
            const gestures = await API.getGestures();
            gestureTable.innerHTML = '';
            gestures.forEach(g => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${g.id}</td>
                    <td><strong>${g.name}</strong></td>
                    <td>${g.meaning}</td>
                    <td>
                        <button class="glass-btn glass-btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="UI.deleteGesture(${g.id})">Delete</button>
                    </td>
                `;
                gestureTable.appendChild(tr);
            });

            // Load feedback
            const feedback = await API.getAllFeedback();
            feedbackContainer.innerHTML = '';
            if (feedback.length === 0) {
                feedbackContainer.innerHTML = '<li>No user feedback submissions found.</li>';
                return;
            }

            feedback.forEach(f => {
                const li = document.createElement('li');
                li.style.borderBottom = '1px solid var(--glass-border)';
                li.style.padding = '1rem 0';
                li.style.listStyle = 'none';
                
                const stars = '⭐'.repeat(f.rating);
                const user = f.user ? f.user.username : 'Guest';

                li.innerHTML = `
                    <div style="display:flex; justify-content:space-between; margin-bottom: 0.3rem;">
                        <span style="font-weight:600; color:var(--primary);">${user}</span>
                        <span>${stars}</span>
                    </div>
                    <p style="font-size:0.9rem; color:var(--text-muted);">${f.message}</p>
                `;
                feedbackContainer.appendChild(li);
            });
        } catch (e) {
            this.showToast('Admin panels retrieval error', 'error');
        }
    },

    async deleteGesture(id) {
        if (!confirm('Are you sure you want to delete this gesture?')) return;
        try {
            await API.deleteGesture(id);
            this.showToast('Gesture deleted successfully', 'success');
            this.loadAdminPanelData();
        } catch (e) {
            this.showToast('Failed to delete gesture: ' + e.message, 'error');
        }
    },

    // Draws custom premium SVG gridline chart
    drawStatsChart(stats) {
        const wrapper = document.getElementById('chart-wrapper');
        if (!wrapper) return;

        // Custom responsive inline SVG charts
        const width = wrapper.clientWidth || 500;
        const height = 240;
        
        const totalPreds = stats.totalPredictions ?? 0;
        const values = [24, 38, 55, 42, 60, totalPreds, totalPreds + 12];
        const maxVal = Math.max(...values, 100);

        // Map data points
        const points = values.map((val, index) => {
            const x = (index / (values.length - 1)) * (width - 80) + 40;
            const y = height - ((val / maxVal) * (height - 60) + 30);
            return { x, y };
        });

        const pointsStr = points.map(p => `${p.x},${p.y}`).join(' ');

        let gridLines = '';
        // 4 grid divisions
        for (let i = 0; i <= 4; i++) {
            const y = height - (30 + (i / 4) * (height - 60));
            const valLabel = Math.round((i / 4) * maxVal);
            gridLines += `
                <line x1="40" y1="${y}" x2="${width - 40}" y2="${y}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="4" />
                <text x="35" y="${y + 4}" fill="var(--text-muted)" font-size="10" text-anchor="end">${valLabel}</text>
            `;
        }

        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        let labelsStr = '';
        labels.forEach((l, index) => {
            const x = (index / (labels.length - 1)) * (width - 80) + 40;
            labelsStr += `<text x="${x}" y="${height - 8}" fill="var(--text-muted)" font-size="11" text-anchor="middle">${l}</text>`;
        });

        // Glowing points
        let dots = '';
        points.forEach((p, idx) => {
            dots += `
                <circle cx="${p.x}" cy="${p.y}" r="5" fill="#00f3ff" filter="drop-shadow(0 0 4px var(--primary))" />
                <text x="${p.x}" y="${p.y - 12}" fill="var(--text-color)" font-size="10" font-weight="600" text-anchor="middle">${values[idx]}</text>
            `;
        });

        wrapper.innerHTML = `
            <svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow: visible;">
                <defs>
                    <linearGradient id="neonGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3"/>
                        <stop offset="100%" stop-color="var(--secondary)" stop-opacity="0"/>
                    </linearGradient>
                </defs>
                ${gridLines}
                
                <!-- Fill area under curve -->
                <path d="M ${points[0].x} ${height - 30} L ${pointsStr.replace(/,/g, ' ')} L ${points[points.length - 1].x} ${height - 30} Z" fill="url(#neonGradient)" />
                
                <!-- Main Line -->
                <polyline fill="none" stroke="var(--primary)" stroke-width="3" points="${pointsStr}" filter="drop-shadow(0 0 6px var(--primary))" />
                
                ${dots}
                ${labelsStr}
            </svg>
        `;
    },

    exportHistoryCSV() {
        const table = document.getElementById('history-table-body');
        if (!table) return;

        const rows = Array.from(table.querySelectorAll('tr'));
        if (rows.length === 0 || rows[0].innerText.includes('No prediction')) {
            this.showToast('No logs available to export', 'error');
            return;
        }

        let csvContent = 'data:text/csv;charset=utf-8,Timestamp,Gesture Name,Confidence,Voice Translation/Meaning\n';
        
        rows.forEach(r => {
            const cols = Array.from(r.querySelectorAll('td')).map(td => `"${td.innerText.replace(/"/g, '""')}"`);
            csvContent += cols.join(',') + '\n';
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `SilentSpeak_Predictions_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showToast('CSV Exported successfully', 'success');
    }
};
