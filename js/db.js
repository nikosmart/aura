const DB_KEY = 'aura_os_db';

const defaultData = {
  onboardingDone: false,
  activeGoal: null,
  profile: {
    age: 20,
    status: 'chaos', // chaos, learning, stable, thriving
    debt: 0,
    biggestStruggle: ''
  },
  settings: {
    diet: { targetKcal: 2500, targetProtein: 160, targetCarbs: 250, targetFats: 70, targetWater: 3000 },
    finance: { monthlyBudget: 5000, savingsTarget: 1500 }
  },
  finances: [],
  diet: [],
  fitness: [],
  time: [],
  education: [
    { id: 'edu1', date: new Date().toISOString().split('T')[0], course: 'Podstawy Dorosłości: Jak wysłać list polecony?', progress: 'Planowane' },
    { id: 'edu2', date: new Date().toISOString().split('T')[0], course: 'Podstawy Dorosłości: Rozliczanie PIT', progress: 'Planowane' }
  ],
  business: [],
  faith: [],
  car: [],
  home: [],
  books: [],
  dreams: [],
  family: []
};

window.DB = {
  load: () => {
    try {
      const data = localStorage.getItem(DB_KEY);
      if(!data) return defaultData;
      const parsed = JSON.parse(data);
      if(!parsed.profile) parsed.profile = defaultData.profile;
      return parsed;
    } catch(e) {
      return defaultData;
    }
  },
  save: (data) => {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  },
  add: (collection, item) => {
    const data = window.DB.load();
    if (!data[collection]) data[collection] = [];
    data[collection].push({ id: Date.now().toString(), date: new Date().toISOString().split('T')[0], ...item });
    window.DB.save(data);
    return data;
  },
  remove: (collection, id) => {
    const data = window.DB.load();
    if (!data[collection]) return data;
    data[collection] = data[collection].filter(i => i.id !== id);
    window.DB.save(data);
    return data;
  },
  update: (collection, id, updates) => {
    const data = window.DB.load();
    if (!data[collection]) return data;
    data[collection] = data[collection].map(i => i.id === id ? { ...i, ...updates } : i);
    window.DB.save(data);
    return data;
  },
  updateProfile: (updates) => {
    const data = window.DB.load();
    data.profile = { ...data.profile, ...updates };
    window.DB.save(data);
    return data;
  }
};
