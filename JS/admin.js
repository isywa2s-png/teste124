
/* =========================================================
   FIFA WORLD FOOTBALL
   ADMIN.JS - AUTENTICAÇÃO ADMINISTRATIVA SUPABASE
   Desenvolvido por Lemos
   ========================================================= */

window.isAdminAuthenticated = false;

document.addEventListener('DOMContentLoaded', async () => {

    const client = window.supabaseClient;

    const openLoginBtn = document.getElementById('open-login');
    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginError = document.getElementById('login-error');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const adminLogoutBtn = document.getElementById('admin-logout');

    const ADMIN_EMAIL = 'lemos@fifa.com';

    function setAdminSession(session) {
        const email = session?.user?.email?.toLowerCase();

        window.isAdminAuthenticated = email === ADMIN_EMAIL;

        updateAdminAccess();

        if (!window.isAdminAuthenticated) {
            const currentPage = document.querySelector(
                '#page-administracao.active'
            );

            if (currentPage) {
                window.navigateToPage('inicio');
            }
        }
    }

    // Verifica se o Supabase está disponível.
    if (!client) {
        console.error(
            'Supabase não inicializado. Verifique JS/supabase.js.'
        );

        if (loginError) {
            loginError.textContent =
                'Não foi possível conectar ao sistema.';
            loginError.classList.add('active');
        }

        updateAdminAccess();
        return;
    }

    // Recupera a sessão existente.
    const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

    if (sessionError) {
        console.error('Erro ao recuperar sessão:', sessionError);
    }

    setAdminSession(sessionData?.session || null);

    // Acompanha login, logout e alterações da sessão.
    client.auth.onAuthStateChange((event, session) => {
        setAdminSession(session);

        if (event === 'SIGNED_OUT') {
            window.isAdminAuthenticated = false;
        }
    });

    // Abrir modal de login.
    if (openLoginBtn) {
        openLoginBtn.addEventListener('click', () => {
            if (window.isAdminAuthenticated) {
                window.navigateToPage('administracao');
            } else {
                if (loginModal) {
                    loginModal.classList.add('active');
                }

                if (loginEmailInput) {
                    loginEmailInput.focus();
                }
            }
        });
    }

    // Fechar modais.
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-close-modal');
            const modal = document.getElementById(modalId);

            if (modal) {
                modal.classList.remove('active');
            }
        });
    });

    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.classList.remove('active');
            }
        });
    }

    // Mostrar ou esconder senha.
    if (togglePasswordBtn && loginPasswordInput) {
        togglePasswordBtn.addEventListener('click', () => {
            const isPassword =
                loginPasswordInput.getAttribute('type') === 'password';

            const type = isPassword ? 'text' : 'password';

            loginPasswordInput.setAttribute('type', type);

            togglePasswordBtn.innerHTML = isPassword
                ? '<i class="fa-solid fa-eye-slash"></i>'
                : '<i class="fa-solid fa-eye"></i>';
        });
    }

    // Login real pelo Supabase Auth.
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = loginEmailInput.value.trim().toLowerCase();
            const password = loginPasswordInput.value;

            if (email !== ADMIN_EMAIL) {
                if (loginError) {
                    loginError.textContent =
                        'Este e-mail não possui acesso administrativo.';
                    loginError.classList.add('active');
                }

                return;
            }

            const submitButton = loginForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            if (loginError) {
                loginError.classList.remove('active');
            }

            try {
                const { data, error } =
                    await client.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error) {
                    throw error;
                }

                const authenticatedEmail =
                    data.user?.email?.toLowerCase();

                if (authenticatedEmail !== ADMIN_EMAIL) {
                    await client.auth.signOut();

                    throw new Error(
                        'Esta conta não possui permissão administrativa.'
                    );
                }

                setAdminSession(data.session);

                if (loginModal) {
                    loginModal.classList.remove('active');
                }

                loginForm.reset();

                showToast(
                    'Login realizado com sucesso! Bem-vindo, Lemos.',
                    'success'
                );

                window.navigateToPage('administracao');

            } catch (error) {
                console.error('Erro no login:', error);

                if (loginError) {
                    loginError.textContent =
                        error.message === 'Invalid login credentials'
                            ? 'E-mail ou senha incorretos.'
                            : error.message;

                    loginError.classList.add('active');
                }

            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    // Logout real.
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', async () => {
            const { error } = await client.auth.signOut();

            if (error) {
                console.error('Erro ao encerrar sessão:', error);

                showToast(
                    'Não foi possível encerrar a sessão.',
                    'error'
                );

                return;
            }

            setAdminSession(null);

            window.navigateToPage('inicio');

            showToast(
                'Sessão encerrada com sucesso.',
                'info'
            );
        });
    }

    // Navegação entre painéis administrativos.
    document.querySelectorAll('[data-admin-tab]').forEach(card => {
        card.addEventListener('click', () => {
            const tabName = card.getAttribute('data-admin-tab');
            openAdminPanel(tabName);
        });
    });

    document.querySelectorAll('[data-admin-back]').forEach(btn => {
        btn.addEventListener('click', () => {
            closeAllAdminPanels();
        });
    });

    updateAdminAccess();
});


/* =========================================================
   CONTROLE DE ACESSO ADMINISTRATIVO
   ========================================================= */

function updateAdminAccess() {
    const adminMenuSection =
        document.getElementById('admin-menu-section');

    const openLoginBtn =
        document.getElementById('open-login');

    if (adminMenuSection) {
        adminMenuSection.style.display = 'block';
    }

    if (openLoginBtn) {
        openLoginBtn.innerHTML = window.isAdminAuthenticated
            ? '<i class="fa-solid fa-user-shield"></i><span>Painel Admin</span>'
            : '<i class="fa-solid fa-user-shield"></i><span>Área administrativa</span>';
    }
}


/* =========================================================
   ABRIR PAINEL ESPECÍFICO
   ========================================================= */

function openAdminPanel(panelKey) {
    if (!window.isAdminAuthenticated) {
        const loginModal = document.getElementById('login-modal');

        if (loginModal) {
            loginModal.classList.add('active');
        }

        return;
    }

    const actionsGrid =
        document.querySelector('.admin-actions-grid');

    if (actionsGrid) {
        actionsGrid.style.display = 'none';
    }

    document.querySelectorAll('.admin-management-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    const targetPanel =
        document.getElementById(`admin-panel-${panelKey}`);

    if (targetPanel) {
        targetPanel.classList.add('active');
    }
}


/* =========================================================
   VOLTAR À VISÃO GERAL
   ========================================================= */

function closeAllAdminPanels() {
    document.querySelectorAll('.admin-management-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    const actionsGrid =
        document.querySelector('.admin-actions-grid');

    if (actionsGrid) {
        actionsGrid.style.display = 'grid';
    }
}


/* =========================================================
   SISTEMA DE NOTIFICAÇÕES
   ========================================================= */

function showToast(message, type = 'success') {
    const container =
        document.getElementById('toast-container');

    if (!container) return;

    const toast = document.createElement('div');

    toast.className = `toast ${type}`;

    let iconClass = 'fa-solid fa-circle-check';

    if (type === 'error') {
        iconClass = 'fa-solid fa-circle-xmark';
    }

    if (type === 'warning') {
        iconClass = 'fa-solid fa-triangle-exclamation';
    }

    if (type === 'info') {
        iconClass = 'fa-solid fa-circle-info';
    }

    const title = type === 'error'
        ? 'Erro'
        : type === 'warning'
            ? 'Atenção'
            : type === 'info'
                ? 'Informação'
                : 'Sucesso';

    const icon = document.createElement('i');
    icon.className = iconClass;

    const content = document.createElement('div');
    content.className = 'toast-content';

    const strong = document.createElement('strong');
    strong.textContent = title;

    const span = document.createElement('span');
    span.textContent = message;

    content.appendChild(strong);
    content.appendChild(span);

    toast.appendChild(icon);
    toast.appendChild(content);

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

window.showToast = showToast;
