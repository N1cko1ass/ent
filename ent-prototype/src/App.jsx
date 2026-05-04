import { useState, useEffect, useCallback } from "react";
import { SUBJECTS, getTestQuestions } from "./questions";
import "./App.css";

// ─── Mock "DB" in localStorage ───────────────────────────────────────────────
const DB = {
  getUser: (email) => {
    const users = JSON.parse(localStorage.getItem("ent_users") || "{}");
    return users[email] || null;
  },
  createUser: (email, password, name) => {
    const users = JSON.parse(localStorage.getItem("ent_users") || "{}");
    users[email] = { email, password, name, paid: false, attempts: [] };
    localStorage.setItem("ent_users", JSON.stringify(users));
    return users[email];
  },
  updateUser: (email, data) => {
    const users = JSON.parse(localStorage.getItem("ent_users") || "{}");
    users[email] = { ...users[email], ...data };
    localStorage.setItem("ent_users", JSON.stringify(users));
    return users[email];
  },
  saveAttempt: (email, attempt) => {
    const users = JSON.parse(localStorage.getItem("ent_users") || "{}");
    if (!users[email]) return;
    users[email].attempts = [attempt, ...(users[email].attempts || [])].slice(0, 20);
    localStorage.setItem("ent_users", JSON.stringify(users));
    return users[email];
  },
};

// ─── SCREEN: Landing ─────────────────────────────────────────────────────────
function Landing({ onLogin, onRegister }) {
  return (
    <div className="landing">
      <nav className="nav">
        <div className="nav-logo">ЕНТ<span>Профи</span></div>
        <div className="nav-actions">
          <button className="btn-outline" onClick={onLogin}>Войти</button>
          <button className="btn-primary" onClick={onRegister}>Начать</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-badge">🇰🇿 Подготовка к ЕНТ 2025</div>
        <h1>Сдай ЕНТ<br /><span className="hero-accent">на максимум</span></h1>
        <p>5 предметов · 80+ вопросов · Реальный формат ЕНТ<br />Бесконечные попытки · Разбор каждой ошибки</p>
        <div className="hero-price-block">
          <div className="price-tag">500 ₸</div>
          <div className="price-desc">полный доступ навсегда</div>
        </div>
        <button className="btn-hero" onClick={onRegister}>Попробовать бесплатно →</button>
      </section>

      <section className="features">
        <h2>Всё для успешной сдачи</h2>
        <div className="features-grid">
          {[
            { icon: "📚", title: "5 предметов", desc: "Математика, История Казахстана, Чтение, Физика, Мат. грамотность" },
            { icon: "🔀", title: "Рандомные вопросы", desc: "Каждый тест уникален — вопросы перемешиваются автоматически" },
            { icon: "⏱️", title: "Реальный формат", desc: "40 вопросов · 3 часа · Как на настоящем ЕНТ" },
            { icon: "📊", title: "Аналитика", desc: "История попыток, прогресс по предметам, слабые места" },
            { icon: "💡", title: "Разбор ошибок", desc: "После теста — объяснение каждого неверного ответа" },
            { icon: "♾️", title: "Без лимитов", desc: "Решай сколько хочешь — бесконечные попытки за 500 тенге" },
          ].map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="subjects-preview">
        <h2>Предметы ЕНТ</h2>
        <div className="subjects-row">
          {Object.entries(SUBJECTS).map(([key, s]) => (
            <div className="subject-pill" key={key} style={{ background: s.color + "18", borderColor: s.color + "44", color: s.color }}>
              <span className="pill-short">{s.short}</span>
              <span className="pill-name">{s.name}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>ЕНТПрофи — прототип платформы для подготовки к ЕНТ</p>
      </footer>
    </div>
  );
}

// ─── SCREEN: Auth Modal ───────────────────────────────────────────────────────
function AuthModal({ mode, onClose, onSuccess }) {
  const [tab, setTab] = useState(mode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = () => {
    setError("");
    if (tab === "login") {
      const user = DB.getUser(form.email);
      if (!user || user.password !== form.password) {
        setError("Неверный email или пароль");
        return;
      }
      onSuccess(user);
    } else {
      if (!form.name || !form.email || !form.password) {
        setError("Заполните все поля");
        return;
      }
      if (DB.getUser(form.email)) {
        setError("Этот email уже зарегистрирован");
        return;
      }
      const user = DB.createUser(form.email, form.password, form.name);
      onSuccess(user);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-tabs">
          <button className={tab === "login" ? "active" : ""} onClick={() => setTab("login")}>Войти</button>
          <button className={tab === "register" ? "active" : ""} onClick={() => setTab("register")}>Регистрация</button>
        </div>

        {tab === "register" && (
          <div className="form-group">
            <label>Имя и фамилия</label>
            <input placeholder="Асель Нурмагамбетова" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        )}
        <div className="form-group">
          <label>Email</label>
          <input type="email" placeholder="asel@mail.kz" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Пароль</label>
          <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
        </div>

        {error && <div className="form-error">{error}</div>}
        <button className="btn-submit" onClick={handleSubmit}>
          {tab === "login" ? "Войти" : "Создать аккаунт"}
        </button>

        {tab === "register" && (
          <p className="modal-note">После регистрации — оплата 500 ₸ для доступа к тестам</p>
        )}
      </div>
    </div>
  );
}

// ─── SCREEN: Payment ─────────────────────────────────────────────────────────
function PaymentScreen({ user, onPaid }) {
  const [card, setCard] = useState({ num: "", exp: "", cvv: "", name: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handlePay = () => {
    if (!card.num || !card.exp || !card.cvv) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
      setTimeout(() => onPaid(), 1800);
    }, 2000);
  };

  if (done) return (
    <div className="payment-screen">
      <div className="payment-success">
        <div className="success-icon">✓</div>
        <h2>Оплата прошла!</h2>
        <p>Добро пожаловать, {user.name}!</p>
      </div>
    </div>
  );

  return (
    <div className="payment-screen">
      <div className="payment-card">
        <div className="payment-header">
          <h2>Оплата доступа</h2>
          <div className="payment-amount">500 ₸</div>
        </div>
        <p className="payment-desc">Бесконечные попытки прохождения тестов ЕНТ по всем предметам</p>

        <div className="form-group">
          <label>Номер карты</label>
          <input placeholder="0000 0000 0000 0000" value={card.num}
            onChange={e => setCard({ ...card, num: e.target.value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim().slice(0, 19) })} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Срок</label>
            <input placeholder="MM/YY" value={card.exp} onChange={e => setCard({ ...card, exp: e.target.value })} />
          </div>
          <div className="form-group">
            <label>CVV</label>
            <input placeholder="•••" maxLength={3} value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label>Имя на карте</label>
          <input placeholder="ASEL NURMAGAMBETOVA" value={card.name} onChange={e => setCard({ ...card, name: e.target.value.toUpperCase() })} />
        </div>

        <button className="btn-submit" onClick={handlePay} disabled={loading}>
          {loading ? "Обработка..." : "Оплатить 500 ₸"}
        </button>
        <p className="payment-secure">🔒 Защищённое соединение · Демо-режим</p>
      </div>
    </div>
  );
}

// ─── SCREEN: Dashboard ────────────────────────────────────────────────────────
function Dashboard({ user, onStartTest, onLogout }) {
  const attempts = user.attempts || [];
  const totalAttempts = attempts.length;
  const avgScore = totalAttempts > 0
    ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / totalAttempts)
    : 0;
  const bestScore = totalAttempts > 0 ? Math.max(...attempts.map(a => a.score)) : 0;

  // Per-subject stats
  const subjectStats = {};
  Object.keys(SUBJECTS).forEach(s => {
    const subAttempts = attempts.flatMap(a => a.bySubject?.[s] ? [a.bySubject[s]] : []);
    subjectStats[s] = subAttempts.length > 0
      ? Math.round(subAttempts.reduce((a, b) => a + b, 0) / subAttempts.length)
      : null;
  });

  const initials = user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="dashboard">
      <div className="dash-nav">
        <div className="dash-logo">ЕНТ<span>Профи</span></div>
        <div className="dash-user">
          <div className="avatar">{initials}</div>
          <div>
            <div className="user-name">{user.name}</div>
            <div className="user-email">{user.email}</div>
          </div>
          <button className="btn-logout" onClick={onLogout}>Выйти</button>
        </div>
      </div>

      <div className="dash-content">
        <div className="dash-greeting">
          <h1>Привет, {user.name.split(" ")[0]}! 👋</h1>
          <p>Готовься к ЕНТ — каждый тест приближает тебя к мечте</p>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-num">{totalAttempts}</div>
            <div className="stat-label">Попыток</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{avgScore || "—"}</div>
            <div className="stat-label">Средний балл</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{bestScore || "—"}</div>
            <div className="stat-label">Лучший результат</div>
          </div>
          <div className="stat-box stat-highlight">
            <div className="stat-num">40</div>
            <div className="stat-label">Вопросов в тесте</div>
          </div>
        </div>

        <div className="dash-grid">
          <div className="dash-section">
            <h2>Прогресс по предметам</h2>
            {Object.entries(SUBJECTS).map(([key, s]) => {
              const pct = subjectStats[key];
              return (
                <div className="subject-row" key={key}>
                  <div className="subj-dot" style={{ background: s.color }} />
                  <div className="subj-info">
                    <div className="subj-name">{s.name}</div>
                    <div className="subj-bar">
                      <div className="subj-fill" style={{ width: pct ? `${pct}%` : "0%", background: s.color }} />
                    </div>
                  </div>
                  <div className="subj-pct" style={{ color: s.color }}>
                    {pct !== null ? `${pct}%` : "—"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dash-section">
            <h2>История попыток</h2>
            {attempts.length === 0 ? (
              <div className="empty-state">
                <p>Ещё нет попыток</p>
                <span>Пройди первый тест!</span>
              </div>
            ) : (
              <div className="attempts-list">
                {attempts.slice(0, 8).map((a, i) => (
                  <div className="attempt-row" key={i}>
                    <div className="attempt-date">{a.date}</div>
                    <div className="attempt-score-bar">
                      <div className="attempt-fill" style={{ width: `${a.score}%`, background: a.score >= 70 ? "#10b981" : a.score >= 50 ? "#f59e0b" : "#ef4444" }} />
                    </div>
                    <div className="attempt-score" style={{ color: a.score >= 70 ? "#10b981" : a.score >= 50 ? "#f59e0b" : "#ef4444" }}>
                      {a.score}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button className="btn-start-test" onClick={onStartTest}>
          Начать новый тест — 40 вопросов →
        </button>
      </div>
    </div>
  );
}

// ─── SCREEN: Test ─────────────────────────────────────────────────────────────
function TestScreen({ user, onFinish }) {
  const [questions] = useState(getTestQuestions);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3 * 60 * 60); // 3 hours

  const q = questions[current];
  const total = questions.length;
  const answered = Object.keys(answers).length;

  useEffect(() => {
    const t = setInterval(() => setTimeLeft(s => s > 0 ? s - 1 : 0), 1000);
    return () => clearInterval(t);
  }, []);

  const fmtTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const selectAnswer = (idx) => {
    if (answers[q.id] !== undefined) return;
    setAnswers(prev => ({ ...prev, [q.id]: idx }));
    setRevealed(true);
  };

  const nextQ = () => {
    setRevealed(false);
    if (current < total - 1) setCurrent(c => c + 1);
  };

  const prevQ = () => {
    setRevealed(false);
    if (current > 0) setCurrent(c => c - 1);
  };

  const finishTest = () => {
    const correct = questions.filter(q => answers[q.id] === q.answer).length;
    const score = Math.round((correct / total) * 100);
    const bySubject = {};
    Object.keys(SUBJECTS).forEach(s => {
      const qs = questions.filter(q => q.subject === s);
      const corr = qs.filter(q => answers[q.id] === q.answer).length;
      bySubject[s] = Math.round((corr / qs.length) * 100);
    });
    const now = new Date();
    const date = `${now.getDate()}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`;
    const attempt = { date, score, correct, total, bySubject, answers: { ...answers } };
    onFinish(attempt, questions);
  };

  const sel = answers[q.id];
  const isAnswered = sel !== undefined;
  const showExpl = isAnswered || revealed;

  return (
    <div className="test-screen">
      <div className="test-nav">
        <div className="test-nav-left">
          <div className="test-logo">ЕНТ<span>Профи</span></div>
          <span className="test-nav-info">{answered}/{total} отвечено</span>
        </div>
        <div className={`test-timer ${timeLeft < 600 ? "danger" : ""}`}>
          ⏱ {fmtTime(timeLeft)}
        </div>
        <button className="btn-finish-test" onClick={finishTest}>Завершить тест</button>
      </div>

      <div className="test-progress-bar">
        <div className="test-progress-fill" style={{ width: `${(answered / total) * 100}%` }} />
      </div>

      <div className="test-body">
        <div className="test-sidebar">
          <div className="sidebar-title">Вопросы</div>
          <div className="q-grid">
            {questions.map((q2, i) => {
              const ans = answers[q2.id];
              const isCur = i === current;
              let cls = "q-dot";
              if (isCur) cls += " cur";
              else if (ans !== undefined) cls += ans === q2.answer ? " correct" : " wrong";
              return <div key={i} className={cls} onClick={() => { setRevealed(false); setCurrent(i); }}>{i + 1}</div>;
            })}
          </div>
          <div className="sidebar-legend">
            <span className="leg correct" />Верно
            <span className="leg wrong" />Неверно
            <span className="leg cur" />Текущий
          </div>
        </div>

        <div className="question-area">
          <div className="q-meta">
            <span className="q-subject-tag" style={{ background: SUBJECTS[q.subject].color + "20", color: SUBJECTS[q.subject].color }}>
              {SUBJECTS[q.subject].name}
            </span>
            <span className="q-number">Вопрос {current + 1} из {total}</span>
          </div>

          <div className="q-text">{q.text}</div>

          <div className="options">
            {q.options.map((opt, idx) => {
              let cls = "option";
              if (isAnswered) {
                if (idx === q.answer) cls += " correct";
                else if (idx === sel) cls += " wrong";
              } else if (!isAnswered && revealed && sel === idx) {
                cls += " selected";
              }
              return (
                <button key={idx} className={cls} onClick={() => selectAnswer(idx)}>
                  <span className="opt-letter">{["А", "Б", "В", "Г"][idx]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`explanation ${sel === q.answer ? "expl-correct" : "expl-wrong"}`}>
              <strong>{sel === q.answer ? "✓ Правильно!" : "✗ Неверно"}</strong>
              <p>{q.explanation}</p>
            </div>
          )}

          <div className="q-nav-btns">
            <button className="btn-qnav" onClick={prevQ} disabled={current === 0}>← Назад</button>
            {current < total - 1 ? (
              <button className="btn-qnav primary" onClick={nextQ}>Следующий →</button>
            ) : (
              <button className="btn-qnav finish" onClick={finishTest}>Завершить тест ✓</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Results ──────────────────────────────────────────────────────────
function ResultsScreen({ attempt, questions, onDashboard, onRetry }) {
  const [tab, setTab] = useState("summary");
  const { score, correct, total, bySubject } = attempt;
  const grade = score >= 80 ? { label: "Отлично!", color: "#10b981" }
    : score >= 60 ? { label: "Хорошо", color: "#f59e0b" }
    : { label: "Нужно работать", color: "#ef4444" };

  const wrongQs = questions.filter(q => attempt.answers[q.id] !== q.answer);

  return (
    <div className="results-screen">
      <div className="results-nav">
        <div className="test-logo">ЕНТ<span>Профи</span></div>
        <div>
          <button className="btn-outline" onClick={onDashboard}>← Кабинет</button>
          <button className="btn-primary" style={{ marginLeft: 8 }} onClick={onRetry}>Пройти снова</button>
        </div>
      </div>

      <div className="results-body">
        <div className="result-hero">
          <div className="score-circle" style={{ borderColor: grade.color }}>
            <div className="score-num" style={{ color: grade.color }}>{score}%</div>
            <div className="score-frac">{correct}/{total}</div>
          </div>
          <div className="result-grade" style={{ color: grade.color }}>{grade.label}</div>
          <p className="result-date">{attempt.date}</p>
        </div>

        <div className="results-tabs">
          <button className={tab === "summary" ? "active" : ""} onClick={() => setTab("summary")}>По предметам</button>
          <button className={tab === "errors" ? "active" : ""} onClick={() => setTab("errors")}>Разбор ошибок ({wrongQs.length})</button>
        </div>

        {tab === "summary" && (
          <div className="subject-results">
            {Object.entries(SUBJECTS).map(([key, s]) => {
              const pct = bySubject[key] || 0;
              const qs = questions.filter(q => q.subject === key);
              const corr = qs.filter(q => attempt.answers[q.id] === q.answer).length;
              return (
                <div className="subj-result-row" key={key}>
                  <div className="subj-result-left">
                    <div className="subj-dot-lg" style={{ background: s.color }} />
                    <div>
                      <div className="subj-result-name">{s.name}</div>
                      <div className="subj-result-count">{corr} из {qs.length} верно</div>
                    </div>
                  </div>
                  <div className="subj-result-right">
                    <div className="subj-result-bar">
                      <div className="subj-result-fill" style={{ width: `${pct}%`, background: pct >= 70 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444" }} />
                    </div>
                    <div className="subj-result-pct" style={{ color: pct >= 70 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444" }}>{pct}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "errors" && (
          <div className="errors-list">
            {wrongQs.length === 0 ? (
              <div className="empty-state"><p>Ошибок нет! Отличный результат 🎉</p></div>
            ) : wrongQs.map((q, i) => (
              <div className="error-card" key={i}>
                <div className="error-subject" style={{ background: SUBJECTS[q.subject].color + "20", color: SUBJECTS[q.subject].color }}>
                  {SUBJECTS[q.subject].name}
                </div>
                <div className="error-q">{q.text}</div>
                <div className="error-answers">
                  <div className="error-yours">
                    <span className="ans-label wrong-label">Ваш ответ:</span>
                    <span>{attempt.answers[q.id] !== undefined ? q.options[attempt.answers[q.id]] : "Не отвечено"}</span>
                  </div>
                  <div className="error-correct">
                    <span className="ans-label correct-label">Правильно:</span>
                    <span>{q.options[q.answer]}</span>
                  </div>
                </div>
                <div className="error-expl">💡 {q.explanation}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing");
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);
  const [lastAttempt, setLastAttempt] = useState(null);
  const [lastQuestions, setLastQuestions] = useState(null);

  const handleAuthSuccess = (u) => {
    setAuthMode(null);
    setUser(u);
    if (!u.paid) setScreen("payment");
    else setScreen("dashboard");
  };

  const handlePaid = () => {
    const updated = DB.updateUser(user.email, { paid: true });
    setUser(updated);
    setScreen("dashboard");
  };

  const handleFinish = (attempt, questions) => {
    const updated = DB.saveAttempt(user.email, attempt);
    setUser(updated);
    setLastAttempt(attempt);
    setLastQuestions(questions);
    setScreen("results");
  };

  return (
    <div>
      {screen === "landing" && (
        <Landing
          onLogin={() => { setAuthMode("login"); }}
          onRegister={() => { setAuthMode("register"); }}
        />
      )}
      {screen === "payment" && user && (
        <PaymentScreen user={user} onPaid={handlePaid} />
      )}
      {screen === "dashboard" && user && (
        <Dashboard
          user={user}
          onStartTest={() => setScreen("test")}
          onLogout={() => { setUser(null); setScreen("landing"); }}
        />
      )}
      {screen === "test" && user && (
        <TestScreen user={user} onFinish={handleFinish} />
      )}
      {screen === "results" && lastAttempt && (
        <ResultsScreen
          attempt={lastAttempt}
          questions={lastQuestions}
          onDashboard={() => { setUser(DB.getUser(user.email)); setScreen("dashboard"); }}
          onRetry={() => setScreen("test")}
        />
      )}

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}
