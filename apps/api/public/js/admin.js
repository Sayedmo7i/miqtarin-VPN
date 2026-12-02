(function () {
    function syncThemeButtons(theme) {
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        buttons.forEach(function (btn) {
            btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
            var label = btn.querySelector('[data-theme-label]');
            if (label) {
                label.textContent = theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن';
            }
        });
    }

    function initThemeToggle() {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        syncThemeButtons(current);

        document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var active = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
                var next = active === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                syncThemeButtons(next);
                try {
                    localStorage.setItem('mq-admin-theme', next);
                } catch (e) {}
            });
        });
    }

    var toastTimer = null;
    function showToast(message) {
        var toast = document.getElementById('mq-toast');
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.hidden = true;
        }, 2200);
    }

    function initCopyButtons() {
        document.querySelectorAll('[data-copy]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var value = btn.getAttribute('data-copy');
                if (!value) return;

                if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                    navigator.clipboard.writeText(value).then(
                        function () {
                            showToast('تم النسخ: ' + value);
                        },
                        function () {
                            showToast('تعذر النسخ التلقائي');
                        }
                    );
                    return;
                }

                var area = document.createElement('textarea');
                area.value = value;
                area.setAttribute('readonly', '');
                area.className = 'sr-only';
                document.body.appendChild(area);
                area.select();
                try {
                    document.execCommand('copy');
                    showToast('تم النسخ: ' + value);
                } catch (e) {
                    showToast('تعذر النسخ التلقائي');
                }
                document.body.removeChild(area);
            });
        });
    }

    function initTableFilters() {
        document.querySelectorAll('[data-filter-group]').forEach(function (group) {
            var tableId = group.getAttribute('data-filter-group');
            var table = tableId ? document.getElementById(tableId) : null;
            if (!table) return;

            var activeStatus = 'all';
            var searchQuery = '';
            var searchInput = document.querySelector('[data-table-search="' + tableId + '"]');
            var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr[data-status]'));
            var emptyNotice = document.querySelector('[data-filter-empty="' + tableId + '"]');

            function applyFilters() {
                var visible = 0;
                rows.forEach(function (row) {
                    var status = row.getAttribute('data-status') || '';
                    var matchesStatus = activeStatus === 'all' || status.split(',').indexOf(activeStatus) !== -1;
                    var rowText = (row.textContent || '').toLowerCase();
                    var matchesSearch = searchQuery === '' || rowText.indexOf(searchQuery) !== -1;
                    var show = matchesStatus && matchesSearch;
                    row.hidden = !show;
                    if (show) visible++;
                });
                if (emptyNotice) {
                    emptyNotice.hidden = visible > 0;
                }
            }

            group.querySelectorAll('[data-filter-value]').forEach(function (tab) {
                tab.addEventListener('click', function () {
                    activeStatus = tab.getAttribute('data-filter-value') || 'all';
                    group.querySelectorAll('[data-filter-value]').forEach(function (btn) {
                        var isSelected = btn === tab;
                        btn.classList.toggle('is-active', isSelected);
                        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                    });
                    applyFilters();
                });
            });

            if (searchInput) {
                searchInput.addEventListener('input', function () {
                    searchQuery = (searchInput.value || '').trim().toLowerCase();
                    applyFilters();
                });
            }
        });
    }

    function initQuickSearchOnly() {
        document.querySelectorAll('[data-table-search]').forEach(function (input) {
            var tableId = input.getAttribute('data-table-search');
            if (document.querySelector('[data-filter-group="' + tableId + '"]')) return;
            var table = tableId ? document.getElementById(tableId) : null;
            if (!table) return;

            var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
            var emptyNotice = document.querySelector('[data-filter-empty="' + tableId + '"]');

            input.addEventListener('input', function () {
                var query = (input.value || '').trim().toLowerCase();
                var visible = 0;
                rows.forEach(function (row) {
                    var matches = query === '' || (row.textContent || '').toLowerCase().indexOf(query) !== -1;
                    row.hidden = !matches;
                    if (matches) visible++;
                });
                if (emptyNotice) {
                    emptyNotice.hidden = visible > 0;
                }
            });
        });
    }

    function initRejectReasonChips() {
        document.querySelectorAll('[data-fill-target]').forEach(function (chip) {
            chip.addEventListener('click', function () {
                var targetId = chip.getAttribute('data-fill-target');
                var value = chip.getAttribute('data-fill-value') || '';
                var input = targetId ? document.getElementById(targetId) : null;
                if (!input) return;
                input.value = value;
                input.focus();
            });
        });
    }

    function initPasswordToggles() {
        document.querySelectorAll('[data-password-toggle]').forEach(function (btn) {
            var targetId = btn.getAttribute('data-password-toggle');
            var input = targetId ? document.getElementById(targetId) : null;
            if (!input) return;

            var iconShow = btn.querySelector('[data-icon-show]');
            var iconHide = btn.querySelector('[data-icon-hide]');

            btn.addEventListener('click', function () {
                var isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                btn.setAttribute('aria-pressed', isPassword ? 'true' : 'false');
                btn.setAttribute('aria-label', isPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
                if (iconShow && iconHide) {
                    iconShow.hidden = isPassword;
                    iconHide.hidden = !isPassword;
                }
            });
        });
    }

    function initSidebarDrawer() {
        var shell = document.querySelector('[data-admin-shell]');
        var sidebar = document.getElementById('admin-sidebar');
        var openBtn = document.querySelector('[data-sidebar-open]');
        var closeBtn = document.querySelector('[data-sidebar-close]');
        var backdrop = document.querySelector('[data-sidebar-backdrop]');
        if (!shell || !sidebar || !openBtn) return;

        function setOpen(isOpen) {
            sidebar.classList.toggle('is-open', isOpen);
            if (backdrop) {
                backdrop.hidden = !isOpen;
            }
            openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            document.body.classList.toggle('drawer-open', isOpen);
        }

        openBtn.addEventListener('click', function () {
            setOpen(!sidebar.classList.contains('is-open'));
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', function () {
                setOpen(false);
            });
        }

        if (backdrop) {
            backdrop.addEventListener('click', function () {
                setOpen(false);
            });
        }

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
                setOpen(false);
                openBtn.focus();
            }
        });
    }

    function initConfirmDialog() {
        var dialog = document.getElementById('confirm-dialog');
        var messageEl = document.getElementById('confirm-dialog-message');
        var acceptBtn = document.getElementById('confirm-dialog-accept');
        var cancelBtn = document.getElementById('confirm-dialog-cancel');
        var pendingForm = null;

        document.querySelectorAll('form[data-confirm]').forEach(function (form) {
            form.addEventListener('submit', function (event) {
                if (form.dataset.confirmed === 'true') {
                    return;
                }

                var msg = form.getAttribute('data-confirm') || 'هل تريد المتابعة؟';

                if (!dialog || typeof dialog.showModal !== 'function') {
                    if (!window.confirm(msg)) {
                        event.preventDefault();
                    }
                    return;
                }

                event.preventDefault();
                pendingForm = form;
                if (messageEl) {
                    messageEl.textContent = msg;
                }
                dialog.showModal();
            });
        });

        if (acceptBtn && dialog) {
            acceptBtn.addEventListener('click', function () {
                var target = pendingForm;
                pendingForm = null;
                dialog.close();
                if (target) {
                    target.dataset.confirmed = 'true';
                    target.submit();
                }
            });
        }

        if (cancelBtn && dialog) {
            cancelBtn.addEventListener('click', function () {
                pendingForm = null;
                dialog.close();
            });
        }

        if (dialog) {
            dialog.addEventListener('click', function (event) {
                if (event.target === dialog) {
                    pendingForm = null;
                    dialog.close();
                }
            });
        }
    }

    initThemeToggle();
    initCopyButtons();
    initTableFilters();
    initQuickSearchOnly();
    initRejectReasonChips();
    initPasswordToggles();
    initSidebarDrawer();
    initConfirmDialog();
})();
