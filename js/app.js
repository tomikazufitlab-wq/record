// アプリ初期化・ルーティング

const App = {
  currentPage: 'dashboard',

  init() {
    ExerciseModel.init();
    this.navigate('dashboard');
  },

  navigate(page, params = {}) {
    this.currentPage = page;

    // ナビのアクティブ状態更新
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.toggle('nav__link--active', link.dataset.page === page);
    });

    switch (page) {
      case 'dashboard':
        DashboardView.render();
        break;
      case 'form':
        LogFormView.render(params.logId || null);
        break;
      case 'list':
        LogListView.render();
        break;
      case 'stats':
        StatsView.render();
        break;
    }

    window.scrollTo(0, 0);
  },
};

document.addEventListener('DOMContentLoaded', () => {
  // ナビゲーションのクリックハンドラ
  document.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      App.navigate(link.dataset.page);
    });
  });

  App.init();
});
