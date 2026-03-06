const ACCESS_KEY = "admin123";

const adminState = {
    isLoggedIn: false,
    customQuotes: JSON.parse(localStorage.getItem('lumina_custom_quotes')) || []
};

// --- Core Functions ---

function initAdmin() {
    attachAdminListeners();
    checkExistingLogin();
}

function checkExistingLogin() {
    if (sessionStorage.getItem('lumina_admin_auth') === 'true') {
        showDashboard();
    }
}

function login() {
    const password = document.getElementById('admin-password').value;
    if (password === ACCESS_KEY) {
        sessionStorage.setItem('lumina_admin_auth', 'true');
        showDashboard();
    } else {
        alert('Incorrect Access Key');
    }
}

function logout() {
    sessionStorage.removeItem('lumina_admin_auth');
    location.reload();
}

function showDashboard() {
    document.getElementById('admin-login').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    document.getElementById('logout-btn').style.display = 'block';
    renderAdminQuotes();
}

function addQuote() {
    const text = document.getElementById('new-quote-text').value.trim();
    const author = document.getElementById('new-quote-author').value.trim();

    if (!text || !author) {
        alert('Please fill in both fields');
        return;
    }

    const newQuote = {
        id: Date.now(),
        text: text,
        author: author,
        isCustom: true
    };

    adminState.customQuotes.push(newQuote);
    saveCustomQuotes();

    // Clear inputs
    document.getElementById('new-quote-text').value = '';
    document.getElementById('new-quote-author').value = '';

    renderAdminQuotes();
}

function deleteQuote(id) {
    if (confirm('Are you sure you want to delete this quote?')) {
        adminState.customQuotes = adminState.customQuotes.filter(q => q.id !== id);
        saveCustomQuotes();
        renderAdminQuotes();
    }
}

function saveCustomQuotes() {
    localStorage.setItem('lumina_custom_quotes', JSON.stringify(adminState.customQuotes));
}

function renderAdminQuotes() {
    const container = document.getElementById('admin-quotes-list');
    const countEl = document.getElementById('quote-count');
    container.innerHTML = '';
    countEl.textContent = `${adminState.customQuotes.length} Quotes`;

    if (adminState.customQuotes.length === 0) {
        container.innerHTML = '<div class="favorite-item" style="text-align:center; color: var(--text-muted);">No custom quotes yet.</div>';
        return;
    }

    adminState.customQuotes.slice().reverse().forEach(quote => {
        const item = document.createElement('div');
        item.className = 'favorite-item fade-in';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'flex-start';
        item.innerHTML = `
            <div style="flex: 1; padding-right: 1rem;">
                <p style="font-weight: 500; margin-bottom: 0.5rem;">"${quote.text}"</p>
                <p style="color: var(--text-muted); font-size: 0.875rem;">— ${quote.author}</p>
            </div>
            <button class="delete-btn" style="background: rgba(244, 114, 182, 0.1); color: var(--accent); border: 1px solid rgba(244, 114, 182, 0.2); padding: 0.4rem 0.8rem; font-size: 0.75rem;">Delete</button>
        `;

        item.querySelector('.delete-btn').addEventListener('click', () => deleteQuote(quote.id));
        container.appendChild(item);
    });
}

function attachAdminListeners() {
    document.getElementById('login-btn').addEventListener('click', login);
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('add-quote-btn').addEventListener('click', addQuote);

    // Allow login on Enter key
    document.getElementById('admin-password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') login();
    });
}

initAdmin();
