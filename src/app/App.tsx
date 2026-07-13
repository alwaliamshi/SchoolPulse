import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  BookMarked,
  BookOpen,
  BookText,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  FileText,
  GraduationCap,
  Home,
  Laptop2,
  Library,
  MapPin,
  Menu,
  PanelsTopLeft,
  Presentation,
  School,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useParams } from 'react-router-dom'
import './App.css'
import MediaUploader from '../features/gallery/components/MediaUploader'
import {
  administration,
  aiFeatures,
  announcements,
  galleryImages,
  ministryStats,
  resourcesBySubject,
  roadmapItems,
  schoolDirectory,
  teachers,
} from '../config/schoolPulseData'

const resourceIconMap = {
  Mathematics: BookOpen,
  'English Language': BookText,
  Physics: Presentation,
  Chemistry: FileText,
  Biology: BookOpen,
  Economics: FileText,
  Government: BookOpen,
  Geography: Library,
  'Digital Technology': Laptop2,
  'Agricultural Science': School,
  'Livestock Farming': School,
  Religion: BookMarked,
}

const formatContent = (value?: string) => {
  if (!value) return 'Profile will be available soon'
  const normalizedValue = value.trim().toLowerCase()
  return normalizedValue === 'placeholder' || normalizedValue.includes('placeholder') || normalizedValue === 'information will be updated'
    ? 'Profile will be available soon'
    : value
}

function FadeInSection({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function AppShell() {
  const [selectedSchool] = useState(schoolDirectory[0])
  const whyCards = [
    {
      icon: BookOpen,
      title: 'Teacher Empowerment',
      subtitle: '',
      description: 'Providing teachers with lesson notes, schemes of work, curriculum resources, and professional development opportunities to improve classroom teaching.',
      buttonText: 'Visit School Dashboard',
      href: '/schools/gss-damaturu',
    },
    {
      icon: School,
      title: 'Pilot School',
      subtitle: 'Government Secondary School, Damaturu',
      description: 'The first implementation of SchoolPulse Yobe, serving as a demonstration of how schools across the state can be digitally connected.',
      buttonText: 'Visit School Dashboard',
      href: '/schools/gss-damaturu',
    },
    {
      icon: Compass,
      title: 'Statewide Vision',
      subtitle: '',
      description: 'SchoolPulse Yobe is designed to grow from one pilot school into a scalable platform connecting secondary schools throughout Yobe State.',
      buttonText: 'Explore the Interactive Map',
      href: '#map-section',
    },
    {
      icon: Sparkles,
      title: 'Educational Innovation',
      subtitle: '',
      description: 'Combining technology, collaboration, and digital resources to support teachers, students, school leaders, and education stakeholders.',
      buttonText: 'Learn More',
      href: '/about',
    },
  ]
  const featuredTeachers = [
    teachers.find((teacher) => teacher.id === 'alwali-umara-amshi'),
    teachers.find((teacher) => teacher.id === 'muhd-aminu-yusuf'),
    teachers.find((teacher) => teacher.id === 'usman-bulama-ali'),
    teachers.find((teacher) => teacher.id === 'khadija-abubakar-gujba'),
    teachers.find((teacher) => teacher.id === 'abdul-bukar-dikwa'),
    teachers.find((teacher) => teacher.id === 'aisha-shettima'),
  ].filter((teacher): teacher is NonNullable<typeof teacher> => Boolean(teacher))
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [classFilter, setClassFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('asc')

  const departments = useMemo(() => ['All', ...Array.from(new Set(teachers.map((teacher) => teacher.department)))], [search])
  const subjects = useMemo(() => ['All', ...Array.from(new Set(teachers.map((teacher) => teacher.subject)))], [search])
  const classes = useMemo(() => ['All', ...Array.from(new Set(teachers.flatMap((teacher) => teacher.classesTaught)))], [search])

  const filteredTeachers = useMemo(() => {
    const normalizedSearch = search.toLowerCase()
    const list = teachers.filter((teacher) => {
      const matchesSearch = [teacher.fullName, teacher.department, teacher.subject, teacher.classesTaught.join(' ')].some((value) => value.toLowerCase().includes(normalizedSearch))
      const matchesDepartment = departmentFilter === 'All' || teacher.department === departmentFilter
      const matchesSubject = subjectFilter === 'All' || teacher.subject === subjectFilter
      const matchesClass = classFilter === 'All' || teacher.classesTaught.some((cls) => cls === classFilter)
      return matchesSearch && matchesDepartment && matchesSubject && matchesClass
    })

    return list.sort((a, b) => {
      const nameA = a.fullName.toLowerCase()
      const nameB = b.fullName.toLowerCase()
      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA)
    })
  }, [search, departmentFilter, subjectFilter, classFilter, sortOrder])

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <School size={18} />
          </div>
          <div>
            <strong>SchoolPulse Yobe</strong>
            <span>Digital Education Ecosystem</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/schools/gss-damaturu">Schools</NavLink>
          <NavLink to="/resources">Resources</NavLink>
          <NavLink to="/teachers">Academic Staff</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" type="button" aria-label="Search">
            <Search size={18} />
          </button>
          <button className="button ghost" type="button" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu size={18} />
          </button>
          <Link className="button primary" to="/schools/gss-damaturu">
            Sign In
          </Link>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav">
          <NavLink to="/" end onClick={() => setMobileOpen(false)}>Home</NavLink>
          <NavLink to="/schools/gss-damaturu" onClick={() => setMobileOpen(false)}>Schools</NavLink>
          <NavLink to="/resources" onClick={() => setMobileOpen(false)}>Resources</NavLink>
          <NavLink to="/teachers" onClick={() => setMobileOpen(false)}>Academic Staff</NavLink>
          <NavLink to="/about" onClick={() => setMobileOpen(false)}>About</NavLink>
          <NavLink to="/contact" onClick={() => setMobileOpen(false)}>Contact</NavLink>
        </div>
      )}

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <FadeInSection className="hero-section">
                  <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                    <div className="eyebrow">
                      <Sparkles size={16} /> Pilot School • Government Secondary School, Damaturu
                    </div>
                    <h1>Government Secondary School, Damaturu</h1>
                    <p className="hero-subtitle">A forward-looking digital learning environment for students, teachers, and school leadership.</p>
                    <p className="hero-description">
                      SchoolPulse Yobe brings together school information, teaching resources, leadership updates, and digital engagement in a calm, professional experience designed for the future of education in Yobe State.
                    </p>
                    <div className="hero-actions">
                      <Link className="button primary large" to="/schools/gss-damaturu">
                        Explore Schools
                      </Link>
                      <a className="button secondary large" href="#map-section">
                        Watch Demo
                      </a>
                    </div>
                  </motion.div>
                </FadeInSection>

                <FadeInSection className="why-section" aria-label="Why SchoolPulse Yobe">
                  <div className="why-heading">
                    <div className="eyebrow"><Sparkles size={16} /> WHY SCHOOLPULSE YOBE?</div>
                    <h2>Building a Connected Future for Education in Yobe State.</h2>
                  </div>
                  <div className="why-grid">
                    {whyCards.map(({ icon: Icon, title, subtitle, description, buttonText, href }) => (
                      <article key={title} className="why-card">
                        <div className="why-icon">
                          <Icon size={24} />
                        </div>
                        <h3>{title}</h3>
                        {subtitle ? <p className="why-subtitle">{subtitle}</p> : null}
                        <p className="why-description">{description}</p>
                        {href.startsWith('#') ? (
                          <a className="why-card-button" href={href}>
                            {buttonText}
                            <ArrowRight size={16} />
                          </a>
                        ) : (
                          <Link className="why-card-button" to={href}>
                            {buttonText}
                            <ArrowRight size={16} />
                          </Link>
                        )}
                      </article>
                    ))}
                  </div>
                </FadeInSection>

                <FadeInSection className="welcome-section">
                  <div className="welcome-card">
                    <div className="welcome-copy">
                      <div className="eyebrow"><BadgeCheck size={16} /> Welcome to Government Secondary School, Damaturu</div>
                      <h3>Building a thriving learning community through excellence, discipline, and opportunity.</h3>
                      <p>
                        Government Secondary School, Damaturu is committed to creating a nurturing academic environment where students grow in confidence, teachers are supported, and the school continues to evolve with the future of education in mind.
                      </p>
                      <p>
                        Our approach combines strong values, a commitment to quality teaching, and a clear vision for digital learning that strengthens both learning outcomes and school communication.
                      </p>
                      <p className="welcome-signoff">Together, we are shaping a future of shared purpose and educational excellence.</p>
                      <div className="welcome-signature">
                        <strong>School Leadership</strong>
                        <span>Government Secondary School, Damaturu</span>
                      </div>
                    </div>
                    <div className="welcome-photo">
                      <span>Leadership Portrait</span>
                      <small>Official photo will be added soon</small>
                    </div>
                  </div>
                </FadeInSection>

                <FadeInSection className="teachers-section">
                  <div className="section-heading">
                    <div className="eyebrow"><GraduationCap size={16} /> Academic Staff</div>
                    <h2>The heart of the school, supporting learning, growth, and academic excellence.</h2>
                  </div>
                  <div className="teacher-grid homepage-teachers">
                    {featuredTeachers.map((teacher) => (
                      <article key={teacher.id} className="teacher-card home-teacher-card">
                        <div className="teacher-photo">Profile will be available soon</div>
                        <div className="teacher-info">
                          <h3>{teacher.fullName}</h3>
                          <p><strong>Subject:</strong> {teacher.subject}</p>
                          <p><strong>Classes:</strong> {teacher.classesTaught.join(', ')}</p>
                          <p className="teacher-summary">{formatContent(teacher.biography)}</p>
                        </div>
                        <div className="teacher-actions">
                          <Link className="button primary small" to={`/teachers/${teacher.id}`}>View Profile</Link>
                          <Link className="button secondary small" to="/resources">Resources</Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </FadeInSection>

                <FadeInSection className="map-section">
                  <div className="section-heading">
                    <div className="eyebrow"><MapPin size={16} /> Interactive Yobe Map</div>
                    <h2>Locate schools and open a dynamic school experience.</h2>
                  </div>
                  <div className="map-card glass">
                    <div className="map-toolbar">
                      <div className="search-box">
                        <Search size={16} />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search schools" />
                      </div>
                      <div className="select-pill">
                        <Compass size={16} /> {selectedSchool.name}, {selectedSchool.location}
                      </div>
                    </div>
                    <div className="map-area">
                      <div className="map-svg" aria-label="Stylized Yobe State map">
                        <div className="map-shape" />
                        <button className="map-pin active" type="button">
                          <MapPin size={16} />
                        </button>
                      </div>
                      <div className="map-sidepanel">
                        <div className="school-card">
                          <h3>{selectedSchool.name}</h3>
                          <p>{selectedSchool.location}</p>
                          <div className="tag-row">
                            <span>{selectedSchool.region}</span>
                            <span>{selectedSchool.type}</span>
                          </div>
                          <Link className="button primary full" to={`/schools/${selectedSchool.slug}`}>
                            Open School Dashboard
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeInSection>

                <FadeInSection className="section-grid">
                  <div className="glass panel">
                    <div className="eyebrow"><GraduationCap size={16} /> Teacher Empowerment</div>
                    <h3>Providing teachers with lesson notes, schemes of work, teaching resources, and professional development tools.</h3>
                  </div>
                  <div className="glass panel">
                    <div className="eyebrow"><BookOpen size={16} /> Digital Resource Centre</div>
                    <h3>A centralized repository for curriculum, lesson notes, WAEC/NECO resources, and digital learning materials.</h3>
                  </div>
                  <div className="glass panel">
                    <div className="eyebrow"><Building2 size={16} /> Connected Schools</div>
                    <h3>A scalable platform designed to connect schools across Yobe State through technology and collaboration.</h3>
                  </div>
                  <div className="glass panel">
                    <div className="eyebrow"><Library size={16} /> Pilot School</div>
                    <h3>Government Secondary School, Damaturu</h3>
                  </div>
                </FadeInSection>
              </>
            }
          />

          <Route path="/schools/:slug" element={<SchoolDashboard selectedSchool={selectedSchool} />} />
          <Route path="/resources" element={<ResourceCenter />} />
          <Route path="/teachers" element={<TeacherPortal departments={departments} subjects={subjects} classes={classes} filteredTeachers={filteredTeachers} search={search} setSearch={setSearch} departmentFilter={departmentFilter} setDepartmentFilter={setDepartmentFilter} subjectFilter={subjectFilter} setSubjectFilter={setSubjectFilter} classFilter={classFilter} setClassFilter={setClassFilter} sortOrder={sortOrder} setSortOrder={setSortOrder} />} />
          <Route path="/teachers/:teacherId" element={<TeacherProfilePage />} />
          <Route path="/about" element={<AboutSection />} />
          <Route path="/contact" element={<ContactSection />} />
        </Routes>
      </main>

      <footer className="footer">
        <div>
          <h4>SchoolPulse Yobe</h4>
          <p>A Digital Education Initiative</p>
          <p>Connecting Schools.<br />Empowering Teachers.<br />Transforming Education.</p>
        </div>
        <div>
          <h4>Pilot Implementation</h4>
          <p>Government Secondary School, Damaturu</p>
          <p>Designed to support the future of digital education across Yobe State.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <p>School Dashboard</p>
          <p>Teaching Resources</p>
          <p>Academic Staff</p>
        </div>
      </footer>
    </div>
  )
}

function SchoolDashboard({ selectedSchool }: { selectedSchool: typeof schoolDirectory[0] }) {
  const stats = [
    { label: 'Students', value: 'Data Coming Soon' },
    { label: 'Teaching Staff', value: 'Data Coming Soon' },
    { label: 'Classrooms', value: 'To Be Updated' },
    { label: 'WAEC Performance', value: 'Coming Soon' },
  ]

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero glass">
        <div className="dashboard-hero-copy">
          <div className="eyebrow"><BadgeCheck size={16} /> School Profile</div>
          <h2>{selectedSchool.name}</h2>
          <p className="dashboard-location">📍 {selectedSchool.location}, Yobe State, Nigeria</p>
          <p className="dashboard-motto">Empowering Minds • Building Future Leaders • Transforming Education</p>
          <p className="dashboard-hero-message">{selectedSchool.mission}</p>
          <div className="hero-actions">
            <Link className="button primary" to="/resources">Download Resources</Link>
            <Link className="button secondary" to="/teachers">View Staff</Link>
          </div>
        </div>
        <div className="dashboard-hero-visual">
          <div className="hero-photo">School Building<br /><small>Official photo will be added soon</small></div>
          <div className="hero-photo small">Leadership Portrait<br /><small>Profile will be available soon</small></div>
        </div>
      </section>

      <section className="welcome-card dashboard-welcome">
        <div className="welcome-copy">
          <div className="eyebrow"><BadgeCheck size={16} /> Welcome to Government Secondary School, Damaturu</div>
          <h3>A forward-looking school community grounded in excellence and purpose.</h3>
          <p>Government Secondary School, Damaturu continues to strengthen its learning culture through strong teaching practice, student support, and a clear vision for the future of education.</p>
          <p>Our school community is built around academic excellence, character development, and meaningful digital engagement that supports both teachers and learners.</p>
          <p className="welcome-signoff">Together, we are shaping confident learners and responsible future leaders.</p>
          <div className="welcome-signature">
            <strong>School Leadership</strong>
            <span>Government Secondary School, Damaturu</span>
          </div>
        </div>
        <div className="welcome-photo">
          <span>Leadership Portrait</span>
          <small>Official photo will be added soon</small>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((item) => (
          <div key={item.label} className="stat-card glass">
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </section>

      <section className="content-columns">
        <div className="glass section-card about-story-card">
          <div className="section-heading compact">
            <h3>About the School</h3>
            <div className="eyebrow"><Building2 size={16} /> School Story</div>
          </div>
          <div className="about-story-grid">
            <div className="about-story-item">
              <div className="about-story-icon"><School size={18} /></div>
              <div>
                <h4>Who We Are</h4>
                <p>{selectedSchool.history}</p>
              </div>
            </div>
            <div className="about-story-item">
              <div className="about-story-icon"><Compass size={18} /></div>
              <div>
                <h4>Mission</h4>
                <p>{selectedSchool.mission}</p>
              </div>
            </div>
            <div className="about-story-item">
              <div className="about-story-icon"><Sparkles size={18} /></div>
              <div>
                <h4>Vision</h4>
                <p>{selectedSchool.vision}</p>
              </div>
            </div>
            <div className="about-story-item">
              <div className="about-story-icon"><BadgeCheck size={18} /></div>
              <div>
                <h4>Core Values</h4>
                <div className="tag-row">
                  {selectedSchool.values.map((value) => <span key={value}>{value}</span>)}
                </div>
              </div>
            </div>
            <div className="about-story-item full-width">
              <div className="about-story-icon"><BookOpen size={18} /></div>
              <div>
                <h4>Motto</h4>
                <p>{selectedSchool.motto}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass section-card">
          <div className="section-heading compact">
            <h3>School Leadership</h3>
            <div className="eyebrow"><Users size={16} /> Official Roles</div>
          </div>
          <div className="card-list">
            {administration.map((person) => (
              <div key={person.role} className="soft-card leadership-card">
                <div className="leadership-portrait">Photo Placeholder</div>
                <div className="leadership-meta">
                  <strong>{person.role}</strong>
                  <p>Profile will be available soon</p>
                  <Link className="button secondary small" to="/teachers">View Profile</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-columns">
        <div className="glass section-card">
          <div className="section-heading compact">
            <h3>Academic Staff</h3>
            <div className="eyebrow"><GraduationCap size={16} /> Teaching Excellence</div>
          </div>
          <p>Our academic staff are the heart of the school. Explore teacher profiles, teaching resources, and classroom support opportunities.</p>
          <Link className="button primary small" to="/teachers">View Academic Staff</Link>
        </div>
        <div className="glass section-card">
          <div className="section-heading compact">
            <h3>Announcements</h3>
            <div className="eyebrow"><CalendarDays size={16} /> Recent Notices</div>
          </div>
          <div className="card-list">
            {announcements.slice(0, 3).map((item) => (
              <div key={item.title} className="soft-card">
                <div className="bullet-icon"><CheckCircle2 size={14} /></div>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.type}</p>
                  <span>{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="glass section-card">
        <div className="section-heading compact">
          <h3>Resource Centre</h3>
          <div className="eyebrow"><BookMarked size={16} /> Teaching Resources</div>
        </div>
        <div className="resource-grid">
          {resourcesBySubject.map((item) => {
            const Icon = resourceIconMap[item.subject as keyof typeof resourceIconMap] || BookOpen
            return (
              <div key={item.subject} className="resource-card">
                <div className="resource-card-head">
                  <div className="resource-icon"><Icon size={18} /></div>
                  <h4>{item.subject}</h4>
                </div>
                <div className="resource-list-chips">
                  {item.resources.map((resource) => (
                    <span key={resource} className="resource-chip"><ClipboardList size={12} /> {resource}</span>
                  ))}
                </div>
                <button className="button ghost small" type="button">Download Resources <Download size={14} /></button>
              </div>
            )
          })}
        </div>
      </section>

      <section className="glass section-card">

  <div className="section-heading compact">
    <h3>School Gallery</h3>

    <div className="eyebrow">
      <PanelsTopLeft size={16} /> School Life
    </div>
  </div>

  <MediaUploader
    title="Upload School Images"
  />

  <div className="gallery-grid">
    {galleryImages.map((label, index) => (
      <div
        key={label}
        className={`gallery-tile tile-${index % 4}`}
      >
        <div className="gallery-label">
          {label}
        </div>
      </div>
    ))}
  </div>

</section>

      <section className="glass section-card">
        <div className="section-heading compact">
          <h3>Future-ready Tools</h3>
          <div className="eyebrow"><Sparkles size={16} /> Coming Soon</div>
        </div>
        <div className="ai-grid">
          {aiFeatures.map((feature) => (
            <div key={feature} className="ai-card">
              <Sparkles size={18} />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function ResourceCenter() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div className="eyebrow"><BookMarked size={16} /> Resource Centre</div>
        <h2>Structured digital learning resources for every subject and every teacher.</h2>
      </div>
      <div className="resource-grid">
        {resourcesBySubject.map((item) => {
          const Icon = resourceIconMap[item.subject as keyof typeof resourceIconMap] || BookOpen
          return (
            <div key={item.subject} className="resource-card">
              <div className="resource-card-head">
                <div className="resource-icon"><Icon size={18} /></div>
                <h4>{item.subject}</h4>
              </div>
              <div className="resource-list-chips">
                {item.resources.map((resource) => (
                  <span key={resource} className="resource-chip"><ClipboardList size={12} /> {resource}</span>
                ))}
              </div>
              <button className="button ghost small" type="button">Open Pack</button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function TeacherPortal({ departments, subjects, classes, filteredTeachers, search, setSearch, departmentFilter, setDepartmentFilter, subjectFilter, setSubjectFilter, classFilter, setClassFilter, sortOrder, setSortOrder }: { departments: string[]; subjects: string[]; classes: string[]; filteredTeachers: typeof teachers; search: string; setSearch: (value: string) => void; departmentFilter: string; setDepartmentFilter: (value: string) => void; subjectFilter: string; setSubjectFilter: (value: string) => void; classFilter: string; setClassFilter: (value: string) => void; sortOrder: string; setSortOrder: (value: string) => void }) {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div className="eyebrow"><GraduationCap size={16} /> Academic Staff</div>
        <h2>Government Secondary School, Damaturu • 2026/2027 Academic Session</h2>
        <p className="page-intro">Our academic staff are the heart of the school. Explore teacher profiles, subject areas, and the teaching resources that support learning across the campus.</p>
      </div>

      <div className="filters-grid">
        <div className="search-box wide">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teacher name" />
        </div>
        <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
          {departments.map((department) => <option key={department} value={department}>{department}</option>)}
        </select>
        <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}>
          {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
        </select>
        <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
          {classes.map((cls) => <option key={cls} value={cls}>{cls}</option>)}
        </select>
        <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
          <option value="asc">Alphabetical A–Z</option>
          <option value="desc">Alphabetical Z–A</option>
        </select>
      </div>

      <div className="teacher-grid">
        {filteredTeachers.map((teacher) => (
          <div key={teacher.id} className="teacher-card glass">
            <div className="teacher-photo">Teacher Portrait<br /><small>Profile will be available soon</small></div>
            <div className="teacher-info">
              <h3>{teacher.fullName}</h3>
              <p><strong>Department / Subject:</strong> {teacher.department} / {teacher.subject}</p>
              <p><strong>Classes Taught:</strong> {teacher.classesTaught.join(', ')}</p>
              <p><strong>Qualification:</strong> {formatContent(teacher.qualification)}</p>
              <p><strong>Years of Service:</strong> {formatContent(teacher.yearsOfService)}</p>
              <p><strong>Teaching Focus:</strong> {formatContent(teacher.biography)}</p>
            </div>
            <div className="teacher-actions">
              <button className="button primary small" type="button">Download Lesson Notes</button>
              <Link className="button secondary small" to={`/teachers/${teacher.id}`}>View Profile</Link>
              <button className="button ghost small" type="button">View Timetable</button>
              <button className="button ghost small" type="button">Teaching Resources</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function TeacherProfilePage() {
  const { teacherId } = useParams()
  const teacher = teachers.find((entry) => entry.id === teacherId)

  if (!teacher) {
    return <section className="page-section"><h2>Teacher not found</h2></section>
  }

  return (
    <section className="page-section">
      <div className="teacher-profile-card glass">
        <div className="teacher-photo large">Teacher Portrait<br /><small>Profile will be available soon</small></div>
        <div className="teacher-profile-info">
          <div className="eyebrow"><GraduationCap size={16} /> Teacher Profile</div>
          <h2>{teacher.fullName}</h2>
          <p><strong>Department:</strong> {teacher.department}</p>
          <p><strong>Subject:</strong> {teacher.subject}</p>
          <p><strong>Classes Taught:</strong> {teacher.classesTaught.join(', ')}</p>
          <p><strong>Qualification:</strong> {formatContent(teacher.qualification)}</p>
          <p><strong>Years of Service:</strong> {formatContent(teacher.yearsOfService)}</p>
          <p><strong>Teaching Focus:</strong> {formatContent(teacher.biography)}</p>
        </div>
      </div>

      <div className="section-grid">
        <div className="glass panel">
          <h3>Weekly Timetable</h3>
          <p>{teacher.timetable}</p>
        </div>
        <div className="glass panel">
          <h3>Lesson Notes Repository</h3>
          <p>{teacher.lessonNotes}</p>
        </div>
        <div className="glass panel">
          <h3>Scheme of Work</h3>
          <p>Coming Soon</p>
        </div>
        <div className="glass panel">
          <h3>Curriculum</h3>
          <p>Coming Soon</p>
        </div>
        <div className="glass panel">
          <h3>Assignments</h3>
          <p>Coming Soon</p>
        </div>
        <div className="glass panel">
          <h3>WAEC / NECO Resources</h3>
          <p>Coming Soon</p>
        </div>
        <div className="glass panel">
          <h3>Gallery</h3>
          <p>Coming Soon</p>
        </div>
        <div className="glass panel">
          <h3>Professional Development Certificates</h3>
          <p>{teacher.professionalDevelopment}</p>
        </div>
        <div className="glass panel">
          <h3>Classroom Announcements</h3>
          <p>Coming Soon</p>
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div className="eyebrow"><Compass size={16} /> About SchoolPulse Yobe</div>
        <h2>A state-wide digital ecosystem imagined for the future of education in Yobe.</h2>
      </div>
      <div className="section-grid">
        <div className="glass panel">
          <h3>Vision</h3>
          <p>To connect every school in Yobe State with modern tools that improve education quality and administration.</p>
        </div>
        <div className="glass panel">
          <h3>Roadmap</h3>
          <ul className="roadmap-list">
            {roadmapItems.map((item) => (
              <li key={item}><ArrowRight size={14} /> {item}</li>
            ))}
          </ul>
        </div>
        <div className="glass panel">
          <h3>Ministry Dashboard</h3>
          <div className="stats-grid compact">
            {ministryStats.map((item) => (
              <div key={item.label} className="stat-card glass small">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ContactSection() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div className="eyebrow"><Home size={16} /> Contact & Support</div>
        <h2>Built to support the Ministry of Education, schools, and education stakeholders.</h2>
      </div>
      <div className="section-grid">
        <div className="glass panel">
          <h3>Contact</h3>
          <p>Ministry of Education</p>
          <p>Damaturu, Yobe State</p>
          <p>info@schoolpulseyobe.gov.ng</p>
        </div>
        <div className="glass panel">
          <h3>Newsletter</h3>
          <p>Stay informed about school digital transformation, resources, and updates.</p>
        </div>
      </div>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
