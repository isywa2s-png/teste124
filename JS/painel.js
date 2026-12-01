
/* =========================================================
   FIFA WORLD FOOTBALL
   PAINEL.JS - GERENCIAMENTO DE DADOS E INTEGRAÇÃO SUPABASE
   Desenvolvido por Lemos
   ========================================================= */

window.fifaData = {
    awards: [],
    clubs: [],
    nationals: [],
    champions: []
};

document.addEventListener('DOMContentLoaded', () => {
    setupAdminForms();
    fetchAllData();
});

/* =========================================================
   CARREGAMENTO DOS DADOS
========================================================= */

async function fetchAllData() {
    const client = window.supabaseClient;

    if (!client) {
        console.error(
            'Supabase indisponível. Confira a chave no supabase.js.'
        );
        return;
    }

    const tables = [
        'awards',
        'clubs',
        'nationals',
        'champions'
    ];

    let hasError = false;

    for (const table of tables) {
        try {
            const { data, error } = await client
                .from(table)
                .select('*');

            if (error) {
                hasError = true;
                console.error(
                    `Erro ao carregar a tabela ${table}:`,
                    error
                );
                continue;
            }

            window.fifaData[table] = data || [];

        } catch (error) {
            hasError = true;
            console.error(
                `Falha inesperada na tabela ${table}:`,
                error
            );
        }
    }

    updateAllUI();

    if (!hasError) {
        console.log('Todos os dados foram carregados!');
    }
}

window.fetchAllData = fetchAllData;

/* =========================================================
   ATUALIZAÇÃO DAS TELAS
========================================================= */

function updateAllUI() {
    updateStatisticsCounters();

    if (typeof window.renderHomeRecentChampions === 'function') {
        window.renderHomeRecentChampions();
    }

    if (typeof window.renderHomeRankings === 'function') {
        window.renderHomeRankings();
    }

    if (typeof window.renderAwardsPage === 'function') {
        window.renderAwardsPage();
    }

    if (typeof window.renderRankingPage === 'function') {
        window.renderRankingPage();
    }

    if (typeof window.renderChampionsPage === 'function') {
        window.renderChampionsPage();
    }

    if (typeof window.renderAdminRecords === 'function') {
        window.renderAdminRecords();
    }
}

window.updateAllUI = updateAllUI;

/* =========================================================
   CONTADORES
========================================================= */

function updateStatisticsCounters() {
    const totalAwards = window.fifaData.awards.length;
    const totalChampions = window.fifaData.champions.length;
    const totalClubs = window.fifaData.clubs.length;
    const totalNations = window.fifaData.nationals.length;

    setElementText('stat-premiacoes', totalAwards);
    setElementText('stat-campeoes', totalChampions);
    setElementText('stat-clubes', totalClubs);
    setElementText('stat-selecoes', totalNations);

    setElementText('admin-stat-awards', totalAwards);
    setElementText('admin-stat-champions', totalChampions);
    setElementText('admin-stat-clubs', totalClubs);
    setElementText('admin-stat-nations', totalNations);
}

function setElementText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

/* =========================================================
   FORMULÁRIOS ADMINISTRATIVOS
========================================================= */

function setupAdminForms() {

    // PREMIAÇÕES
    const awardForm = document.getElementById('award-form');

    if (awardForm) {
        awardForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!checkAdminPermission()) return;

            const newAward = {
                award_type: document.getElementById('award-type').value,
                season: document.getElementById('award-season').value.trim(),
                first: document.getElementById('award-first').value.trim(),
                second: document.getElementById('award-second').value.trim(),
                third: document.getElementById('award-third').value.trim(),
                fourth: document.getElementById('award-fourth').value.trim(),
                fifth: document.getElementById('award-fifth').value.trim()
            };

            const { error } = await window.supabaseClient
                .from('awards')
                .insert([newAward]);

            if (error) {
                console.error('Erro ao salvar premiação:', error);
                showToast(
                    'Erro ao salvar premiação: ' + error.message,
                    'error'
                );
                return;
            }

            showToast('Premiação salva com sucesso!', 'success');
            awardForm.reset();
            await fetchAllData();
        });
    }

    // CLUBES
    const clubForm = document.getElementById('club-form');

    if (clubForm) {
        clubForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!checkAdminPermission()) return;

            const newClub = {
                name: document.getElementById('club-name').value.trim(),
                points: parseFloat(
                    document.getElementById('club-points').value
                ) || 0
            };

            const { error } = await window.supabaseClient
                .from('clubs')
                .insert([newClub]);

            if (error) {
                console.error('Erro ao salvar clube:', error);
                showToast(
                    'Erro ao salvar clube: ' + error.message,
                    'error'
                );
                return;
            }

            showToast('Clube adicionado com sucesso!', 'success');
            clubForm.reset();
            await fetchAllData();
        });
    }

    // SELEÇÕES
    const nationalForm = document.getElementById('national-form');

    if (nationalForm) {
        nationalForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!checkAdminPermission()) return;

            const newNational = {
                name: document.getElementById('national-name').value.trim(),
                points: parseFloat(
                    document.getElementById('national-points').value
                ) || 0
            };

            const { error } = await window.supabaseClient
                .from('nationals')
                .insert([newNational]);

            if (error) {
                console.error('Erro ao salvar seleção:', error);
                showToast(
                    'Erro ao salvar seleção: ' + error.message,
                    'error'
                );
                return;
            }

            showToast('Seleção adicionada com sucesso!', 'success');
            nationalForm.reset();
            await fetchAllData();
        });
    }

    // CAMPEÕES
    const championForm = document.getElementById('champion-form');

    if (championForm) {
        championForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!checkAdminPermission()) return;

            const newChampion = {
                country: document.getElementById('champion-country').value.trim(),
                competition: document.getElementById('champion-competition').value.trim(),
                winner: document.getElementById('champion-winner').value.trim(),
                season: document.getElementById('champion-season').value.trim()
            };

            const { error } = await window.supabaseClient
                .from('champions')
                .insert([newChampion]);

            if (error) {
                console.error('Erro ao registrar campeão:', error);
                showToast(
                    'Erro ao registrar campeão: ' + error.message,
                    'error'
                );
                return;
            }

            showToast('Campeão registrado com sucesso!', 'success');
            championForm.reset();
            await fetchAllData();
        });
    }
}

/* =========================================================
   PERMISSÃO ADMINISTRATIVA
========================================================= */

function checkAdminPermission() {
    if (!window.supabaseClient) {
        showToast(
            'Conexão com o banco de dados indisponível.',
            'error'
        );
        return false;
    }

    if (!window.isAdminAuthenticated) {
        showToast(
            'Acesso negado. Apenas o administrador Lemos pode realizar alterações.',
            'error'
        );

        const loginModal = document.getElementById('login-modal');

        if (loginModal) {
            loginModal.classList.add('active');
        }

        return false;
    }

    return true;
}

/* =========================================================
   EXCLUSÃO DE REGISTROS
========================================================= */

async function deleteRecord(table, id) {
    if (!checkAdminPermission()) return;

    const allowedTables = [
        'awards',
        'clubs',
        'nationals',
        'champions'
    ];

    if (!allowedTables.includes(table)) {
        showToast('Tabela inválida.', 'error');
        return;
    }

    if (!confirm('Tem certeza de que deseja remover este registro?')) {
        return;
    }

    try {
        const { error } = await window.supabaseClient
            .from(table)
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Erro ao remover registro:', error);

            showToast(
                'Erro ao remover registro: ' + error.message,
                'error'
            );

            return;
        }

        showToast('Registro removido com sucesso!', 'success');

        await fetchAllData();

    } catch (error) {
        console.error('Falha ao excluir registro:', error);

        showToast(
            'Não foi possível remover o registro.',
            'error'
        );
    }
}

window.deleteRecord = deleteRecord;
