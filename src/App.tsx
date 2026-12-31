import QorUyumi from './components/QorUyumi'
import { ZakovatPage } from './components/ZakovatPage'
import YangiYilLenta from './components/YangiYilLenta'
import Qor from './components/Qor'
import { useEffect, useState } from 'react'
import type { ReactNode, FormEvent, ChangeEvent } from 'react'

import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate
} from 'react-router-dom'

import {
  Menu, X, Sun, Moon, Globe, Users, Trophy,
  CalendarDays, Newspaper, Images, MapPin,
  ArrowRight, ArrowUpRight, BookOpen, School,
  ShieldCheck, LogIn, Phone, Mail, GraduationCap,
  Clock, PlayCircle, Plus, Trash2, Eye, EyeOff,
  Upload, Home as HomeIcon
} from 'lucide-react'

import { supabase } from './lib/supabase'
import './App.css'

// ========================================
// TYPES
// ========================================

type Language = 'uz' | 'ru' | 'en'

type Item = {
  id: number
  title: string
  description: string
  date?: string
}

type Teacher = {
  id: number
  name: string
  subject: string
  position: string
  qualification: string
}

type Student = {
  id: number
  name: string
  achievement: string
  className: string
}

type GalleryImage = {
  id: number
  file_path: string
  url: string
}

// ========================================
// TRANSLATIONS
// ========================================

const translations = {
  uz: {
    home: 'Bosh sahifa',
    about: 'Maktab haqida',
    teachers: 'O‘qituvchilar',
    students: 'Iqtidorli o‘quvchilar',
    council: 'O‘quvchilar kengashi',
    schedule: 'Dars jadvali',
    events: 'Tadbirlar',
    news: 'Yangiliklar',
    gallery: 'Galereya',
    contact: 'Aloqa',
    admin: 'Admin panel',
    heroBadge: 'TA’LIM — KELAJAK POYDEVORI',
    heroTitle: '48-MAKTAB',
    heroText: 'Bilim, tarbiya va yuksak maqsadlar sari birgalikda!',
    discover: 'Maktab haqida',
    latest: 'So‘nggi yangiliklar',
    welcome: 'Maktabimizga xush kelibsiz!',
    welcomeText: '48-maktab — bilimli, mustaqil fikrlaydigan va zamonaviy dunyo talablariga javob beradigan yosh avlodni tarbiyalashga intiluvchi ta’lim maskani.',
    explore: 'Batafsil ma’lumot',
    quickLinks: 'Maktab hayoti',
    location: 'Jizzax viloyati, Sharof Rashidov tumani, Yangidiyor mahallasi',
    footer: 'Barcha huquqlar himoyalangan.',
    readMore: 'Batafsil',
    empty: 'Hozircha ma’lumot joylashtirilmagan.',
    login: 'Tizimga kirish',
    username: 'Admin email',
    password: 'Parol',
    dashboard: 'Boshqaruv paneli',
    add: 'Qo‘shish',
    delete: 'O‘chirish',
    logout: 'Chiqish',
    title: 'Sarlavha',
    description: 'Tavsif',
    date: 'Sana',
    save: 'Saqlash',
    adminWelcome: 'Administrator boshqaruv paneliga xush kelibsiz.'
  },

  ru: {
    home: 'Главная',
    about: 'О школе',
    teachers: 'Учителя',
    students: 'Талантливые ученики',
    council: 'Ученический совет',
    schedule: 'Расписание',
    events: 'Мероприятия',
    news: 'Новости',
    gallery: 'Галерея',
    contact: 'Контакты',
    admin: 'Админ панель',
    heroBadge: 'ОБРАЗОВАНИЕ — ОСНОВА БУДУЩЕГО',
    heroTitle: 'ШКОЛА №48',
    heroText: 'Вместе к знаниям, воспитанию и высоким целям!',
    discover: 'О школе',
    latest: 'Последние новости',
    welcome: 'Добро пожаловать в нашу школу!',
    welcomeText: 'Школа №48 стремится воспитывать образованное, самостоятельное и современное поколение.',
    explore: 'Подробнее',
    quickLinks: 'Жизнь школы',
    location: 'Джизакская область, Шараф-Рашидовский район, махалля Янгидийор',
    footer: 'Все права защищены.',
    readMore: 'Подробнее',
    empty: 'Пока информация не добавлена.',
    login: 'Войти в систему',
    username: 'Email администратора',
    password: 'Пароль',
    dashboard: 'Панель управления',
    add: 'Добавить',
    delete: 'Удалить',
    logout: 'Выйти',
    title: 'Заголовок',
    description: 'Описание',
    date: 'Дата',
    save: 'Сохранить',
    adminWelcome: 'Добро пожаловать в панель администратора.'
  },

  en: {
    home: 'Home',
    about: 'About school',
    teachers: 'Teachers',
    students: 'Talented students',
    council: 'Student council',
    schedule: 'Class schedule',
    events: 'Events',
    news: 'News',
    gallery: 'Gallery',
    contact: 'Contact',
    admin: 'Admin panel',
    heroBadge: 'EDUCATION IS THE FOUNDATION OF THE FUTURE',
    heroTitle: 'SCHOOL NO. 48',
    heroText: 'Together towards knowledge, growth and great goals!',
    discover: 'About school',
    latest: 'Latest news',
    welcome: 'Welcome to our school!',
    welcomeText: 'School No. 48 aims to educate knowledgeable, independent and modern-minded young people.',
    explore: 'Learn more',
    quickLinks: 'School life',
    location: 'Yangidiyor mahalla, Sharof Rashidov district, Jizzakh region',
    footer: 'All rights reserved.',
    readMore: 'Read more',
    empty: 'No information has been added yet.',
    login: 'Sign in',
    username: 'Admin email',
    password: 'Password',
    dashboard: 'Dashboard',
    add: 'Add',
    delete: 'Delete',
    logout: 'Log out',
    title: 'Title',
    description: 'Description',
    date: 'Date',
    save: 'Save',
    adminWelcome: 'Welcome to the administrator dashboard.'
  }
}

type Translation = typeof translations.uz

// ========================================
// INITIAL DATA
// ========================================

const initialSchedule = [
  ['08:00 – 08:45', '1-dars'],
  ['08:50 – 09:35', '2-dars'],
  ['09:40 – 10:25', '3-dars'],
  ['10:35 – 11:20', '4-dars'],
  ['11:25 – 12:10', '5-dars'],
  ['12:15 – 13:00', '6-dars']
]

// ========================================
// LOCAL STORAGE
// ========================================

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() =>
    readStorage(key, initial)
  )

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

// ========================================
// ADMIN AUTHENTICATION
// ========================================

function useAdminStatus() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const adminEmail = (
      import.meta.env.VITE_ADMIN_EMAIL || ''
    ).trim().toLowerCase()

    async function checkSession() {
      try {
        const { data, error } = await supabase.auth.getUser()

        if (error) throw error

        const email = data.user?.email
          ?.trim()
          .toLowerCase()

        setIsAdmin(
          Boolean(
            email &&
            adminEmail &&
            email === adminEmail
          )
        )
      } catch (error) {
        console.error('Admin tekshirish xatosi:', error)
        setIsAdmin(false)
      } finally {
        setChecking(false)
      }
    }

    void checkSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void checkSession()
    })

    return () => subscription.unsubscribe()
  }, [])

  return { isAdmin, checking }
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { isAdmin, checking } = useAdminStatus()

  if (checking) {
    return (
      <main className="page-container">
        <div className="empty-state">
          Administrator huquqi tekshirilmoqda...
        </div>
      </main>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  return <>{children}</>
}

// ========================================
// SUPABASE DATA HELPERS
// ========================================

async function fetchItems(
  table: 'school_news' | 'school_events'
): Promise<Item[]> {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data || []).map(row => ({
    id: Number(row.id),
    title: row.title || '',
    description: row.description || '',
    date: row.event_date || ''
  }))
}

// DIQQAT: fetchTeachers faqat bir marta e'lon qilingan.

async function fetchTeachers(): Promise<Teacher[]> {
  const { data, error } = await supabase
    .from('school_teachers')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data || []).map(row => ({
    id: Number(row.id),
    name: row.name || '',
    subject: row.subject || '',
    position: row.position || 'O‘qituvchi',
    qualification: row.qualification || 'Ma’lumot kiritilmagan'
  }))
}

async function fetchStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('school_students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data || []).map(row => ({
    id: Number(row.id),
    name: row.name || '',
    achievement: row.achievement || '',
    className: row.class_name || ''
  }))
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Noma’lum xatolik yuz berdi.'
}

// ========================================
// MAIN APP
// ========================================

export default function App() {
  const [language, setLanguage] = useStoredState<Language>(
    'school-language',
    'uz'
  )

  const [dark, setDark] = useStoredState<boolean>(
    'school-dark-mode',
    false
  )

  const t = translations[language]

  return (


    <div className={`site ${dark ? 'dark' : ''}`}>
      <Qor />
      <QorUyumi />
      <YangiYilLenta />
      <Navbar

        t={t}
        language={language}
        setLanguage={setLanguage}
        dark={dark}
        setDark={setDark}
      />
      <Routes>
        <Route path="/zakovat" element={<ZakovatPage isAdmin={false} />} />
        <Route path="/admin/zakovat" element={<AdminRoute>  <ZakovatPage isAdmin /> </AdminRoute>} />
        <Route path="/" element={<Home t={t} />} />
        <Route path="/about" element={<AboutPage t={t} />} />
        <Route path="/teachers" element={<TeachersPage t={t} />} />
        <Route path="/students" element={<StudentsPage t={t} />} />
        <Route path="/council" element={<CouncilPage t={t} />} />
        <Route path="/schedule" element={<SchedulePage t={t} />} />
        <Route path="/events" element={<EventsPage t={t} />} />
        <Route path="/news" element={<NewsPage t={t} />} />
        <Route path="/gallery" element={<GalleryPage t={t} />} />
        <Route path="/contact" element={<ContactPage t={t} />} />

        <Route path="/admin/login" element={<LoginPage t={t} />} />

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminPage t={t} />
            </AdminRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer t={t} />
    </div>
  )
}

// ========================================
// NAVBAR
// ========================================

function Navbar({
  t,
  language,
  setLanguage,
  dark,
  setDark
}: {
  t: Translation
  language: Language
  setLanguage: (value: Language) => void
  dark: boolean
  setDark: (value: boolean) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = [
    { to: '/zakovat', label: 'Zakovat' },
    { to: '/', label: t.home },
    { to: '/about', label: t.about },
    { to: '/teachers', label: t.teachers },
    { to: '/students', label: t.students },
    { to: '/council', label: t.council },
    { to: '/schedule', label: t.schedule },
    { to: '/events', label: t.events },
    { to: '/news', label: t.news },
    { to: '/gallery', label: t.gallery }
  ]

  return (
    <header className="navbar">
      <Link
        to="/"
        className="brand"
        onClick={() => setMenuOpen(false)}
      >
        <div className="brand-logo">
          <School size={27} />
        </div>

        <div className="brand-text">
          <strong>48-MAKTAB</strong>
          <span>TA'LIM MASKANI</span>
        </div>
      </Link>

      <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}

        <NavLink
          to="/contact"
          className="mobile-admin"
          onClick={() => setMenuOpen(false)}
        >
          <Phone size={15} /> {t.contact}
        </NavLink>

        <NavLink
          to="/admin/login"
          className="mobile-admin"
          onClick={() => setMenuOpen(false)}
        >
          <ShieldCheck size={15} /> {t.admin}
        </NavLink>
      </nav>

      <div className="nav-actions">
        <div className="language-box">
          <Globe size={15} />

          <select
            value={language}
            onChange={e =>
              setLanguage(e.target.value as Language)
            }
            aria-label="Language"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>
        </div>

        <button
          className="icon-button"
          onClick={() => setDark(!dark)}
          aria-label="Change theme"
          title="Dark / Light"
        >
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <Link to="/admin/login" className="admin-button">
          <ShieldCheck size={16} /> {t.admin}
        </Link>

        <button
          className="burger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

// ========================================
// REUSABLE COMPONENTS
// ========================================

function PageHeading({
  eyebrow,
  title,
  description
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="page-heading">
      <div className="section-kicker">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty-state large">
      <BookOpen size={42} />
      <h3>Ma’lumotlar tayyorlanmoqda</h3>
      <p>{text}</p>
    </div>
  )
}

function DataLoading() {
  return (
    <div className="empty-state large">
      <Clock size={35} />
      <h3>Ma’lumotlar yuklanmoqda...</h3>
    </div>
  )
}

function DataError({ message }: { message: string }) {
  return (
    <div className="notice">
      <ShieldCheck size={20} />
      Ma’lumotlarni yuklashda xatolik: {message}
    </div>
  )
}

function Footer({ t }: { t: Translation }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <Link to="/" className="brand">
          <div className="brand-logo">
            <School size={25} />
          </div>

          <div className="brand-text">
            <strong>48-MAKTAB</strong>
            <span>TA'LIM MASKANI</span>
          </div>
        </Link>

        <p>{t.location}</p>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} 48-Maktab. {t.footer}
        </span>

        <Link to="/admin/login">Administrator</Link>
      </div>
    </footer>
  )
}

// ========================================
// HOME PAGE
// ========================================

function Home({ t }: { t: Translation }) {
  const [news, setNews] = useState<Item[]>([])
  const [events, setEvents] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [newsData, eventData] = await Promise.all([
          fetchItems('school_news'),
          fetchItems('school_events')
        ])

        if (active) {
          setNews(newsData)
          setEvents(eventData)
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  const features = [
    {
      icon: <Users />,
      title: t.teachers,
      description: 'Maktabimiz pedagoglari haqida ma’lumot.',
      link: '/teachers'
    },
    {
      icon: <Trophy />,
      title: t.students,
      description: 'Iqtidorli va faol o‘quvchilarimiz.',
      link: '/students'
    },
    {
      icon: <GraduationCap />,
      title: t.council,
      description: 'O‘quvchilar kengashi faoliyati.',
      link: '/council'
    },
    {
      icon: <CalendarDays />,
      title: t.schedule,
      description: 'Dars jadvali va mashg‘ulotlar.',
      link: '/schedule'
    },
    {
      icon: <CalendarDays />,
      title: t.events,
      description: 'Maktabdagi tadbirlar va uchrashuvlar.',
      link: '/events'
    },
    {
      icon: <Images />,
      title: t.gallery,
      description: 'Maktab hayotidan foto va videolar.',
      link: '/gallery'
    }
  ]

  return (
    <>
      <section className="hero">
        <div className="hero-shade" />

        <div className="hero-content">
          <div className="hero-badge">
            <span /> {t.heroBadge}
          </div>

          <h1>
            {t.heroTitle.split(' ').slice(0, -1).join(' ')}{' '}
            <span>{t.heroTitle.split(' ').slice(-1)}</span>
          </h1>

          <p>{t.heroText}</p>

          <div className="hero-buttons">
            <Link to="/about" className="primary-button">
              {t.discover} <ArrowRight size={17} />
            </Link>

            <Link to="/events" className="outline-button">
              <CalendarDays size={17} /> {t.events}
            </Link>
          </div>

          <div className="hero-location">
            <MapPin size={18} /> {t.location}
          </div>
        </div>

        <div className="hero-mark">48</div>

        <div className="hero-bottom">
          <span>KNOWLEDGE • EDUCATION • FUTURE</span>
          <span>JIZZAKH REGION</span>
        </div>
      </section>

      <section className="section welcome">
        <div className="welcome-grid">
          <div>
            <div className="section-kicker">
              WELCOME TO OUR SCHOOL
            </div>

            <h2>{t.welcome}</h2>
            <p>{t.welcomeText}</p>

            <Link to="/about" className="text-link">
              {t.explore} <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="welcome-visual">
            <div className="welcome-emblem">
              <School size={58} />
            </div>

            <strong>48-MAKTAB</strong>
            <span>BILIM VA KELAJAK MASKANI</span>
          </div>
        </div>
      </section>

      <section className="section life-section">
        <div className="section-kicker">DISCOVER</div>
        <h2 className="section-heading">{t.quickLinks}</h2>

        <div className="feature-grid">
          {features.map(feature => (
            <Link
              to={feature.link}
              className="feature-card"
              key={feature.link}
            >
              <div className="feature-icon">{feature.icon}</div>
              <ArrowUpRight className="feature-arrow" size={19} />
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="preview-heading">
          <div>
            <div className="section-kicker">SCHOOL UPDATES</div>
            <h2 className="section-heading">{t.latest}</h2>
          </div>

          <Link to="/news" className="text-link">
            {t.readMore} <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <DataLoading />
        ) : error ? (
          <DataError message={error} />
        ) : news.length === 0 ? (
          <EmptyState text={t.empty} />
        ) : (
          <div className="feature-grid">
            {news.slice(0, 3).map(item => (
              <article className="feature-card" key={item.id}>
                <div className="feature-icon">
                  <Newspaper />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <small>{item.date}</small>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section contact-banner">
        <div>
          <div className="section-kicker">OUR LOCATION</div>
          <h2>48-MAKTAB</h2>
          <p><MapPin size={17} /> {t.location}</p>
        </div>

        <School size={65} />
      </section>

      {events.length > 0 && (
        <section className="section">
          <h2 className="section-heading">{t.events}</h2>

          <div className="feature-grid">
            {events.slice(0, 3).map(item => (
              <article className="feature-card" key={item.id}>
                <div className="feature-icon">
                  <CalendarDays />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <small>{item.date}</small>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

// ========================================
// ABOUT PAGE
// ========================================

function AboutPage({ t }: { t: Translation }) {
  return (
    <main className="page-container">
      <PageHeading
        eyebrow="ABOUT OUR SCHOOL"
        title={t.about}
        description="48-maktabning faoliyati, maqsadlari va ta’lim muhiti."
      />

      <div className="about-page-grid">
        <div>
          <h2>Bilim sari birgalikda!</h2>
          <p>{t.welcomeText}</p>

          <p>
            Maktabimiz o‘quvchilarining bilim olishi, qobiliyatlarini
            rivojlantirishi va jamiyatda o‘z o‘rnini topishi uchun
            qulay ta’lim muhitini yaratishga intiladi.
          </p>

          <p><MapPin size={16} /> {t.location}</p>
        </div>

        <img
          src="/images/school.webp"
          alt="48-maktab binosi"
        />
      </div>
    </main>
  )
}

// ========================================
// TEACHERS PAGE
// ========================================

function TeachersPage({ t }: { t: Translation }) {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchTeachers()
      .then(data => {
        if (active) setTeachers(data)
      })
      .catch(err => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="OUR TEAM"
        title={t.teachers}
        description="48-maktab pedagoglari va ularning faoliyati."
      />

      {loading ? (
        <DataLoading />
      ) : error ? (
        <DataError message={error} />
      ) : teachers.length === 0 ? (
        <EmptyState text={t.empty} />
      ) : (
        <div className="people-grid">
          {teachers.map(teacher => (
            <article className="person-card" key={teacher.id}>
              <div className="person-avatar">
                <Users size={42} />
              </div>

              <h3>{teacher.name}</h3>
              <p>{teacher.subject}</p>
              <span>{teacher.position}</span>

              <div className="teacher-qualification">
                <ShieldCheck size={16} />
                <strong>Malaka toifasi:</strong>
                <span>{teacher.qualification}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="notice">
        <ShieldCheck size={20} />
        O‘qituvchilarning ma’lumotlarini administrator boshqaradi.
      </div>
    </main>
  )
}

// ========================================
// STUDENTS PAGE
// ========================================

function StudentsPage({ t }: { t: Translation }) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchStudents()
      .then(data => {
        if (active) setStudents(data)
      })
      .catch(err => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="OUR ACHIEVERS"
        title={t.students}
        description="Bilim, sport, san’at va boshqa yo‘nalishlarda yutuqlarga erishgan o‘quvchilar."
      />

      {loading ? (
        <DataLoading />
      ) : error ? (
        <DataError message={error} />
      ) : students.length === 0 ? (
        <EmptyState text={t.empty} />
      ) : (
        <div className="people-grid">
          {students.map(student => (
            <article className="person-card" key={student.id}>
              <div className="person-avatar">
                <Trophy size={42} />
              </div>

              <h3>{student.name}</h3>
              <p>{student.achievement}</p>
              <span>{student.className}</span>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

// ========================================
// STUDENT COUNCIL
// ========================================

function CouncilPage({ t }: { t: Translation }) {
  const members = [
    'Kengash raisi',
    'Rais o‘rinbosari',
    'Ta’lim yo‘nalishi',
    'Madaniyat yo‘nalishi',
    'Sport yo‘nalishi',
    'Ekologiya yo‘nalishi'
  ]

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="STUDENT LEADERSHIP"
        title={t.council}
        description="Maktab o‘quvchilarining tashabbuslari va jamoaviy faoliyati."
      />

      <div className="people-grid">
        {members.map(member => (
          <article className="person-card" key={member}>
            <div className="person-avatar">
              <Users size={40} />
            </div>

            <h3>{member}</h3>
            <p>Mas’ul o‘quvchi</p>
            <span>Ma’lumot administrator tomonidan kiritiladi</span>
          </article>
        ))}
      </div>
    </main>
  )
}

// ========================================
// SCHEDULE PAGE
// ========================================

function SchedulePage({ t }: { t: Translation }) {
  return (
    <main className="page-container">
      <PageHeading
        eyebrow="STUDY TIMETABLE"
        title={t.schedule}
        description="Darslarning boshlanish va tugash vaqtlari."
      />

      <div className="schedule-table">
        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Dars vaqti</th>
              <th>Dars</th>
            </tr>
          </thead>

          <tbody>
            {initialSchedule.map((item, index) => (
              <tr key={item[0]}>
                <td>{index + 1}</td>
                <td><Clock size={15} /> {item[0]}</td>
                <td>{item[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="notice">
        <CalendarDays size={20} />
        Bu namunaviy jadval. Haqiqiy dars vaqtlari maktab ma’muriyati tomonidan tasdiqlanishi kerak.
      </div>
    </main>
  )
}

// ========================================
// EVENTS PAGE
// ========================================

function EventsPage({ t }: { t: Translation }) {
  const [events, setEvents] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchItems('school_events')
      .then(data => {
        if (active) setEvents(data)
      })
      .catch(err => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="SCHOOL ACTIVITIES"
        title={t.events}
        description="Maktabimizda o‘tkaziladigan tadbirlar va uchrashuvlar."
      />

      {loading ? (
        <DataLoading />
      ) : error ? (
        <DataError message={error} />
      ) : events.length === 0 ? (
        <EmptyState text={t.empty} />
      ) : (
        <div className="feature-grid">
          {events.map(event => (
            <article className="feature-card" key={event.id}>
              <div className="feature-icon">
                <CalendarDays />
              </div>

              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <small>{event.date}</small>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

// ========================================
// NEWS PAGE
// ========================================

function NewsPage({ t }: { t: Translation }) {
  const [news, setNews] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchItems('school_news')
      .then(data => {
        if (active) setNews(data)
      })
      .catch(err => {
        if (active) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="LATEST UPDATES"
        title={t.news}
        description="48-maktabdagi yangiliklar va muhim xabarlar."
      />

      {loading ? (
        <DataLoading />
      ) : error ? (
        <DataError message={error} />
      ) : news.length === 0 ? (
        <EmptyState text={t.empty} />
      ) : (
        <div className="feature-grid">
          {news.map(item => (
            <article className="feature-card" key={item.id}>
              <div className="feature-icon">
                <Newspaper />
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small>{item.date}</small>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

// ========================================
// GALLERY PAGE — SUPABASE STORAGE
// ========================================

function GalleryPage({ t }: { t: Translation }) {
  const [media, setMedia] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const { isAdmin } = useAdminStatus()

  async function loadGallery() {
    const { data, error } = await supabase
      .from('school_gallery')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    const images: GalleryImage[] = (data || []).map(row => {
      const { data: urlData } = supabase.storage
        .from('school-gallery')
        .getPublicUrl(row.file_path)

      return {
        id: Number(row.id),
        file_path: row.file_path,
        url: urlData.publicUrl
      }
    })

    setMedia(images)
  }

  useEffect(() => {
    let active = true

    async function load() {
      try {
        await loadGallery()
      } catch (err) {
        if (active) setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''

    if (!files.length) return

    setError('')
    setMessage('')
    setUploading(true)

    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          throw new Error('Faqat rasm fayllarini yuklash mumkin.')
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error('Rasm hajmi 5 MB dan oshmasligi kerak.')
        }

        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        )

        const filePath =
          `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`

        const { error: uploadError } = await supabase.storage
          .from('school-gallery')
          .upload(filePath, file, { upsert: false })

        if (uploadError) throw uploadError

        const { error: insertError } = await supabase
          .from('school_gallery')
          .insert({ file_path: filePath })

        if (insertError) {
          await supabase.storage
            .from('school-gallery')
            .remove([filePath])

          throw insertError
        }
      }

      await loadGallery()
      setMessage('Rasmlar galereyaga muvaffaqiyatli yuklandi.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  async function deleteImage(image: GalleryImage) {
    if (!window.confirm('Ushbu rasmni o‘chirmoqchimisiz?')) return

    setError('')
    setMessage('')

    try {
      const { error: rowError } = await supabase
        .from('school_gallery')
        .delete()
        .eq('id', image.id)

      if (rowError) throw rowError

      const { error: storageError } = await supabase.storage
        .from('school-gallery')
        .remove([image.file_path])

      if (storageError) throw storageError

      setMedia(old =>
        old.filter(item => item.id !== image.id)
      )

      setMessage('Rasm o‘chirildi.')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <main className="page-container">
      <PageHeading
        eyebrow="PHOTO & VIDEO"
        title={t.gallery}
        description="Maktab hayotidan lavhalar, suratlar va videolar."
      />

      {isAdmin && (
        <label className="primary-button upload-button">
          <Upload size={17} />

          {uploading ? 'Yuklanmoqda...' : 'Rasm yuklash'}

          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      )}

      {error && <DataError message={error} />}

      {message && (
        <p className="admin-feedback" role="status">
          {message}
        </p>
      )}

      {loading ? (
        <DataLoading />
      ) : media.length === 0 ? (
        <EmptyState text={t.empty} />
      ) : (
        <div className="gallery-grid">
          {media.map(image => (
            <div key={image.id} className="gallery-item">
              <img
                src={image.url}
                alt="48-maktab galereyasi"
              />

              {isAdmin && (
                <button
                  className="gallery-delete"
                  onClick={() => void deleteImage(image)}
                  aria-label="Rasmni o‘chirish"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="notice">
        <PlayCircle size={20} />
        Galereya rasmlari Supabase Storage’da saqlanadi.
      </div>
    </main>
  )
}

// ========================================
// CONTACT PAGE
// ========================================

function ContactPage({ t }: { t: Translation }) {
  return (
    <main className="page-container">
      <PageHeading
        eyebrow="GET IN TOUCH"
        title={t.contact}
        description="48-maktab bilan bog‘lanish ma’lumotlari."
      />

      <div className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon"><MapPin /></div>
          <h3>Manzil</h3>
          <p>{t.location}</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon"><Phone /></div>
          <h3>Telefon</h3>
          <p>Maktab telefon raqami kiritiladi.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon"><Mail /></div>
          <h3>Email</h3>
          <p>Maktab elektron manzili kiritiladi.</p>
        </div>
      </div>
    </main>
  )
}

// ========================================
// LOGIN PAGE
// ========================================

function LoginPage({ t }: { t: Translation }) {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const adminEmail = (
      import.meta.env.VITE_ADMIN_EMAIL || ''
    ).trim().toLowerCase()

    const enteredEmail = username.trim().toLowerCase()

    if (!adminEmail) {
      setError(
        'Admin email sozlanmagan. .env faylini tekshiring.'
      )
      return
    }

    if (enteredEmail !== adminEmail) {
      setError(
        'Bu akkaunt administrator uchun ruxsat etilmagan.'
      )
      setPassword('')
      return
    }

    setLoading(true)

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: username.trim(),
          password
        })

      if (loginError) {
        setError('Email yoki parol noto‘g‘ri.')
        setPassword('')
        return
      }

      if (
        data.user.email?.trim().toLowerCase() !== adminEmail
      ) {
        await supabase.auth.signOut()

        setError(
          'Sizda administrator huquqi mavjud emas.'
        )

        setPassword('')
        return
      }

      setUsername('')
      setPassword('')
      setShowPassword(false)

      navigate('/admin/dashboard', { replace: true })
    } catch {
      setError(
        'Ulanishda xatolik yuz berdi. Qayta urinib ko‘ring.'
      )

      setPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <ShieldCheck size={34} />
        </div>

        <h1>{t.login}</h1>
        <p>48-maktab administrator tizimi</p>

        <form onSubmit={handleLogin} autoComplete="off">
          <label>{t.username}</label>

          <input
            type="email"
            name="admin-login-email"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Admin emailingizni kiriting"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
          />

          <label>{t.password}</label>

          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              name="admin-login-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Parolni kiriting"
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? 'Parolni yashirish'
                  : 'Parolni ko‘rsatish'
              }
            >
              {showPassword
                ? <EyeOff size={16} />
                : <Eye size={16} />}

              {showPassword ? 'Yashirish' : 'Ko‘rsatish'}
            </button>
          </div>

          {error && (
            <div className="login-message" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="primary-button login-submit"
            disabled={loading}
          >
            <LogIn size={17} />
            {loading ? 'Tekshirilmoqda...' : t.login}
          </button>
        </form>

        <div className="login-message">
          <ShieldCheck size={16} />
          Faqat ruxsat berilgan administrator kira oladi.
        </div>

        <Link to="/" className="back-link">
          ← Bosh sahifaga qaytish
        </Link>
      </div>
    </main>
  )
}

// ========================================
// ADMIN PROFILE
// ========================================

function AdminProfile() {
  const [open, setOpen] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [email, setEmail] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser()

      if (active && !error) {
        setEmail(data.user?.email ?? '')
      }
    }

    void loadProfile()

    return () => {
      active = false
    }
  }, [])

  const initial = email
    ? email.charAt(0).toUpperCase()
    : 'A'

  async function handleLogout() {
    if (loggingOut) return

    setLoggingOut(true)

    const { error } = await supabase.auth.signOut()

    if (error) {
      alert('Chiqishda xatolik yuz berdi: ' + error.message)
      setLoggingOut(false)
      return
    }

    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-profile">
      <button
        className="profile-trigger"
        onClick={() => {
          setOpen(!open)
          setShowProfile(false)
        }}
        aria-expanded={open}
        aria-label="Admin profilini ochish"
      >
        <span className="profile-avatar">{initial}</span>

        <span className="profile-trigger-info">
          <strong>Administrator</strong>
          <small>Admin profil</small>
        </span>

        <span className={`profile-chevron ${open ? 'rotated' : ''}`}>
          ▾
        </span>
      </button>

      {open && (
        <div className="profile-dropdown">
          <div className="profile-dropdown-top">
            <span className="profile-avatar profile-avatar-large">
              {initial}
            </span>

            <div>
              <strong>Administrator</strong>
              <p>{email || 'Email yuklanmoqda...'}</p>
            </div>
          </div>

          <div className="profile-divider" />

          <button
            className="profile-menu-item"
            onClick={() => setShowProfile(!showProfile)}
          >
            <span>👤</span>
            Profil ma’lumotlari
          </button>

          {showProfile && (
            <div className="profile-details">
              <span>Akkaunt turi</span>
              <strong>Administrator</strong>

              <span>Email manzili</span>
              <strong>{email || 'Yuklanmoqda...'}</strong>

              <span>Holati</span>
              <strong className="profile-status">● Faol</strong>
            </div>
          )}

          <button
            className="profile-menu-item profile-logout"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
          >
            <span>↪</span>
            {loggingOut ? 'Chiqilmoqda...' : 'Tizimdan chiqish'}
          </button>
        </div>
      )}
    </div>
  )
}

// ========================================
// ADMIN DASHBOARD
// ========================================

type AdminModal = 'teacher' | 'student' | 'event' | 'news' | null

function AdminPage({ t }: { t: Translation }) {
  const [news, setNews] = useState<Item[]>([])
  const [events, setEvents] = useState<Item[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [students, setStudents] = useState<Student[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [activeModal, setActiveModal] = useState<AdminModal>(null)

  // Yangilik va tadbir
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')

  // O‘qituvchi
  const [teacherName, setTeacherName] = useState('')
  const [teacherSubject, setTeacherSubject] = useState('')
  const [teacherPosition, setTeacherPosition] = useState('O‘qituvchi')
  const [teacherQualification, setTeacherQualification] = useState('')

  // O‘quvchi
  const [studentName, setStudentName] = useState('')
  const [studentAchievement, setStudentAchievement] = useState('')
  const [studentClass, setStudentClass] = useState('')

  // Barcha ma'lumotlarni yuklash
  async function loadAllData() {
    const [
      newsData,
      eventData,
      teacherData,
      studentData
    ] = await Promise.all([
      fetchItems('school_news'),
      fetchItems('school_events'),
      fetchTeachers(),
      fetchStudents()
    ])

    setNews(newsData)
    setEvents(eventData)
    setTeachers(teacherData)
    setStudents(studentData)
  }

  useEffect(() => {
    let active = true

    async function load() {
      try {
        await loadAllData()
      } catch (err) {
        if (active) setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  function clearFeedback() {
    setMessage('')
    setError('')
  }

  function resetForm() {
    setTitle('')
    setDescription('')
    setDate('')

    setTeacherName('')
    setTeacherSubject('')
    setTeacherPosition('O‘qituvchi')
    setTeacherQualification('')

    setStudentName('')
    setStudentAchievement('')
    setStudentClass('')
  }

  function closeModal() {
    if (saving) return

    setActiveModal(null)
    resetForm()
    clearFeedback()
  }

  function openModal(modal: Exclude<AdminModal, null>) {
    clearFeedback()
    resetForm()
    setActiveModal(modal)
  }

  // Yangilik yoki tadbir qo‘shish
  async function saveContent(
    e: FormEvent<HTMLFormElement>,
    type: 'news' | 'event'
  ) {
    e.preventDefault()
    clearFeedback()

    if (!title.trim() || !description.trim()) {
      setError('Sarlavha va tavsifni to‘ldiring.')
      return
    }

    setSaving(true)

    try {
      const table =
        type === 'news'
          ? 'school_news'
          : 'school_events'

      const { error: insertError } = await supabase
        .from(table)
        .insert({
          title: title.trim(),
          description: description.trim(),
          event_date: date || null
        })

      if (insertError) throw insertError

      await loadAllData()

      setActiveModal(null)
      resetForm()

      setMessage(
        type === 'news'
          ? 'Yangilik muvaffaqiyatli qo‘shildi!'
          : 'Tadbir muvaffaqiyatli qo‘shildi!'
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // O‘qituvchi qo‘shish

  async function addTeacher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    clearFeedback()

    if (
      !teacherName.trim() ||
      !teacherSubject.trim() ||
      !teacherQualification.trim()
    ) {
      setError(
        'O‘qituvchi ma’lumotlarining barcha maydonlarini to‘ldiring.'
      )
      return
    }

    setSaving(true)

    try {
      const { error: insertError } = await supabase
        .from('school_teachers')
        .insert({
          name: teacherName.trim(),
          subject: teacherSubject.trim(),
          position: teacherPosition.trim() || 'O‘qituvchi',
          qualification: teacherQualification.trim()
        })

      if (insertError) throw insertError

      await loadAllData()

      setActiveModal(null)
      resetForm()

      setMessage('O‘qituvchi muvaffaqiyatli qo‘shildi.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }


  // O‘quvchi qo‘shish
  async function addStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    clearFeedback()

    if (
      !studentName.trim() ||
      !studentAchievement.trim()
    ) {
      setError('O‘quvchi ismi va yutug‘ini kiriting.')
      return
    }

    setSaving(true)

    try {
      const { error: insertError } = await supabase
        .from('school_students')
        .insert({
          name: studentName.trim(),
          achievement: studentAchievement.trim(),
          class_name:
            studentClass.trim() || 'Sinf ko‘rsatilmagan'
        })

      if (insertError) throw insertError

      await loadAllData()

      setActiveModal(null)
      resetForm()
      setMessage('O‘quvchi muvaffaqiyatli qo‘shildi.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // Ma'lumotlarni o‘chirish
  async function deleteRow(
    table:
      | 'school_news'
      | 'school_events'
      | 'school_teachers'
      | 'school_students',
    id: number
  ) {
    clearFeedback()

    if (
      !window.confirm(
        'Ushbu ma’lumotni o‘chirmoqchimisiz?'
      )
    ) {
      return
    }

    setSaving(true)

    try {
      const { error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      await loadAllData()

      setMessage('Ma’lumot muvaffaqiyatli o‘chirildi.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-container">
      {/* ADMIN HEADER */}

      <div className="admin-header">
        <div>
          <div className="section-kicker">ADMINISTRATION</div>
          <h1>{t.dashboard}</h1>
          <p>{t.adminWelcome}</p>
        </div>

        <AdminProfile />
      </div>

      {loading ? (
        <DataLoading />
      ) : (
        <>
          {/* STATISTIKA */}

          <div className="admin-grid">
            <div className="admin-card">
              <div className="feature-icon">
                <Newspaper />
              </div>
              <h3>Yangiliklar</h3>
              <span>{news.length} ta yozuv</span>
            </div>

            <div className="admin-card">
              <div className="feature-icon">
                <CalendarDays />
              </div>
              <h3>Tadbirlar</h3>
              <span>{events.length} ta yozuv</span>
            </div>

            <div className="admin-card">
              <div className="feature-icon">
                <Users />
              </div>
              <h3>O‘qituvchilar</h3>
              <span>{teachers.length} ta yozuv</span>
            </div>

            <div className="admin-card">
              <div className="feature-icon">
                <Trophy />
              </div>
              <h3>Iqtidorli o‘quvchilar</h3>
              <span>{students.length} ta yozuv</span>
            </div>
          </div>

          {/* QO‘SHISH TUGMALARI */}
          <section className="admin-section">
            <div className="admin-add-grid">
              <Link
                to="/admin/zakovat"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  marginTop: 24,
                  padding: 24,
                  borderRadius: 16,
                  textDecoration: 'none',
                  color: '#fff',
                  background: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
                  boxShadow: '0 10px 30px rgba(37, 99, 235, 0.25)',
                }}
              >
                <Trophy size={36} />

                <span style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 20 }}>
                    Zakovatni boshqarish
                  </strong>
                  <small style={{ opacity: 0.8 }}>
                    Ball kiritish, tahrirlash va o‘chirish
                  </small>
                </span>

                <ArrowRight size={24} />
              </Link>
            </div>
          </section>
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <div className="section-kicker">
                  CONTENT MANAGEMENT
                </div>

                <h2>Ma’lumot qo‘shish</h2>

                <p>
                  Kerakli bo‘limni tanlang va yangi ma’lumot kiriting.
                </p>
              </div>
            </div>

            <div className="admin-add-grid">
              <button
                className="admin-add-card"
                onClick={() => openModal('teacher')}
              >
                <span className="admin-add-icon">
                  <Users />
                </span>

                <strong>O‘qituvchi qo‘shish</strong>
                <small>
                  Pedagog ma’lumotlari va malaka toifasi
                </small>

                <span className="admin-add-arrow">
                  <Plus />
                </span>
              </button>

              <button
                className="admin-add-card"
                onClick={() => openModal('student')}
              >
                <span className="admin-add-icon">
                  <Trophy />
                </span>

                <strong>O‘quvchi qo‘shish</strong>
                <small>
                  O‘quvchi yutuqlari va sinfi
                </small>

                <span className="admin-add-arrow">
                  <Plus />
                </span>
              </button>

              <button
                className="admin-add-card"
                onClick={() => openModal('event')}
              >
                <span className="admin-add-icon">
                  <CalendarDays />
                </span>

                <strong>Tadbir qo‘shish</strong>
                <small>
                  Maktab tadbirlari va sanalari
                </small>

                <span className="admin-add-arrow">
                  <Plus />
                </span>
              </button>

              <button
                className="admin-add-card"
                onClick={() => openModal('news')}
              >
                <span className="admin-add-icon">
                  <Newspaper />
                </span>

                <strong>Yangilik qo‘shish</strong>
                <small>
                  Maktab yangiliklari va xabarlari
                </small>

                <span className="admin-add-arrow">
                  <Plus />
                </span>
              </button>
            </div>
          </section>

          {/* O‘QITUVCHILAR */}

          <section className="admin-section">
            <h2>O‘qituvchilar ro‘yxati</h2>

            <div className="admin-list">
              {teachers.length === 0 ? (
                <p>Hozircha o‘qituvchilar mavjud emas.</p>
              ) : (
                teachers.map(teacher => (
                  <div
                    className="admin-list-item"
                    key={teacher.id}
                  >
                    <div>
                      <strong>{teacher.name}</strong>

                      <p>
                        {teacher.subject} · {teacher.position}
                      </p>

                      <small>
                        Malaka: {teacher.qualification}
                      </small>
                    </div>

                    <button
                      className="delete-button"
                      onClick={() =>
                        void deleteRow(
                          'school_teachers',
                          teacher.id
                        )
                      }
                      disabled={saving}
                      aria-label="O‘qituvchini o‘chirish"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* O‘QUVCHILAR */}

          <section className="admin-section">
            <h2>Iqtidorli o‘quvchilar ro‘yxati</h2>

            <div className="admin-list">
              {students.length === 0 ? (
                <p>Hozircha o‘quvchilar mavjud emas.</p>
              ) : (
                students.map(student => (
                  <div
                    className="admin-list-item"
                    key={student.id}
                  >
                    <div>
                      <strong>{student.name}</strong>

                      <p>
                        {student.achievement} · {student.className}
                      </p>
                    </div>

                    <button
                      className="delete-button"
                      onClick={() =>
                        void deleteRow(
                          'school_students',
                          student.id
                        )
                      }
                      disabled={saving}
                      aria-label="O‘quvchini o‘chirish"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* YANGILIK VA TADBIRLAR */}

          <section className="admin-section">
            <h2>Yangiliklar va tadbirlar</h2>

            <div className="admin-list">
              {[
                ...news.map(item => ({
                  ...item,
                  type: 'news' as const
                })),

                ...events.map(item => ({
                  ...item,
                  type: 'event' as const
                }))
              ].map(item => (
                <div
                  className="admin-list-item"
                  key={`${item.type}-${item.id}`}
                >
                  <div>
                    <strong>{item.title}</strong>

                    <p>
                      {item.type === 'news' ? 'Yangilik' : 'Tadbir'}
                      {' · '}
                      {item.date}
                    </p>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() =>
                      void deleteRow(
                        item.type === 'news'
                          ? 'school_news'
                          : 'school_events',
                        item.id
                      )
                    }
                    disabled={saving}
                    aria-label="Ma’lumotni o‘chirish"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {news.length === 0 && events.length === 0 && (
                <p>Hozircha yangilik va tadbirlar mavjud emas.</p>
              )}
            </div>
          </section>
        </>
      )}

      {/* MODAL OYNALAR */}

      {activeModal && (
        <div
          className="admin-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              closeModal()
            }
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
          >
            <div className="admin-modal-header">
              <div>
                <div className="section-kicker">NEW ENTRY</div>

                <h2 id="admin-modal-title">
                  {activeModal === 'teacher' &&
                    'O‘qituvchi qo‘shish'}

                  {activeModal === 'student' &&
                    'O‘quvchi qo‘shish'}

                  {activeModal === 'event' &&
                    'Tadbir qo‘shish'}

                  {activeModal === 'news' &&
                    'Yangilik qo‘shish'}
                </h2>
              </div>

              <button
                type="button"
                className="icon-button admin-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Modalni yopish"
              >
                <X />
              </button>
            </div>

            {error && <DataError message={error} />}

            {/* O‘QITUVCHI FORMASI */}

            {activeModal === 'teacher' && (
              <form
                className="admin-form"
                onSubmit={addTeacher}
              >
                <label>O‘qituvchi ism-familiyasi</label>

                <input
                  value={teacherName}
                  onChange={e => setTeacherName(e.target.value)}
                  placeholder="Masalan: Aliyev Ali"
                  required
                />

                <label>O‘qitadigan fani</label>

                <input
                  value={teacherSubject}
                  onChange={e => setTeacherSubject(e.target.value)}
                  placeholder="Masalan: Matematika"
                  required
                />

                <label>Lavozimi</label>

                <input
                  value={teacherPosition}
                  onChange={e => setTeacherPosition(e.target.value)}
                  placeholder="Masalan: O‘qituvchi"
                />

                <label>Malaka toifasi</label>

                <select
                  value={teacherQualification}
                  onChange={e =>
                    setTeacherQualification(e.target.value)
                  }
                  required
                >
                  <option value="">
                    Malaka toifasini tanlang
                  </option>

                  <option value="Mutaxassis">Mutaxassis</option>
                  <option value="Ikkinchi toifa">Ikkinchi toifa</option>
                  <option value="Birinchi toifa">Birinchi toifa</option>
                  <option value="Oliy toifa">Oliy toifa</option>
                  <option value="Toifasiz">Toifasiz</option>
                </select>

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="outline-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Bekor qilish
                  </button>

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={saving}
                  >
                    <Plus size={17} />
                    {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                  </button>
                </div>
              </form>
            )}

            {/* O‘QUVCHI FORMASI */}

            {activeModal === 'student' && (
              <form
                className="admin-form"
                onSubmit={addStudent}
              >
                <label>O‘quvchi ism-familiyasi</label>

                <input
                  value={studentName}
                  onChange={e => setStudentName(e.target.value)}
                  placeholder="O‘quvchi ismini kiriting"
                  required
                />

                <label>Yutug‘i</label>

                <textarea
                  value={studentAchievement}
                  onChange={e =>
                    setStudentAchievement(e.target.value)
                  }
                  placeholder="O‘quvchining yutug‘ini kiriting"
                  rows={4}
                  required
                />

                <label>Sinf</label>

                <input
                  value={studentClass}
                  onChange={e => setStudentClass(e.target.value)}
                  placeholder="Masalan: 9-A"
                />

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="outline-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Bekor qilish
                  </button>

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={saving}
                  >
                    <Plus size={17} />
                    {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                  </button>
                </div>
              </form>
            )}

            {/* YANGILIK VA TADBIR FORMASI */}

            {(activeModal === 'event' ||
              activeModal === 'news') && (
                <form
                  className="admin-form"
                  onSubmit={e =>
                    void saveContent(
                      e,
                      activeModal === 'news' ? 'news' : 'event'
                    )
                  }
                >
                  <label>{t.title}</label>

                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Sarlavhani kiriting"
                    required
                  />

                  <label>{t.description}</label>

                  <textarea
                    value={description}
                    onChange={e =>
                      setDescription(e.target.value)
                    }
                    placeholder="Batafsil ma’lumot"
                    rows={5}
                    required
                  />

                  <label>{t.date}</label>

                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />

                  <div className="admin-modal-actions">
                    <button
                      type="button"
                      className="outline-button"
                      onClick={closeModal}
                      disabled={saving}
                    >
                      Bekor qilish
                    </button>

                    <button
                      className="primary-button"
                      type="submit"
                      disabled={saving}
                    >
                      <Plus size={17} />
                      {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                    </button>
                  </div>
                </form>
              )}
          </section>
        </div>
      )}

      {!activeModal && error && (
        <DataError message={error} />
      )}

      {message && (
        <p className="admin-feedback" role="status">
          {message}
        </p>
      )}

      <div className="admin-notice">
        <ShieldCheck size={20} />
        Admin autentifikatsiyasi va ma’lumotlar bazasi Supabase orqali boshqariladi.
      </div>
    </main>
  )
}

// ========================================
// 404 PAGE
// ========================================

function NotFound() {
  return (
    <main className="page-container not-found">
      <h1>404</h1>
      <h2>Sahifa topilmadi</h2>
      <p>Siz qidirayotgan sahifa mavjud emas.</p>

      <Link to="/" className="primary-button">
        <HomeIcon size={17} />
        Bosh sahifaga qaytish
      </Link>
    </main>
  )
}
