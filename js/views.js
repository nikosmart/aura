window.Views = {
  
  // --- HELPERS ---
  renderTable: (collection, data, columns) => {
    const list = data[collection] || [];
    return `
      <div class="glass-panel" style="overflow-x: auto;">
        <table class="aura-table">
          <thead>
            <tr>${columns.map(c => `<th>${c.label}</th>`).join('')}<th>Akcje</th></tr>
          </thead>
          <tbody>
            ${list.length === 0 ? `<tr><td colspan="${columns.length + 1}" style="text-align:center; padding: 20px;">Brak wpisów.</td></tr>` : ''}
            ${list.slice().reverse().map(item => `
              <tr>
                ${columns.map(c => `<td>${item[c.key] || '-'}</td>`).join('')}
                <td><button class="btn-del" onclick="window.App.deleteItem('${collection}', '${item.id}')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderForm: (collection, inputs) => {
    return `
      <div class="glass-panel form-panel" style="margin-bottom: 24px;">
        <h3 style="margin-bottom:15px; font-size:1.1rem;">Nowy wpis</h3>
        <form id="form-${collection}" onsubmit="event.preventDefault(); window.App.addItem('${collection}')" style="display:flex; gap:15px; flex-wrap:wrap; align-items: flex-end;">
          ${inputs.map(inp => `
            <div class="input-group">
              <label>${inp.label}</label>
              ${inp.type === 'select' 
                ? `<select name="${inp.name}" required class="glass-input">${inp.options.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}</select>`
                : `<input type="${inp.type}" name="${inp.name}" placeholder="${inp.label}" ${inp.required !== false ? 'required' : ''} class="glass-input" ${inp.step ? 'step="'+inp.step+'"' : ''}>`
              }
            </div>
          `).join('')}
          <button type="submit" class="glass-btn" style="background: var(--accent-purple); height: 44px; border:none; padding: 0 30px;">Zapisz</button>
        </form>
      </div>
    `;
  },

  renderAiAdvisor: (title, text) => {
    return `
      <div class="ai-advisor-card">
        <div class="ai-advisor-header">
          <div class="orb-small"></div>
          ${title}
        </div>
        <div class="ai-advisor-text">${text}</div>
      </div>
    `;
  },

  // --- SPECIALIZED MODULES ---

  renderDashboard: (data) => {
    const finTotal = data.finances.reduce((acc, curr) => acc + (curr.type === 'income' ? parseFloat(curr.amount) : -parseFloat(curr.amount)), 0);
    const dreamsCount = data.dreams.length;
    return `
      <header class="top-header">
        <div><h2>Przegląd Systemu</h2><p class="subtitle">Witaj w centrum dowodzenia Aura OS.</p></div>
        <div class="header-actions">
          <button class="glass-btn pulse-btn" id="btn-consciousness">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>
            Porozmawiaj ze Świadomością
          </button>
        </div>
      </header>
      <div class="expert-grid" style="grid-template-columns: 1fr; margin-bottom: 24px;">
        <div class="kpi-row" style="margin:0;">
          <div class="kpi-card"><div class="kpi-title">Bilans Finansowy</div><div class="kpi-value ${finTotal >= 0 ? 'green' : 'red'}">${finTotal.toLocaleString('pl-PL')} PLN</div></div>
          <div class="kpi-card"><div class="kpi-title">Marzenia w toku</div><div class="kpi-value" style="color: var(--accent-purple)">${dreamsCount}</div></div>
          <div class="kpi-card"><div class="kpi-title">Status Dnia</div><div class="kpi-value" style="color: var(--accent-cyan)">W normie</div></div>
        </div>
      </div>
      ${data.activeGoal ? `
      <section class="glass-panel dynamic-goal-panel">
        <div class="panel-header"><h3><span class="gradient-text">Główny Cel:</span> ${data.activeGoal}</h3></div>
        <p style="color:var(--text-muted); margin-bottom: 15px;">Twoja kopia świadomości optymalizuje ścieżkę do tego celu we wszystkich dziedzinach.</p>
        <div class="progress-track"><div class="progress-fill" style="width: 35%"></div></div>
      </section>` : ''}
    `;
  },

  renderFinances: (data) => {
    const inc = data.finances.filter(f => f.type === 'income').reduce((a, b) => a + parseFloat(b.amount), 0);
    const exp = data.finances.filter(f => f.type === 'expense').reduce((a, b) => a + parseFloat(b.amount), 0);
    const bal = inc - exp;
    
    // AI Logic for Finance
    const ratio = inc > 0 ? (exp / inc * 100).toFixed(0) : 0;
    let aiMsg = `Wydajesz ${ratio}% swoich przychodów. `;
    if(ratio > 80) aiMsg += "Jesteś blisko granicy budżetu. Zastanów się nad optymalizacją wydatków konsumpcyjnych.";
    else if (ratio > 0) aiMsg += "Twój budżet jest stabilny. Masz dobrą poduszkę do oszczędzania na swoje główne cele.";
    else aiMsg += "Dodaj swoje pierwsze przychody, abym mógł analizować Twój kapitał.";

    return `
      <header class="top-header">
        <div><h2>Prywatny Bankier</h2><p class="subtitle">Zaawansowana analityka kapitału i optymalizacja budżetu.</p></div>
      </header>
      
      <div class="kpi-row">
        <div class="kpi-card"><div class="kpi-title">Przychody (MC)</div><div class="kpi-value green">+${inc.toLocaleString('pl-PL')}</div></div>
        <div class="kpi-card"><div class="kpi-title">Wydatki (MC)</div><div class="kpi-value red">-${exp.toLocaleString('pl-PL')}</div></div>
        <div class="kpi-card"><div class="kpi-title">Kapitał Wolny</div><div class="kpi-value">${bal.toLocaleString('pl-PL')}</div></div>
      </div>

      <div class="expert-grid">
        <div class="left-col">
          ${window.Views.renderForm('finances', [
            {name:'name', label:'Opis Transakcji', type:'text'}, 
            {name:'category', label:'Kategoria', type:'select', options:[{value:'Praca',label:'Praca'}, {value:'Auto',label:'Auto'}, {value:'Jedzenie',label:'Jedzenie'}, {value:'Rozrywka',label:'Rozrywka'}, {value:'Inne',label:'Inne'}]}, 
            {name:'type', label:'Typ', type:'select', options:[{value:'expense',label:'Wydatek'}, {value:'income',label:'Przychód'}]}, 
            {name:'amount', label:'Kwota PLN', type:'number', step:'0.01'}
          ])}
          ${window.Views.renderTable('finances', data, [{key:'date', label:'Data'}, {key:'name', label:'Opis'}, {key:'category', label:'Kategoria'}, {key:'type', label:'Typ'}, {key:'amount', label:'Kwota'}])}
        </div>
        <div class="right-col">
          ${window.Views.renderAiAdvisor('Bankier AI', aiMsg)}
          <div class="glass-panel" style="margin-top: 24px; padding: 20px;">
            <h4 style="margin-bottom:15px;">Dystrybucja Wydatków</h4>
            <div style="height: 250px;">
              <canvas id="financeChart"></canvas>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderDiet: (data) => {
    // Bezpieczne ładowanie ustawień dla starszych wersji bazy danych
    if (!data.settings) data.settings = { diet: { targetKcal: 2500, targetProtein: 160, targetCarbs: 250, targetFats: 70, targetWater: 3000 } };
    const set = data.settings.diet;
    
    // Calculate today's intake
    const today = new Date().toISOString().split('T')[0];
    const todaysMeals = data.diet.filter(m => m.date === today);
    
    const consumed = todaysMeals.reduce((acc, m) => {
      return {
        kcal: acc.kcal + (parseFloat(m.kcal) || 0),
        p: acc.p + (parseFloat(m.protein) || 0),
        c: acc.c + (parseFloat(m.carbs) || 0),
        f: acc.f + (parseFloat(m.fats) || 0),
        w: acc.w + (parseFloat(m.water) || 0)
      };
    }, {kcal:0, p:0, c:0, f:0, w:0});

    const pPct = Math.min(100, (consumed.p / set.targetProtein) * 100);
    const cPct = Math.min(100, (consumed.c / set.targetCarbs) * 100);
    const fPct = Math.min(100, (consumed.f / set.targetFats) * 100);
    const kPct = Math.min(100, (consumed.kcal / set.targetKcal) * 100);
    const wPct = Math.min(100, (consumed.w / set.targetWater) * 100);

    let aiMsg = `Spożyłeś ${consumed.kcal} kcal z ${set.targetKcal} kcal. `;
    if(consumed.kcal > set.targetKcal) aiMsg += "Przekroczyłeś limit kaloryczny. Skoncentruj się na regeneracji i nawodnieniu.";
    else if(consumed.p < set.targetProtein * 0.5 && todaysMeals.length > 0) aiMsg += "Zadbaj o podaż białka w kolejnym posiłku, aby utrzymać masę mięśniową.";
    else aiMsg += "Jesteś na dobrej drodze do utrzymania perfekcyjnej sylwetki.";

    return `
      <header class="top-header">
        <div><h2>Klinika Żywienia</h2><p class="subtitle">Zarządzaj makroskładnikami z chirurgiczną precyzją.</p></div>
      </header>

      <div class="kpi-row">
        <div class="kpi-card"><div class="kpi-title">Kalorie Pozostałe</div><div class="kpi-value ${set.targetKcal - consumed.kcal < 0 ? 'red' : 'green'}">${Math.max(0, set.targetKcal - consumed.kcal)}</div></div>
        <div class="kpi-card"><div class="kpi-title">Nawodnienie</div><div class="kpi-value" style="color:var(--accent-cyan)">${consumed.w} / ${set.targetWater} ml</div></div>
      </div>

      <div class="expert-grid">
        <div class="left-col">
          ${window.Views.renderForm('diet', [
            {name:'meal', label:'Posiłek / Woda', type:'text'}, 
            {name:'kcal', label:'Kcal', type:'number', required:false}, 
            {name:'protein', label:'Białko (g)', type:'number', required:false}, 
            {name:'carbs', label:'Węgle (g)', type:'number', required:false}, 
            {name:'fats', label:'Tłuszcze (g)', type:'number', required:false},
            {name:'water', label:'Woda (ml)', type:'number', required:false}
          ])}
          ${window.Views.renderTable('diet', data, [{key:'date', label:'Data'}, {key:'meal', label:'Pozycja'}, {key:'kcal', label:'Kcal'}, {key:'protein', label:'Białko (g)'}, {key:'water', label:'Woda (ml)'}])}
        </div>
        <div class="right-col">
          ${window.Views.renderAiAdvisor('Dietetyk AI', aiMsg)}
          
          <div class="glass-panel" style="margin-top: 24px; padding: 20px;">
            <h4 style="margin-bottom:20px;">Realizacja Makro (Dziś)</h4>
            
            <div class="macro-bar-container">
              <div class="macro-header"><span>Kalorie (${consumed.kcal} / ${set.targetKcal})</span><span>${kPct.toFixed(0)}%</span></div>
              <div class="macro-track"><div class="macro-fill kcal" style="width:${kPct}%"></div></div>
            </div>
            
            <div class="macro-bar-container">
              <div class="macro-header"><span>Białko (${consumed.p}g / ${set.targetProtein}g)</span><span>${pPct.toFixed(0)}%</span></div>
              <div class="macro-track"><div class="macro-fill protein" style="width:${pPct}%"></div></div>
            </div>

            <div class="macro-bar-container">
              <div class="macro-header"><span>Węglowodany (${consumed.c}g / ${set.targetCarbs}g)</span><span>${cPct.toFixed(0)}%</span></div>
              <div class="macro-track"><div class="macro-fill carbs" style="width:${cPct}%"></div></div>
            </div>

            <div class="macro-bar-container" style="margin-bottom:0;">
              <div class="macro-header"><span>Tłuszcze (${consumed.f}g / ${set.targetFats}g)</span><span>${fPct.toFixed(0)}%</span></div>
              <div class="macro-track"><div class="macro-fill fats" style="width:${fPct}%"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Remaining modules get a very high quality generalized treatment
  renderGenericExpert: (title, subtitle, collection, data, columns, inputs) => {
    return `
      <header class="top-header">
        <div><h2>${title}</h2><p class="subtitle">${subtitle}</p></div>
      </header>
      <div class="expert-grid">
        <div class="left-col">
          ${window.Views.renderForm(collection, inputs)}
          ${window.Views.renderTable(collection, data, columns)}
        </div>
        <div class="right-col">
          ${window.Views.renderAiAdvisor('Asystent ' + title, 'Twoje dane są na bieżąco monitorowane. Wprowadź nowe logi, aby pomóc mi wyciągnąć statystyki dla tej strefy życia.')}
        </div>
      </div>
    `;
  },

  renderTime: (data) => window.Views.renderGenericExpert('Architekt Czasu', 'Planowanie dni i alokacja zasobów.', 'time', data,
    [{key:'date', label:'Data'}, {key:'title', label:'Zadanie'}, {key:'duration', label:'Czas (h)'}, {key:'priority', label:'Priorytet'}],
    [{name:'title', label:'Zadanie', type:'text'}, {name:'duration', label:'Czas (h)', type:'number', step:'0.5'}, {name:'priority', label:'Priorytet', type:'select', options:[{value:'Wysoki', label:'Wysoki'}, {value:'Średni', label:'Średni'}, {value:'Niski', label:'Niski'}]}]
  ),

  renderFitness: (data) => window.Views.renderGenericExpert('Centrum Dowodzenia Formą', 'Analiza treningów i obciążeń.', 'fitness', data,
    [{key:'date', label:'Data'}, {key:'type', label:'Aktywność'}, {key:'duration', label:'Czas (min)'}],
    [{name:'type', label:'Aktywność (np. Siłownia)', type:'text'}, {name:'duration', label:'Czas (min)', type:'number'}]
  ),

  renderEducation: (data) => window.Views.renderGenericExpert('Akademia Rozwoju', 'Inwestycja w umysł. Status szkoleń.', 'education', data,
    [{key:'date', label:'Data'}, {key:'course', label:'Temat / Kurs'}, {key:'progress', label:'Status'}],
    [{name:'course', label:'Nazwa kursu', type:'text'}, {name:'progress', label:'Status', type:'select', options:[{value:'W trakcie', label:'W trakcie'}, {value:'Ukończone', label:'Ukończone'}]}]
  ),

  renderBusiness: (data) => window.Views.renderGenericExpert('Hub Biznesowy', 'Projekty, firmy, skalowanie.', 'business', data,
    [{key:'date', label:'Data'}, {key:'project', label:'Projekt'}, {key:'status', label:'Status'}],
    [{name:'project', label:'Nazwa Projektu', type:'text'}, {name:'status', label:'Status', type:'select', options:[{value:'Aktywny', label:'Aktywny'}, {value:'Zakończony', label:'Zakończony'}]}]
  ),

  renderFaith: (data) => window.Views.renderGenericExpert('Wymiary Ducha', 'Rozwój duchowy, medytacja, wiara.', 'faith', data,
    [{key:'date', label:'Data'}, {key:'practice', label:'Praktyka'}, {key:'notes', label:'Przemyślenia'}],
    [{name:'practice', label:'Praktyka', type:'text'}, {name:'notes', label:'Twoje myśli...', type:'text'}]
  ),

  renderCar: (data) => window.Views.renderGenericExpert('Flota i Mobilność', 'Koszty, tankowania, serwis maszyn.', 'car', data,
    [{key:'date', label:'Data'}, {key:'service', label:'Wydatek'}, {key:'cost', label:'Koszt (PLN)'}, {key:'mileage', label:'Przebieg (km)'}],
    [{name:'service', label:'Co zrobiono?', type:'text'}, {name:'cost', label:'Koszt', type:'number', step:'0.01'}, {name:'mileage', label:'Przebieg', type:'number'}]
  ),

  renderHome: (data) => window.Views.renderGenericExpert('Baza Główna', 'Zarządzanie domem, rachunki, zasoby.', 'home', data,
    [{key:'date', label:'Data'}, {key:'task', label:'Zadanie'}, {key:'status', label:'Status'}],
    [{name:'task', label:'Opis zadania', type:'text'}, {name:'status', label:'Status', type:'select', options:[{value:'Zrobione', label:'Zrobione'}, {value:'Do zrobienia', label:'Do zrobienia'}]}]
  ),

  renderBooks: (data) => window.Views.renderGenericExpert('Biblioteka Wiedzy', 'Lektury rozwijające Twoją świadomość.', 'books', data,
    [{key:'title', label:'Tytuł'}, {key:'author', label:'Autor'}, {key:'status', label:'Status'}],
    [{name:'title', label:'Tytuł', type:'text'}, {name:'author', label:'Autor', type:'text'}, {name:'status', label:'Status', type:'select', options:[{value:'Do przeczytania', label:'Do przeczytania'}, {value:'W trakcie', label:'W trakcie'}, {value:'Przeczytane', label:'Przeczytane'}]}]
  ),

  renderDreams: (data) => window.Views.renderGenericExpert('Mapa Marzeń', 'Twoja lista celów do zdobycia.', 'dreams', data,
    [{key:'title', label:'Marzenie'}, {key:'targetDate', label:'Planowana data'}],
    [{name:'title', label:'Co chcesz osiągnąć?', type:'text'}, {name:'targetDate', label:'Kiedy?', type:'date'}]
  ),

  renderFamily: (data) => window.Views.renderGenericExpert('Rodzina i Relacje', 'Czas dla bliskich, ważne wydarzenia.', 'family', data,
    [{key:'date', label:'Data'}, {key:'event', label:'Wydarzenie'}, {key:'person', label:'Osoba'}],
    [{name:'event', label:'Okazja', type:'text'}, {name:'person', label:'Z kim?', type:'text'}]
  )
};
