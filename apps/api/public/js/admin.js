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
    initPasswordToggles();
    initSidebarDrawer();
    initConfirmDialog();
})();
