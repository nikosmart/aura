document.addEventListener('DOMContentLoaded', () => {
  window.App = {
    currentView: 'dashboard',
    chartInstance: null,
    onboardingStep: 1,
    
    init: () => {
      const data = window.DB.load();
      const onboardingScreen = document.getElementById('onboarding');
      const dashboardScreen = document.getElementById('dashboard');
      
      if (!data.onboardingDone) {
        onboardingScreen.classList.add('active');
        const aiText = document.getElementById('onboarding-ai-text');
        const input = document.getElementById('initial-goal-input');
        
        document.getElementById('btn-submit-goal').addEventListener('click', () => {
          const text = input.value.trim();
          if(!text) return;
          
          if(window.App.onboardingStep === 1) {
            window.AudioUI.message();
            data.profile.biggestStruggle = text;
            if(text.toLowerCase().includes('dług')) data.profile.debt = 1000;
            
            aiText.textContent = "Słyszę Cię. Zaczynamy od zera. Będę Cię pilnował każdego dnia. Najpierw ogarniemy Twoje długi, nauczę Cię płacić podatki i załatwiać sprawy urzędowe. Nie jesteś sam. Gotowy na zmianę?";
            input.value = '';
            input.placeholder = "Wpisz 'Gotowy'...";
            window.App.onboardingStep = 2;
          } else if(window.App.onboardingStep === 2) {
            window.AudioUI.success();
            data.onboardingDone = true;
            data.activeGoal = 'Wyjście z chaosu i ustatkowanie życia';
            window.DB.save(data);
            
            onboardingScreen.classList.remove('active');
            setTimeout(() => {
              dashboardScreen.classList.add('active');
              window.App.renderView('dashboard');
            }, 600);
          }
        });
      } else {
        dashboardScreen.classList.add('active');
        window.App.renderView('dashboard');
      }

      document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
          const view = e.currentTarget.getAttribute('data-view');
          if(view) window.App.renderView(view);
          document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
          e.currentTarget.classList.add('active');
        });
      });

      const chatOverlay = document.getElementById('consciousness-overlay');
      document.addEventListener('click', (e) => {
        if(e.target.closest('#btn-consciousness')) {
          chatOverlay.classList.add('open');
          const data = window.DB.load();
          const chatHistory = document.getElementById('chat-history');
          if (chatHistory.children.length === 0) {
            window.App.appendChatMessage('ai', `Jestem. Sprawdzałem Twoje finanse. Co dzisiaj robimy, żeby naprawić ten bałagan? Pytaj o wszystko – podatki, pocztę, budżet.`);
          }
        }
        if(e.target.closest('#btn-close-chat')) chatOverlay.classList.remove('open');
        if(e.target.closest('#btn-send-chat')) window.App.sendChat();
      });

      document.getElementById('chat-input')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') window.App.sendChat();
      });
    },

    renderView: (viewName) => {
      window.App.currentView = viewName;
      const data = window.DB.load();
      const container = document.getElementById('main-container');
      
      if(window.App.chartInstance) {
        window.App.chartInstance.destroy();
        window.App.chartInstance = null;
      }
      
      switch(viewName) {
        case 'dashboard': container.innerHTML = window.Views.renderDashboard(data); break;
        case 'finances': 
          container.innerHTML = window.Views.renderFinances(data); 
          setTimeout(() => window.App.initFinanceChart(data), 100);
          break;
        case 'time': container.innerHTML = window.Views.renderTime(data); break;
        case 'fitness': container.innerHTML = window.Views.renderFitness(data); break;
        case 'diet': container.innerHTML = window.Views.renderDiet(data); break;
        case 'education': container.innerHTML = window.Views.renderEducation(data); break;
        case 'business': container.innerHTML = window.Views.renderBusiness(data); break;
        case 'faith': container.innerHTML = window.Views.renderFaith(data); break;
        case 'car': container.innerHTML = window.Views.renderCar(data); break;
        case 'home': container.innerHTML = window.Views.renderHome(data); break;
        case 'books': container.innerHTML = window.Views.renderBooks(data); break;
        case 'dreams': container.innerHTML = window.Views.renderDreams(data); break;
        case 'family': container.innerHTML = window.Views.renderFamily(data); break;
        default: container.innerHTML = '<h2>Błąd 404</h2>'; break;
      }
    },

    initFinanceChart: (data) => {
      const canvas = document.getElementById('financeChart');
      if(!canvas) return;
      const ctx = canvas.getContext('2d');
      const expenses = data.finances.filter(f => f.type === 'expense');
      const cats = {};
      expenses.forEach(e => { cats[e.category] = (cats[e.category] || 0) + parseFloat(e.amount); });
      if(Object.keys(cats).length === 0) cats['Brak wydatków'] = 1;

      window.App.chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(cats),
          datasets: [{
            data: Object.values(cats),
            backgroundColor: ['#00f2fe', '#4facfe', '#ff4b4b', '#ff9100', '#a0a5ba'],
            borderWidth: 0, hoverOffset: 4
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#ffffff', font: { family: 'Outfit', size: 12 } } } } }
      });
    },

    addItem: (collection) => {
      const form = document.getElementById(`form-${collection}`);
      const formData = new FormData(form);
      const item = Object.fromEntries(formData.entries());
      window.DB.add(collection, item);
      window.AudioUI.success();
      window.App.renderView(collection);
    },

    deleteItem: (collection, id) => {
      if(confirm('Na pewno?')) {
        window.DB.remove(collection, id);
        window.AudioUI.click();
        window.App.renderView(collection);
      }
    },

    sendChat: () => {
      const chatInput = document.getElementById('chat-input');
      const text = chatInput.value.trim();
      if (text) {
        window.App.appendChatMessage('user', text);
        chatInput.value = '';
        
        setTimeout(() => {
          const t = text.toLowerCase();
          
          if (t.includes('podatki') || t.includes('pit')) {
            window.App.appendChatMessage('ai', 'Podatki to podstawa. Jako osoba pracująca, co roku do końca kwietnia składasz PIT. Jeśli masz umowę o pracę/zlecenie, pracodawca wysyła Ci PIT-11, a Ty logujesz się na podatki.gov.pl i jednym kliknięciem zatwierdzasz swój PIT-37. Dodałem Ci ten proces do modułu Edukacja jako zadanie.');
            window.DB.add('education', { course: 'Zrozumienie Podatków PIT', progress: 'Do zrobienia' });
          } 
          else if (t.includes('list') || t.includes('poczta')) {
             window.App.appendChatMessage('ai', 'Wysyłanie listu to nic trudnego. Kupujesz kopertę, w prawym dolnym rogu piszesz DO KOGO wysyłasz (Imię, Nazwisko, Ulica, Kod Pocztowy, Miasto). W lewym górnym rogu wpisujesz NADAWCĘ (czyli siebie). Idziesz na pocztę i mówisz "poproszę poleconym" - dostaniesz karteczkę do śledzenia.');
          }
          else if (t.includes('wydałem') || t.includes('kupiłem') || t.includes('zapłaciłem')) {
            window.DB.add('finances', { name: 'Automatyczny Wydatek (Z Czatu)', category: 'Inne', type: 'expense', amount: 50 });
            window.App.appendChatMessage('ai', 'Zaksięgowane. Uważaj na wydatki. Twój dług sam się nie spłaci. Sprawdź panel Finanse.');
            if(window.App.currentView === 'finances') window.App.renderView('finances');
          } 
          else if (t.includes('dlugi') || t.includes('dług')) {
            window.App.appendChatMessage('ai', 'Słuchaj uważnie: zastosujemy metodę Kuli Śnieżnej. Wypiszesz mi wszystkie swoje długi od najmniejszego do największego. Będziesz nadpłacał najmniejszy, płacąc minimum na resztę. Pokażę Ci, że to wygrasz.');
          }
          else if (t.includes('zjadłem')) {
             window.DB.add('diet', { meal: 'Szybki Posiłek', kcal: 500, protein: 20 });
             window.App.appendChatMessage('ai', 'Wpisane w dziennik. Zadbaj dzisiaj o więcej białka.');
             if(window.App.currentView === 'diet') window.App.renderView('diet');
          }
          else if (t.includes('nie chce mi sie') || t.includes('chaos')) {
             window.App.appendChatMessage('ai', 'Wiem. Ale uciekanie przed odpowiedzialnością stworzyło ten chaos. Wstawaj. Zrób jedną, najmniejszą rzecz z listy w module Dom. Pamiętaj - jestem tu dla Ciebie, ale Ty musisz ruszyć rękami.');
          }
          else {
            window.App.appendChatMessage('ai', 'Przeanalizowałem to. Rozbijemy to na mniejsze kroki. Skup się teraz na wykonaniu najbliższego zadania z Dashboardu.');
          }
        }, 1500);
      }
    },

    appendChatMessage: (sender, text) => {
      const chatHistory = document.getElementById('chat-history');
      const msgDiv = document.createElement('div');
      msgDiv.className = `chat-msg ${sender}`;
      msgDiv.textContent = text;
      chatHistory.appendChild(msgDiv);
      chatHistory.scrollTop = chatHistory.scrollHeight;
      if (sender === 'ai' && window.AudioUI) window.AudioUI.message();
    }
  };

  window.App.init();
});
