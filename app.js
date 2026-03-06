const SYSTEM_QUOTES = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
    { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
    { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C.S. Lewis" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
    { text: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
    { text: "I can't change the direction of the wind, but I can adjust my sails to always reach my destination.", author: "Jimmy Dean" },
    { text: "Believe in yourself. You are braver than you think, more talented than you know, and capable of more than you imagine.", author: "Roy T. Bennett" },
    { text: "Limit your 'always' and your 'nevers'.", author: "Amy Poehler" },
    { text: "Spread love everywhere you go. Let no one ever come to you without leaving happier.", author: "Mother Teresa" },
    { text: "Don't judge each day by the harvest you reap but by the seeds that you plant.", author: "Robert Louis Stevenson" },
    { text: "The real test is not whether you avoid this failure, because you won't. It's whether you let it harden or shame you into inaction, or whether you learn from it; whether you choose to persevere.", author: "Barack Obama" },
    { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
    { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" }
];

const state = {
    allQuotes: [],
    dailyQuoteIndex: 0,
    favorites: JSON.parse(localStorage.getItem('lumina_favorites')) || [],
    currentView: 'home'
};

// --- Core Functions ---

function init() {
    loadQuotes();
    setupDailyQuote();
    renderCurrentQuote();
    renderFeed(); // New!
    attachEventListeners();
}

function loadQuotes() {
    const customQuotes = JSON.parse(localStorage.getItem('lumina_custom_quotes')) || [];
    // We add an ID to system quotes to track them consistently in favorites
    const processedSystem = SYSTEM_QUOTES.map((q, i) => ({ ...q, id: `sys-${i}` }));
    state.allQuotes = [...processedSystem, ...customQuotes];
}

function renderFeed() {
    const feedContainer = document.getElementById('quote-feed');
    if (!feedContainer) return;

    feedContainer.innerHTML = '';

    // Separate custom and system quotes to prioritize custom ones
    const customQuotes = state.allQuotes.filter((q, index) => q.isCustom && index !== state.dailyQuoteIndex);
    const systemQuotes = state.allQuotes.filter((q, index) => !q.isCustom && index !== state.dailyQuoteIndex);

    // Shuffle system quotes to keep it fresh
    const shuffledSystem = [...systemQuotes].sort(() => 0.5 - Math.random());

    // Combine: all custom quotes first, then up to 12 system quotes
    const feedSelection = [...customQuotes, ...shuffledSystem.slice(0, 12)];

    feedSelection.forEach(quote => {
        const indexInAll = state.allQuotes.indexOf(quote);
        const item = document.createElement('div');
        item.className = 'feed-item fade-in';
        item.innerHTML = `
            <p>"${quote.text}"</p>
            <span>— ${quote.author}</span>
        `;

        // Add click listener to swap with today's quote
        item.addEventListener('click', () => {
            selectTodayQuote(indexInAll);
        });

        feedContainer.appendChild(item);
    });
}

function selectTodayQuote(index) {
    state.dailyQuoteIndex = index;
    localStorage.setItem('lumina_daily_index', index);
    localStorage.setItem('lumina_last_date', new Date().toLocaleDateString()); // Lock it for today

    renderCurrentQuote();
    renderFeed();

    // Scroll to top to see the change
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupDailyQuote() {
    const lastDate = localStorage.getItem('lumina_last_date');
    const today = new Date().toLocaleDateString();

    if (lastDate !== today) {
        // New day! Pick a random quote index
        const randomIndex = Math.floor(Math.random() * state.allQuotes.length);
        localStorage.setItem('lumina_last_date', today);
        localStorage.setItem('lumina_daily_index', randomIndex);
        state.dailyQuoteIndex = randomIndex;
    } else {
        state.dailyQuoteIndex = parseInt(localStorage.getItem('lumina_daily_index')) || 0;
        // Fallback if index is out of bounds after deletion
        if (state.dailyQuoteIndex >= state.allQuotes.length) {
            state.dailyQuoteIndex = 0;
        }
    }
}

function renderCurrentQuote() {
    const quote = state.allQuotes[state.dailyQuoteIndex];
    if (!quote) return;

    const textEl = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    const likeBtn = document.getElementById('like-btn');

    textEl.textContent = quote.text;
    authorEl.textContent = `— ${quote.author}`;

    // Update like button state using unique ID
    const quoteId = quote.id || (quote.isCustom ? quote.id : `sys-${state.dailyQuoteIndex}`);
    if (state.favorites.some(f => f.id === quoteId)) {
        likeBtn.classList.add('liked');
        likeBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            Favorited
        `;
    } else {
        likeBtn.classList.remove('liked');
        likeBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            Favorite
        `;
    }
}

function toggleFavorite() {
    const quote = state.allQuotes[state.dailyQuoteIndex];
    const quoteId = quote.id;
    const favIndex = state.favorites.findIndex(f => f.id === quoteId);

    if (favIndex === -1) {
        state.favorites.push({ id: quoteId, text: quote.text, author: quote.author });
    } else {
        state.favorites.splice(favIndex, 1);
    }

    localStorage.setItem('lumina_favorites', JSON.stringify(state.favorites));
    renderCurrentQuote();
    if (state.currentView === 'favorites') renderFavorites();
}

async function shareQuote() {
    const quote = state.allQuotes[state.dailyQuoteIndex];
    const shareData = {
        title: "Diva's Quote of the Day",
        text: `"${quote.text}" — ${quote.author}`,
        url: window.location.href
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            const textToCopy = `"${quote.text}" — ${quote.author}`;
            await navigator.clipboard.writeText(textToCopy);
            alert('Quote copied to clipboard!');
        }
    } catch (err) {
        console.error('Error sharing:', err);
    }
}

function renderFavorites() {
    const container = document.getElementById('favorites-view');
    container.innerHTML = '';

    if (state.favorites.length === 0) {
        container.innerHTML = '<div class="favorite-item" style="text-align:center; color: var(--text-muted);">No favorites yet. Start liking some quotes!</div>';
        return;
    }

    state.favorites.forEach(fav => {
        const item = document.createElement('div');
        item.className = 'favorite-item fade-in';
        item.innerHTML = `
            <p style="font-weight: 500; margin-bottom: 0.5rem;">"${fav.text}"</p>
            <p style="color: var(--text-muted); font-size: 0.875rem;">— ${fav.author}</p>
        `;
        container.appendChild(item);
    });
}

function switchView(view) {
    const homeView = document.getElementById('home-view');
    const favView = document.getElementById('favorites-view');
    const navHome = document.getElementById('nav-home');
    const navFavs = document.getElementById('nav-favorites');

    state.currentView = view;

    if (view === 'home') {
        homeView.style.display = 'block';
        favView.style.display = 'none';
        navHome.classList.add('active');
        navFavs.classList.remove('active');
    } else {
        homeView.style.display = 'none';
        favView.style.display = 'flex';
        renderFavorites();
        navHome.classList.remove('active');
        navFavs.classList.add('active');
    }
}

function attachEventListeners() {
    document.getElementById('like-btn').addEventListener('click', toggleFavorite);
    document.getElementById('share-btn').addEventListener('click', shareQuote);
    document.getElementById('nav-home').addEventListener('click', () => switchView('home'));
    document.getElementById('nav-favorites').addEventListener('click', () => switchView('favorites'));
}

// Initialize the app
init();
