document.addEventListener('DOMContentLoaded', () => {
    // 0. Multi-Game Arcade Logic
    const gameOverlay = document.getElementById('gameOverlay');
    const gameMenu = document.getElementById('gameMenu');
    const subtitle = document.getElementById('gameSubtitle');
    const backBtn = document.getElementById('backToMenuBtn');
    const skipBtn = document.getElementById('skipGameBtn');
    
    const memoryBoard = document.getElementById('memoryBoard');
    const tictactoeBoard = document.getElementById('tictactoeBoard');
    const tttStatus = document.getElementById('tttStatus');
    const clickerGame = document.getElementById('clickerGame');
    
    const loadingScreen = document.getElementById('loadingScreen');
    if(!gameOverlay) return;

    const unlockSite = () => {
        if (loadingScreen) {
            loadingScreen.classList.remove('d-none');
            // Slight delay to ensure it renders before fading others out
            setTimeout(() => {
                gameOverlay.classList.add('hidden');
                setTimeout(() => {
                    loadingScreen.classList.add('fade-out');
                    setTimeout(() => { 
                        loadingScreen.classList.add('d-none');
                        document.body.classList.remove('site-locked');
                    }, 800);
                }, 2000); // Show loading screen for 2 seconds
            }, 100);
        } else {
            gameOverlay.classList.add('hidden');
            setTimeout(() => { document.body.classList.remove('site-locked'); }, 800);
        }
    };

    if(skipBtn) skipBtn.addEventListener('click', unlockSite);

    // Global Wrapper to start games from HTML click
    window.startGame = (gameType) => {
        gameMenu.classList.add('d-none');
        backBtn.classList.remove('d-none');
        
        if(gameType === 'memory') {
            subtitle.textContent = "Match all pairs to unlock!";
            memoryBoard.classList.remove('d-none');
            initMemoryGame();
        } else if(gameType === 'tictactoe') {
            subtitle.textContent = "Beat the Barista Bot!";
            tictactoeBoard.classList.remove('d-none');
            tttStatus.classList.remove('d-none');
            initTicTacToe();
        } else if(gameType === 'clicker') {
            subtitle.textContent = "Click 10 times in 5 seconds!";
            clickerGame.classList.remove('d-none');
            initClicker();
        }
    };

    let clickerInterval;
    backBtn.addEventListener('click', () => {
        memoryBoard.classList.add('d-none');
        tictactoeBoard.classList.add('d-none');
        tttStatus.classList.add('d-none');
        clickerGame.classList.add('d-none');
        
        gameMenu.classList.remove('d-none');
        backBtn.classList.add('d-none');
        subtitle.textContent = "Select a game to unlock Aura Cafe!";
        
        if(clickerInterval) clearInterval(clickerInterval);
    });

    // --- 1. Memory Game logic ---
    function initMemoryGame() {
        memoryBoard.innerHTML = '';
        const icons = [
            '<i class="fa-solid fa-mug-hot"></i>', '<i class="fa-solid fa-mug-hot"></i>', 
            '<i class="fa-solid fa-cookie"></i>', '<i class="fa-solid fa-cookie"></i>', 
            '<i class="fa-solid fa-blender"></i>', '<i class="fa-solid fa-blender"></i>', 
            '<i class="fa-solid fa-record-vinyl"></i>', '<i class="fa-solid fa-record-vinyl"></i>'
        ];
        icons.sort(() => 0.5 - Math.random());
        
        let hasFlipped = false, lock = false, first, second, matches = 0;

        function flip() {
            if(lock || this === first) return;
            this.classList.add('flip');
            if(!hasFlipped) { hasFlipped = true; first = this; return; }
            second = this;
            if(first.dataset.icon === second.dataset.icon) {
                first.removeEventListener('click', flip);
                second.removeEventListener('click', flip);
                [hasFlipped, lock, first, second] = [false, false, null, null];
                matches++;
                if(matches === icons.length/2) setTimeout(unlockSite, 800);
            } else {
                lock = true;
                setTimeout(() => {
                    first.classList.remove('flip');
                    second.classList.remove('flip');
                    [hasFlipped, lock, first, second] = [false, false, null, null];
                }, 800);
            }
        }
        icons.forEach(icon => {
            const c = document.createElement('div');
            c.className = 'memory-card';
            c.dataset.icon = icon;
            c.innerHTML = `<div class="memory-card-front">${icon}</div><div class="memory-card-back"></div>`;
            c.addEventListener('click', flip);
            memoryBoard.appendChild(c);
        });
    }

    // --- 2. Tic Tac Toe logic ---
    let tttBoard = [], tttActive = true;
    const wins = [[0,1,2],[3,4,5],[6,7,8], [0,3,6],[1,4,7],[2,5,8], [0,4,8],[2,4,6]];
    
    function initTicTacToe() {
        tttBoard = ['', '', '', '', '', '', '', '', ''];
        tttActive = true;
        tttStatus.textContent = "Your turn! (You are X)";
        document.querySelectorAll('.cell').forEach(c => {
            c.textContent = '';
            c.className = 'cell';
            c.onclick = () => handleTTTClick(c);
        });
    }

    function handleTTTClick(cell) {
        let idx = cell.dataset.idx;
        if(tttBoard[idx] !== '' || !tttActive) return;
        
        tttBoard[idx] = 'X'; cell.textContent = 'X'; cell.classList.add('x');
        if(checkTTTWin()) return;

        tttStatus.textContent = "Barista Bot is thinking...";
        tttActive = false;
        setTimeout(botMoveTTT, 600);
    }

    function botMoveTTT() {
        let empty = tttBoard.map((v, i) => v === '' ? i : null).filter(v => v !== null);
        if(empty.length > 0) {
            let move = empty[Math.floor(Math.random() * empty.length)];
            tttBoard[move] = 'O'; 
            let cell = document.querySelector(`.cell[data-idx="${move}"]`);
            cell.textContent = 'O'; cell.classList.add('o');
            
            if(checkTTTWin()) return;
            tttActive = true;
            tttStatus.textContent = "Your turn! (You are X)";
        }
    }

    function checkTTTWin() {
        let won = false, winner = '';
        for(let i=0; i<wins.length; i++) {
            const [a, b, c] = wins[i];
            if(tttBoard[a] && tttBoard[a] === tttBoard[b] && tttBoard[a] === tttBoard[c]) {
                won = true; winner = tttBoard[a]; break;
            }
        }
        if(won) {
            tttActive = false;
            if(winner === 'X') { tttStatus.textContent = "You win! Unlocking..."; setTimeout(unlockSite, 1000); } 
            else { tttStatus.textContent = "Bot wins! Try again."; setTimeout(initTicTacToe, 2000); }
            return true;
        } else if(!tttBoard.includes('')) {
            tttStatus.textContent = "Draw! Try again."; setTimeout(initTicTacToe, 2000);
            return true;
        }
        return false;
    }

    // --- 3. Coffee Clicker Logic ---
    function initClicker() {
        let clicks = 0, time = 5, active = false;
        const btn = document.getElementById('clickerBtn'), countSpan = document.getElementById('clickerCount'), timeSpan = document.getElementById('clickerTime');
        
        countSpan.textContent = 0; timeSpan.textContent = 5;
        
        btn.onclick = () => {
            if(!active && time > 0) {
                active = true;
                clickerInterval = setInterval(() => {
                    time--; timeSpan.textContent = time;
                    if(time <= 0) {
                        clearInterval(clickerInterval); active = false;
                        if(clicks >= 10) { subtitle.textContent = "You did it! Unlocking..."; setTimeout(unlockSite, 1000); } 
                        else { subtitle.textContent = "Too slow! Try again."; setTimeout(initClicker, 2000); }
                    }
                }, 1000);
            }
            if(active && time > 0) { clicks++; countSpan.textContent = clicks; }
        };
    }

    // 1. Navigation Scroll Effect
    const navbar = document.getElementById('mainNavbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Chatbot Elements
    const chatToggleBtn = document.getElementById('chatToggleBtn');
    const chatWindow = document.getElementById('chatWindow');
    const closeChat = document.getElementById('closeChat');
    const clearChatBtn = document.getElementById('clearChat');
    const chatForm = document.getElementById('chatForm');
    const userInput = document.getElementById('userInput');
    const chatMessages = document.getElementById('chatMessages');
    const chatSuggestions = document.getElementById('chatSuggestions');
    const chatIcon = document.querySelector('.chat-icon');
    const closeIcon = document.querySelector('.close-icon');
    const chatBadge = document.querySelector('.chat-badge');

    let chatOpen = false;
    let chatBusy = false;

    const CHAT_STORAGE_KEY = 'aura_chat_history_v2';
    const MAX_CHAT_HISTORY = 40;
    const WELCOME_MESSAGE = 'Hi there. Welcome to Aura Cafe. Tell me your mood, and I can suggest a drink you might love.';
    const DEFAULT_SUGGESTIONS = [
        'View Menu',
        'What are your hours?',
        'Tell me a joke',
        'Do you have vegan options?'
    ];

    const chatState = {
        history: [],
        mood: null
    };

    // Toggle Chatbot Window
    const toggleChat = () => {
        chatOpen = !chatOpen;
        if (chatOpen) {
            chatWindow.classList.remove('d-none');
            setTimeout(() => {
                chatWindow.classList.add('show');
            }, 10);

            chatIcon.classList.add('d-none');
            closeIcon.classList.remove('d-none');

            if (chatBadge) {
                chatBadge.style.display = 'none';
            }

            userInput.focus();
            scrollToBottom();
        } else {
            chatWindow.classList.remove('show');
            setTimeout(() => {
                chatWindow.classList.add('d-none');
            }, 300);

            closeIcon.classList.add('d-none');
            chatIcon.classList.remove('d-none');
        }
    };

    const scrollToBottom = () => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const formatTime = (dateObj) => {
        return dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const setInputDisabled = (disabled) => {
        userInput.disabled = disabled;
        const submitBtn = chatForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = disabled;
    };

    const persistChat = () => {
        try {
            localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatState.history.slice(-MAX_CHAT_HISTORY)));
        } catch (_error) {
            // Ignore storage errors in private mode or strict browsers.
        }
    };

    const renderSuggestions = (suggestions) => {
        if (!chatSuggestions) return;
        chatSuggestions.innerHTML = '';

        suggestions.forEach((suggestion) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-sm btn-outline-accent rounded-pill fs-xs fw-bold chat-suggestion-btn';
            btn.dataset.suggestion = suggestion;
            btn.textContent = suggestion;
            chatSuggestions.appendChild(btn);
        });
    };

    const appendUserMessage = (text, saveMessage = true, time = new Date()) => {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message user-message d-flex gap-2 mb-3 ms-auto flex-column align-items-end';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble bg-dark text-white p-3 rounded-4 shadow-sm border border-dark';
        bubble.textContent = text;

        const msgTime = document.createElement('small');
        msgTime.className = 'message-time';
        msgTime.textContent = formatTime(time);

        msgDiv.appendChild(bubble);
        msgDiv.appendChild(msgTime);
        chatMessages.appendChild(msgDiv);
        scrollToBottom();

        if (saveMessage) {
            chatState.history.push({ role: 'user', text, time: time.toISOString() });
            persistChat();
        }
    };

    const appendBotMessage = (text, saveMessage = true, time = new Date()) => {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot-message d-flex gap-2 mb-3 flex-column align-items-start';

        const row = document.createElement('div');
        row.className = 'd-flex gap-2';

        const avatar = document.createElement('div');
        avatar.className = 'bot-avatar-sm bg-accent rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-auto';
        avatar.innerHTML = '<i class="fa-solid fa-robot text-dark fs-xs"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble bg-white text-dark p-3 rounded-4 rounded-bottom-left-0 shadow-sm border';
        bubble.textContent = text;

        row.appendChild(avatar);
        row.appendChild(bubble);

        const msgTime = document.createElement('small');
        msgTime.className = 'message-time ms-5';
        msgTime.textContent = formatTime(time);

        msgDiv.appendChild(row);
        msgDiv.appendChild(msgTime);
        chatMessages.appendChild(msgDiv);
        scrollToBottom();

        if (saveMessage) {
            chatState.history.push({ role: 'bot', text, time: time.toISOString() });
            persistChat();
        }
    };

    const showTypingIndicator = () => {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-container d-flex gap-2 mb-3';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="bot-avatar-sm bg-accent rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-auto">
                <i class="fa-solid fa-robot text-dark fs-xs"></i>
            </div>
            <div class="message-bubble bg-white text-dark p-3 rounded-4 rounded-bottom-left-0 shadow-sm border typing-indicator">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        scrollToBottom();
    };

    const removeTypingIndicator = () => {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    };

    const getStoredHistory = () => {
        try {
            const raw = localStorage.getItem(CHAT_STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (_error) {
            return [];
        }
    };

    const resetChat = () => {
        chatState.history = [];
        localStorage.removeItem(CHAT_STORAGE_KEY);
        chatMessages.innerHTML = '';
        appendBotMessage(WELCOME_MESSAGE, true);
        renderSuggestions(DEFAULT_SUGGESTIONS);
    };

    const hydrateChat = () => {
        chatMessages.innerHTML = '';
        const history = getStoredHistory();

        if (history.length === 0) {
            appendBotMessage(WELCOME_MESSAGE, true);
            renderSuggestions(DEFAULT_SUGGESTIONS);
            return;
        }

        chatState.history = history.slice(-MAX_CHAT_HISTORY);
        chatState.history.forEach((entry) => {
            const entryTime = entry.time ? new Date(entry.time) : new Date();
            if (entry.role === 'user') appendUserMessage(entry.text, false, entryTime);
            if (entry.role === 'bot') appendBotMessage(entry.text, false, entryTime);
        });
        renderSuggestions(DEFAULT_SUGGESTIONS);
    };

    // Bot Responses Logic
    const generateBotResponse = (inputText) => {
        const text = inputText.toLowerCase();
        const includesAny = (keywords) => keywords.some((word) => text.includes(word));

        return new Promise((resolve) => {
            setTimeout(() => {
                const happyMoods = ['happy', 'great', 'good', 'excited', 'fantastic', 'wonderful', 'joyful', 'awesome'];
                const sadMoods = ['sad', 'down', 'bad', 'tired', 'exhausted', 'sleepy', 'stressed', 'awful'];
                const chillMoods = ['chill', 'relaxed', 'calm', 'okay', 'fine', 'normal', 'alright'];

                if (includesAny(happyMoods)) {
                    chatState.mood = 'happy';
                    resolve({
                        text: 'Love that energy. Try the Matcha Cloud for a bright, refreshing boost.',
                        suggestions: ['Anything cold?', 'Show me pastries', 'View Menu', 'What is popular?']
                    });
                    return;
                }

                if (includesAny(sadMoods)) {
                    chatState.mood = 'low';
                    resolve({
                        text: 'Sorry today feels heavy. A warm Aura Espresso with a sweet pastry could help.',
                        suggestions: ['Recommend something sweet', 'Do you have decaf?', 'View Menu', 'Tell me a joke']
                    });
                    return;
                }

                if (includesAny(chillMoods)) {
                    chatState.mood = 'chill';
                    resolve({
                        text: 'Nice. Velvet Cold Brew is smooth and easygoing for that mood.',
                        suggestions: ['Any non-coffee drinks?', 'Vegan options', 'View Menu', 'Wi-Fi details']
                    });
                    return;
                }

                if (includesAny(['hello', 'hi', 'hey'])) {
                    resolve({
                        text: 'Hello. Tell me your mood and I will pick a drink for you.',
                        suggestions: ['I am feeling happy', 'I am tired', 'Recommend coffee', 'View Menu']
                    });
                } else if (includesAny(['menu', 'coffee', 'drink', 'recommend'])) {
                    const personalized = chatState.mood === 'happy'
                        ? ' Since you are feeling upbeat, Matcha Cloud is a strong fit.'
                        : chatState.mood === 'low'
                            ? ' Since your mood is low, a warm latte might be best.'
                            : '';
                    resolve({
                        text: 'Top picks: Caramel Macchiato, Mocha Frappuccino, and Strawberry Acai Refresher.' + personalized,
                        suggestions: ['View Menu', 'What is the strongest coffee?', 'Any sugar-free options?', 'Do you have pastries?']
                    });
                } else if (includesAny(['time', 'hours', 'open', 'close'])) {
                    resolve({
                        text: 'We are open daily from 7:00 AM to 8:00 PM.',
                        suggestions: ['Where are you located?', 'Can I order online?', 'Do you have Wi-Fi?', 'View Menu']
                    });
                } else if (includesAny(['location', 'where', 'address'])) {
                    resolve({
                        text: 'You can find us at 123 Coffee Lane in downtown.',
                        suggestions: ['What are your hours?', 'Do you have parking?', 'How busy are mornings?', 'View Menu']
                    });
                } else if (includesAny(['joke', 'funny'])) {
                    resolve({
                        text: 'Why did the coffee file a police report? It got mugged.',
                        suggestions: ['Another joke', 'Recommend a drink', 'View Menu', 'Wi-Fi details']
                    });
                } else if (includesAny(['vegan', 'dairy', 'allergy', 'oat', 'almond'])) {
                    resolve({
                        text: 'Yes. We offer oat milk and almond milk, plus several vegan-friendly drinks and syrups.',
                        suggestions: ['Any nut-free options?', 'Recommend vegan drink', 'View Menu', 'Show pastries']
                    });
                } else if (includesAny(['wifi', 'wi-fi', 'internet'])) {
                    resolve({
                        text: 'Our guest Wi-Fi is Aura_Guest and the password is BreatheEasy.',
                        suggestions: ['What are your hours?', 'Is there outdoor seating?', 'View Menu', 'Tell me a joke']
                    });
                } else if (includesAny(['reward', 'stamp', 'point', 'loyalty'])) {
                    resolve({
                        text: 'Open the Rewards section in the top navigation to track your digital stamps.',
                        suggestions: ['How do stamps work?', 'What can I redeem?', 'View Menu', 'Order online']
                    });
                } else if (includesAny(['order', 'cart', 'buy', 'delivery'])) {
                    resolve({
                        text: 'Go to the Menu section and use Add to build your order.',
                        suggestions: ['View Menu', 'What is popular?', 'Any low-caffeine drinks?', 'Do you have vegan options?']
                    });
                } else if (includesAny(['thanks', 'thank you'])) {
                    resolve({
                        text: 'Happy to help. If you want, I can recommend one drink based on your mood right now.',
                        suggestions: ['Recommend one now', 'View Menu', 'Tell me a joke', 'What are your hours?']
                    });
                } else if (includesAny(['bye', 'goodbye', 'see you'])) {
                    resolve({
                        text: 'See you soon. Have a great day.',
                        suggestions: DEFAULT_SUGGESTIONS
                    });
                } else {
                    resolve({
                        text: 'I can help with menu picks, hours, location, vegan options, rewards, or Wi-Fi.',
                        suggestions: DEFAULT_SUGGESTIONS
                    });
                }
            }, 850 + Math.random() * 500);
        });
    };

    // Quick suggestion function
    window.sendSuggested = (msg) => {
        if (!msg || !userInput) return;
        userInput.value = msg;
        if (typeof chatForm.requestSubmit === 'function') {
            chatForm.requestSubmit();
        } else {
            chatForm.dispatchEvent(new Event('submit', { cancelable: true }));
        }
    };

    chatToggleBtn.addEventListener('click', toggleChat);
    closeChat.addEventListener('click', (e) => {
        e.preventDefault();
        toggleChat();
    });

    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', (e) => {
            e.preventDefault();
            resetChat();
        });
    }

    if (chatSuggestions) {
        chatSuggestions.addEventListener('click', (event) => {
            const btn = event.target.closest('.chat-suggestion-btn');
            if (!btn) return;

            chatSuggestions.querySelectorAll('.chat-suggestion-btn').forEach((el) => el.classList.remove('active'));
            btn.classList.add('active');
            window.sendSuggested(btn.dataset.suggestion || btn.textContent || '');
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && chatOpen) {
            toggleChat();
        }
    });

    // Handle Form Submit
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (chatBusy) return;

        const text = userInput.value.trim();
        if (!text) return;

        const trimmedText = text.slice(0, 300);
        appendUserMessage(trimmedText);
        userInput.value = '';

        chatBusy = true;
        setInputDisabled(true);
        showTypingIndicator();

        const response = await generateBotResponse(trimmedText);

        removeTypingIndicator();
        appendBotMessage(response.text || 'Sorry, I did not catch that.');
        renderSuggestions(response.suggestions && response.suggestions.length ? response.suggestions : DEFAULT_SUGGESTIONS);

        chatBusy = false;
        setInputDisabled(false);
        userInput.focus();
    });

    hydrateChat();

    // 5. Interactive Drink Builder Logic
    const baseOptions = document.querySelectorAll('#baseOptions .outline-retro-btn');
    const milkOptions = document.querySelectorAll('#milkOptions .outline-retro-btn');
    const syrupOptions = document.querySelectorAll('#syrupOptions .outline-retro-btn');
    const snackOptions = document.querySelectorAll('#snackOptions .outline-retro-btn');
    const priceDisplay = document.getElementById('customDrinkPrice');

    const calculatePrice = () => {
        let total = 0;
        
        const activeBase = document.querySelector('#baseOptions .outline-retro-btn.active');
        if (activeBase) total += parseFloat(activeBase.getAttribute('data-price'));

        const activeMilk = document.querySelector('#milkOptions .outline-retro-btn.active');
        if (activeMilk) total += parseFloat(activeMilk.getAttribute('data-price'));

        const activeSyrups = document.querySelectorAll('#syrupOptions .outline-retro-btn.active');
        activeSyrups.forEach(syrup => {
            total += parseFloat(syrup.getAttribute('data-price'));
        });

        const activeSnacks = document.querySelectorAll('#snackOptions .outline-retro-btn.active');
        activeSnacks.forEach(snack => {
            total += parseFloat(snack.getAttribute('data-price'));
        });

        priceDisplay.textContent = `$${total.toFixed(2)}`;
    };

    // Single selection for Base and Milk
    const handleSingleSelect = (buttons) => {
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                calculatePrice();
            });
        });
    };

    // Multiple selection for Syrups & Snacks
    const handleMultiSelect = (buttons) => {
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                btn.classList.toggle('active');
                calculatePrice();
            });
        });
    };

    if(baseOptions.length > 0) {
        handleSingleSelect(baseOptions);
        handleSingleSelect(milkOptions);
        handleMultiSelect(syrupOptions);
        handleMultiSelect(snackOptions);
        calculatePrice(); // Initial calculation
    }

    // 6. Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));
});

// 7. Drink Modal Logic
    const drinkData = {
        'macchiato': {
            title: 'Caramel Macchiato',
            image: './images/macchiato_img.png',
            ingredients: 'Freshly steamed milk, vanilla-flavored syrup, espresso, caramel drizzle.'
        },
        'frappuccino': {
            title: 'Mocha Frappuccino®',
            image: './images/frappuccino_img.png',
            ingredients: 'Ice, whole milk, coffee Frappuccino syrup, mocha sauce, whipped cream.'
        },
        'refresher': {
            title: 'Strawberry Açaí Refresher',
            image: './images/refresher_img.png',
            ingredients: 'Ice, Strawberry Açaí base, white grape juice concentrate, freeze-dried strawberries.'
        },
        'cakepop': {
            title: 'Birthday Cake Pop',
            image: './images/cakepop_img.png',
            ingredients: 'Vanilla cake, vanilla icing, white sprinkles.'
        }
    };

    window.openDrinkModal = (drinkKey) => {
        const data = drinkData[drinkKey];
        if(!data) return;
        document.getElementById('modalDrinkImg').src = data.image;
        document.getElementById('modalDrinkTitle').textContent = data.title;
        let subtitleLabel = document.getElementById('modalSubtitle');
        if(subtitleLabel) subtitleLabel.textContent = 'Ingredients:';
        document.getElementById('modalDrinkIngredients').textContent = data.ingredients;
        
        let modalEl = document.getElementById('drinkModal');
        let modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
    };

    const merchData = {
        'beans': {
            title: 'Signature Beans',
            image: './images/merch_beans_img.png',
            desc: '12oz whole bean. Elegant notes of dark chocolate and cherry. Ethically sourced and freshly roasted in-house.'
        },
        'mug': {
            title: 'Ceramic Aura Mug',
            image: './images/merch_mug_img.png',
            desc: '14oz matte ceramic mug with an elegant minimalist design. The perfect vessel for your morning brew.'
        },
        'tote': {
            title: 'Canvas Tote Bag',
            image: './images/merch_tote_img.png',
            desc: 'Eco-friendly organic cotton tote for all your daily needs. Features the minimal Aura branding and durable straps.'
        }
    };

    window.openMerchModal = (merchKey) => {
        const data = merchData[merchKey];
        if(!data) return;
        document.getElementById('modalDrinkImg').src = data.image;
        document.getElementById('modalDrinkTitle').textContent = data.title;
        let subtitleLabel = document.getElementById('modalSubtitle');
        if(subtitleLabel) subtitleLabel.textContent = 'Description:';
        document.getElementById('modalDrinkIngredients').textContent = data.desc;
        
        let modalEl = document.getElementById('drinkModal');
        let modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
    };

    // 8. Gamification Logic
    let currentStamps = 3;
    const maxStamps = 8;
    
    window.renderStamps = () => {
        const grid = document.getElementById('stampGrid');
        if(!grid) return;
        grid.innerHTML = '';
        for(let i=0; i<maxStamps; i++) {
            let slot = document.createElement('div');
            slot.className = 'col-3 d-flex justify-content-center';
            let inner = document.createElement('div');
            inner.className = `stamp-slot shadow-sm ${i < currentStamps ? 'stamped' : ''}`;
            inner.innerHTML = i < currentStamps ? '<i class="fa-solid fa-mug-hot"></i>' : (i+1);
            slot.appendChild(inner);
            grid.appendChild(slot);
        }
        if (currentStamps >= maxStamps) {
            let msg = document.getElementById('rewardUnlockedMsg');
            if(msg) msg.classList.remove('d-none');
        }
    };
    
    window.addStamp = () => {
        if(currentStamps < maxStamps) {
            currentStamps++;
            renderStamps();
        }
    };

    window.spinWheel = () => {
        const wheel = document.getElementById('spinWheel');
        if(!wheel) return;
        const randomDeg = Math.floor(Math.random() * 360) + 1440; 
        wheel.style.transform = `rotate(${randomDeg}deg)`;
        
        setTimeout(() => {
            let formC = document.getElementById('spinFormContainer');
            let resC = document.getElementById('spinResultContainer');
            if(formC) formC.classList.add('d-none');
            if(resC) resC.classList.remove('d-none');
            const prizes = ["Free Artisan Pastry", "10% Off", "20% Off", "Free Size Upgrade", "Buy 1 Get 1 Free"];
            let winText = document.getElementById('spinWinnings');
            if(winText) winText.textContent = `You won: ${prizes[Math.floor(Math.random() * prizes.length)]}!`;
        }, 4500); // Wait for transition
    };

    renderStamps();

    // 9. Weather Suggestion Logic
    const weatherData = [
        { temp: '12°C', icon: 'fa-cloud-rain', text: 'Chilly & rainy — Perfect day for a Hot Caramel Macchiato.' },
        { temp: '25°C', icon: 'fa-sun', text: 'Warm & sunny — Cool off with an Iced Peach Green Tea.' },
        { temp: '16°C', icon: 'fa-cloud', text: 'Overcast — Treat yourself to a warm Mocha Frappuccino.' },
        { temp: '18°C', icon: 'fa-cloud-sun', text: 'Breezy — A great afternoon for our Signature Espresso.' },
        { temp: '22°C', icon: 'fa-sun', text: 'Sunny skies — Try our organic seasonal refreshers.' }
    ];
    let dailyWeather = weatherData[Math.floor(Math.random() * weatherData.length)];
    let wIcon = document.getElementById('weatherIcon');
    let wText = document.getElementById('weatherText');
    if(wIcon && wText) {
        wIcon.className = `fa-solid ${dailyWeather.icon} text-accent fs-5`;
        wText.textContent = `${dailyWeather.temp} — ${dailyWeather.text}`;
    }

    // 10. Countdown Timer
    let targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 4); // Example: 4 days from now
    targetDate.setHours(19, 0, 0, 0);

    const updateCountdown = () => {
        let now = new Date().getTime();
        let distance = targetDate.getTime() - now;
        if(distance < 0) return;
        
        let d = Math.floor(distance / (1000 * 60 * 60 * 24));
        let h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        let m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        
        let cDays = document.getElementById('cdDays');
        let cHours = document.getElementById('cdHours');
        let cMins = document.getElementById('cdMins');
        
        if(cDays) cDays.textContent = d < 10 ? '0'+d : d;
        if(cHours) cHours.textContent = h < 10 ? '0'+h : h;
        if(cMins) cMins.textContent = m < 10 ? '0'+m : m;
    };
    setInterval(updateCountdown, 60000); // UI updates every minute
    updateCountdown(); // Call immediately on load

    // 11. Menu Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => {
                b.classList.remove('btn-light', 'active');
                b.classList.add('btn-outline-light');
            });
            btn.classList.remove('btn-outline-light');
            btn.classList.add('btn-light', 'active');
            
            const filter = btn.getAttribute('data-filter');
            
            menuItems.forEach(item => {
                item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                item.style.opacity = '0';
                item.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    if(filter === 'all' || item.getAttribute('data-category') === filter) {
                        item.classList.remove('d-none');
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        item.classList.add('d-none');
                    }
                }, 300);
            });
        });
    });

    window.addToCart = (name, price) => {
        alert(`Successfully added ${name} to your cart for $${price.toFixed(2)}!\n\n(This is a demo button)`);
    };

    // 12. Accessibility: Font Size
    let currentScale = 1;
    const updateFontSize = () => {
        document.documentElement.style.fontSize = `${currentScale * 16}px`;
    };
    document.getElementById('btnFontUp')?.addEventListener('click', () => {
        if(currentScale < 1.4) { currentScale += 0.1; updateFontSize(); }
    });
    document.getElementById('btnFontDown')?.addEventListener('click', () => {
        if(currentScale > 0.8) { currentScale -= 0.1; updateFontSize(); }
    });

    // 13. Accessibility: High Contrast
    window.toggleContrast = () => {
        document.body.classList.toggle('high-contrast');
    };

    // 14. i18n Simple Translation Toggle
    let currentLang = 'en';
    const translations = {
        en: {
            navAbout: 'About',
            navOrigins: 'Origins',
            navTeam: 'Team',
            navCommunity: 'Community',
            heroTitle: 'Awaken Your',
            heroPassion: 'Senses',
            ourStory: 'Our Story',
            menuTitle: 'Aura Menu'
        },
        es: {
            navAbout: 'Nosotros',
            navOrigins: 'Orígenes',
            navTeam: 'Equipo',
            navCommunity: 'Comunidad',
            heroTitle: 'Despierta tus',
            heroPassion: 'Sentidos',
            ourStory: 'Nuestra Historia',
            menuTitle: 'Menú Aura'
        }
    };
    window.toggleLang = () => {
        currentLang = currentLang === 'en' ? 'es' : 'en';
        document.getElementById('btnLang').textContent = currentLang.toUpperCase();
        
        const setTxt = (id, txt) => { if(document.getElementById(id)) document.getElementById(id).textContent = txt; };
        
        setTxt('navAbout', translations[currentLang].navAbout);
        setTxt('navOrigins', translations[currentLang].navOrigins);
        setTxt('navTeam', translations[currentLang].navTeam);
        setTxt('navCommunity', translations[currentLang].navCommunity);
        setTxt('heroTitleText', translations[currentLang].heroTitle);
        setTxt('heroPassionText', translations[currentLang].heroPassion);
        setTxt('ourStoryText', translations[currentLang].ourStory);
        setTxt('menuTitleText', translations[currentLang].menuTitle);
    };
