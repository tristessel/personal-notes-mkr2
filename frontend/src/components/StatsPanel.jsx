function StatsPanel({ stats }) {
  return (
    <section className="stats-grid">
      <div className="stat-card">
        <span>Усього нотаток</span>
        <strong>{stats.total || 0}</strong>
      </div>

      <div className="stat-card">
        <span>Створено</span>
        <strong>{stats.created || 0}</strong>
      </div>

      <div className="stat-card">
        <span>Завершено</span>
        <strong>{stats.completed || 0}</strong>
      </div>

      <div className="stat-card">
        <span>Видалено</span>
        <strong>{stats.deleted || 0}</strong>
      </div>
    </section>
  );
}

export default StatsPanel;