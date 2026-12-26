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
  Info,
  Laptop2,
  Library,
  Mail,
  MapPin,
  Menu,
  PanelsTopLeft,
  Phone,
  Presentation,
  School,
  Search,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import './App.css'
import HomePage, { YobeMapMark } from './HomePage'
import MediaUploader from '../features/gallery/components/MediaUploader'
import AdminLogin from '../admin/pages/AdminLogin'
import AdminDashboard from '../admin/pages/AdminDashboard'
import { RequireAuth } from '../features/auth/RequireAuth'
import { useAuth } from '../features/auth/useAuth'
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

const getTeacherInitials = (fullName: string) => {
  const nameParts = fullName.trim().split(/\s+/).filter(Boolean)
  const firstInitial = nameParts[0]?.[0] ?? ''
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : ''
  return `${firstInitial}${lastInitial}`.toUpperCase()
}

const MapPreview = lazy(() => import('../features/map/MapPreview'))

function AppShell() {
  const { status, profile } = useAuth()
  const pathname = useLocation().pathname
  const isHomePage = pathname === '/'
  const isMapPage = pathname === '/map'
  const isPublicShellPage =
    pathname.startsWith('/schools/') ||
    pathname === '/resources' ||
    pathname === '/teachers' ||
    pathname.startsWith('/teachers/') ||
    pathname === '/about' ||
    pathname === '/contact'

  console.log('AUTH STATUS:', status)
  console.log('PROFILE:', profile)

  const [selectedSchool] = useState(schoolDirectory[0])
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
    <div className={`app-shell${isHomePage ? ' app-shell-home' : ''}${isMapPage ? ' app-shell-map' : ''}${isPublicShellPage ? ' app-shell-public' : ''}`}>
      <header className="topbar">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <YobeMapMark className="brand-map-mark" />
          </div>
          <div>
            <strong>SchoolPulse Yobe</strong>
            <span>Digital Education Ecosystem</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end><Home className="nav-link-icon" size={15} aria-hidden="true" />Home</NavLink>
          <NavLink to="/schools/gss-damaturu"><School className="nav-link-icon" size={15} aria-hidden="true" />Schools</NavLink>
          <NavLink to="/resources"><BookOpen className="nav-link-icon" size={15} aria-hidden="true" />Resources</NavLink>
          <NavLink to="/teachers"><Users className="nav-link-icon" size={15} aria-hidden="true" />Academic Staff</NavLink>
          <NavLink to="/about"><Info className="nav-link-icon" size={15} aria-hidden="true" />About</NavLink>
          <NavLink to="/contact"><Mail className="nav-link-icon" size={15} aria-hidden="true" />Contact</NavLink>
        </nav>

        <div className="nav-actions">
          <button className="icon-button header-search" type="button" aria-label="Search">
            <Search size={18} />
          </button>
          <button className="button ghost header-menu" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation menu">
            <Menu size={18} />
          </button>
          {status === "authenticated" ? (
  <Link className="button primary" to="/admin/dashboard">
    <UserRound className="nav-link-icon" size={17} aria-hidden="true" />
    Dashboard
  </Link>
      ) : (
  <Link className="button primary" to="/admin/login">
    <UserRound className="nav-link-icon" size={17} aria-hidden="true" />
    Sign In
  </Link>
      )}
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
          <Route path="/" element={<HomePage selectedSchool={selectedSchool} />} />

          <Route
            path="/map"
            element={
              <Suspense fallback={<p role="status">Loading map preview…</p>}>
                <MapPreview />
              </Suspense>
            }
          />
          <Route path="/map-preview" element={<Navigate to="/map" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
  path="/admin/dashboard"
  element={
    <RequireAuth
      roles={['master_admin', 'super_admin']}
      loginPath="/admin/login"
      unauthorizedPath="/"
    >
      <AdminDashboard />
    </RequireAuth>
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

      {isHomePage || isMapPage ? (
        <footer className="footer homepage-footer">
          <div className="homepage-footer-brand">
            <YobeMapMark className="footer-map-mark" />
            <div>
              <h4>SchoolPulse Yobe</h4>
              <p className="footer-tagline">A Digital Education Initiative</p>
              <p>Connecting Schools. Empowering Teachers. Transforming Education.</p>
            </div>
          </div>
          <div className="homepage-footer-pilot">
            <span className="footer-icon-circle"><MapPin size={22} aria-hidden="true" /></span>
            <div>
              <h4>Pilot Implementation</h4>
              <p>Government Secondary School, Damaturu</p>
              <p className="footer-tagline">Designed to support the future of digital education across Yobe State.</p>
            </div>
          </div>
          <div className="homepage-footer-explore">
            <span className="footer-icon-circle"><Compass size={22} aria-hidden="true" /></span>
            <div>
              <h4>Explore</h4>
              <div className="footer-explore-links">
                <Link to={`/schools/${selectedSchool.slug}`}>School Dashboard</Link>
                <Link to="/resources">Teaching Resources</Link>
                <Link to="/teachers">Academic Staff</Link>
              </div>
            </div>
          </div>
        </footer>
      ) : (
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
      )}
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
  const [searchQuery, setSearchQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [resourceFilter, setResourceFilter] = useState('all')
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const resourceTypes = useMemo(
    () => [...new Set(resourcesBySubject.flatMap((item) => item.resources))],
    [],
  )
  const filteredSubjects = useMemo(
    () => resourcesBySubject.flatMap((item) => {
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return []

      const subjectMatchesQuery = item.subject.toLowerCase().includes(normalizedQuery)
      const resources = item.resources.filter((resource) => (
        (resourceFilter === 'all' || resource === resourceFilter)
        && (!normalizedQuery || subjectMatchesQuery || resource.toLowerCase().includes(normalizedQuery))
      ))

      return resources.length > 0 ? [{ ...item, resources }] : []
    }),
    [normalizedQuery, resourceFilter, subjectFilter],
  )
  const hasActiveFilters = normalizedQuery.length > 0 || subjectFilter !== 'all' || resourceFilter !== 'all'

  return (
    <section className="page-section resources-page">
      <header className="resource-intro">
        <div className="resource-intro-copy">
          <div className="resource-intro-eyebrow"><BookMarked size={16} aria-hidden="true" /> Resource Centre</div>
          <h2>Structured digital learning resources for every subject and every teacher.</h2>
        </div>
        <div className="resource-intro-mark" aria-hidden="true">
          <BookMarked size={38} />
        </div>
      </header>

      <section className="resource-discovery" aria-label="Find resources">
        <div className="resource-discovery-head">
          <span className="resource-discovery-icon"><Search size={18} aria-hidden="true" /></span>
          <div>
            <h3>Find a resource</h3>
            <p>Search by subject or category</p>
          </div>
          {hasActiveFilters && (
            <button
              className="resource-filter-reset"
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSubjectFilter('all')
                setResourceFilter('all')
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="resource-controls" role="search">
          <label className="resource-control">
            <span>Search resources</span>
            <div className="resource-search-field">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search subjects and categories"
              />
            </div>
          </label>
          <label className="resource-control">
            <span>Subject</span>
            <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}>
              <option value="all">All subjects</option>
              {resourcesBySubject.map((item) => <option key={item.subject} value={item.subject}>{item.subject}</option>)}
            </select>
          </label>
          <label className="resource-control">
            <span>Resource category</span>
            <select value={resourceFilter} onChange={(event) => setResourceFilter(event.target.value)}>
              <option value="all">All categories</option>
              {resourceTypes.map((resource) => <option key={resource} value={resource}>{resource}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="resource-collection" aria-labelledby="resource-collection-title">
        <div className="resource-collection-heading">
          <BookOpen size={20} aria-hidden="true" />
          <h3 id="resource-collection-title">Browse by subject</h3>
        </div>
        {filteredSubjects.length > 0 ? (
          <div className="resource-grid">
            {filteredSubjects.map((item) => {
              const Icon = resourceIconMap[item.subject as keyof typeof resourceIconMap] || BookOpen
              return (
                <article key={item.subject} className="resource-card">
                  <div className="resource-card-head">
                    <div className="resource-icon"><Icon size={18} aria-hidden="true" /></div>
                    <h4>{item.subject}</h4>
                  </div>
                  <div className="resource-card-content">
                    <p className="resource-list-label">Resource categories</p>
                    <div className="resource-list-chips">
                      {item.resources.map((resource) => (
                        <span key={resource} className="resource-chip"><ClipboardList size={12} aria-hidden="true" /> {resource}</span>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="resource-empty-state" role="status">
            <BookOpen size={22} aria-hidden="true" />
            <div>
              <h3>No matching resources</h3>
              <p>Try changing your search or filters.</p>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}

function TeacherPortal({ departments, subjects, classes, filteredTeachers, search, setSearch, departmentFilter, setDepartmentFilter, subjectFilter, setSubjectFilter, classFilter, setClassFilter, sortOrder, setSortOrder }: { departments: string[]; subjects: string[]; classes: string[]; filteredTeachers: typeof teachers; search: string; setSearch: (value: string) => void; departmentFilter: string; setDepartmentFilter: (value: string) => void; subjectFilter: string; setSubjectFilter: (value: string) => void; classFilter: string; setClassFilter: (value: string) => void; sortOrder: string; setSortOrder: (value: string) => void }) {
  return (
    <section className="page-section teacher-portal-page">
      <header className="section-heading teacher-page-intro">
        <div>
          <div className="eyebrow"><GraduationCap size={16} aria-hidden="true" /> Academic Staff</div>
          <h2>Government Secondary School, Damaturu • 2026/2027 Academic Session</h2>
          <p className="teacher-intro-description">Our academic staff are the heart of the school. Explore teacher profiles, subject areas, and the teaching resources that support learning across the campus.</p>
        </div>
        <div className="teacher-intro-emblem" aria-hidden="true">
          <GraduationCap size={36} />
        </div>
      </header>

      <section className="teacher-discovery" aria-label="Find academic staff">
        <div className="teacher-discovery-heading">
          <span className="teacher-discovery-icon"><Search size={18} aria-hidden="true" /></span>
          <div>
            <h3>Find a teacher</h3>
            <p>Search and refine the staff directory</p>
          </div>
        </div>

        <div className="filters-grid teacher-filters">
          <label className="teacher-filter teacher-filter-search">
            <span>Search staff</span>
            <div className="search-box teacher-search-box">
              <Search size={16} aria-hidden="true" />
              <input type="search" aria-label="Search teacher name" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teacher name" />
            </div>
          </label>
          <label className="teacher-filter">
            <span>Department</span>
            <select aria-label="Filter by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
              {departments.map((department) => <option key={department} value={department}>{department}</option>)}
            </select>
          </label>
          <label className="teacher-filter">
            <span>Subject</span>
            <select aria-label="Filter by subject" value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}>
              {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
            </select>
          </label>
          <label className="teacher-filter">
            <span>Class</span>
            <select aria-label="Filter by class" value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
              {classes.map((cls) => <option key={cls} value={cls}>{cls}</option>)}
            </select>
          </label>
          <label className="teacher-filter">
            <span>Sort by name</span>
            <select aria-label="Sort teachers by name" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="asc">Alphabetical A–Z</option>
              <option value="desc">Alphabetical Z–A</option>
            </select>
          </label>
        </div>
      </section>

      <section className="teacher-directory" aria-label="Teacher directory">
        <div className="teacher-directory-heading">
          <div>
            <p>Academic staff</p>
            <h3>Meet the team</h3>
          </div>
          <span className="teacher-directory-count">{filteredTeachers.length} {filteredTeachers.length === 1 ? 'teacher' : 'teachers'}</span>
        </div>

        {filteredTeachers.length > 0 ? (
          <div className="teacher-grid">
            {filteredTeachers.map((teacher) => (
              <article key={teacher.id} className="teacher-card glass">
                <div className="teacher-photo teacher-directory-portrait" role="img" aria-label={`Portrait placeholder for ${teacher.fullName}`}>
                  <span className="teacher-avatar-initials" aria-hidden="true">{getTeacherInitials(teacher.fullName)}</span>
                  <small>Profile will be available soon</small>
                </div>
                <div className="teacher-info">
                  <h3>{teacher.fullName}</h3>
                  <div className="teacher-identity-tags">
                    <span><Building2 size={13} aria-hidden="true" />{teacher.department}</span>
                    <span><BookOpen size={13} aria-hidden="true" />{teacher.subject}</span>
                  </div>
                  <dl className="teacher-info-list">
                    <div>
                      <dt>Classes Taught</dt>
                      <dd>{teacher.classesTaught.join(', ')}</dd>
                    </div>
                    <div>
                      <dt>Qualification</dt>
                      <dd>{formatContent(teacher.qualification)}</dd>
                    </div>
                    <div>
                      <dt>Years of Service</dt>
                      <dd>{formatContent(teacher.yearsOfService)}</dd>
                    </div>
                    <div className="teacher-meta-wide">
                      <dt>Teaching Focus</dt>
                      <dd>{formatContent(teacher.biography)}</dd>
                    </div>
                  </dl>
                </div>
                <div className="teacher-actions">
                  <Link className="button primary small teacher-profile-link" to={`/teachers/${teacher.id}`}>
                    <UserRound size={15} aria-hidden="true" /> View Profile
                  </Link>
                  <button className="button secondary small teacher-action-unavailable" type="button" disabled>Download Lesson Notes</button>
                  <button className="button ghost small teacher-action-unavailable" type="button" disabled>View Timetable</button>
                  <button className="button ghost small teacher-action-unavailable" type="button" disabled>Teaching Resources</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="teacher-empty-state" role="status">
            <span className="teacher-empty-icon"><Users size={24} aria-hidden="true" /></span>
            <div>
              <h3>No matching teachers</h3>
              <p>Try adjusting your search or filters to find a staff profile.</p>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}

function TeacherProfilePage() {
  const { teacherId } = useParams()
  const teacher = teachers.find((entry) => entry.id === teacherId)

  if (!teacher) {
    return (
      <section className="page-section teacher-profile-page">
        <div className="teacher-profile-not-found" role="status">
          <h2>Teacher not found</h2>
        </div>
      </section>
    )
  }

  const profileGroups = [
    {
      title: 'Teaching & Planning',
      icon: CalendarDays,
      panels: [
        { title: 'Weekly Timetable', content: teacher.timetable },
        { title: 'Lesson Notes Repository', content: teacher.lessonNotes },
        { title: 'Scheme of Work', content: 'Coming Soon' },
        { title: 'Curriculum', content: 'Coming Soon' },
      ],
    },
    {
      title: 'Learning & Assessment',
      icon: BadgeCheck,
      panels: [
        { title: 'Assignments', content: 'Coming Soon' },
        { title: 'WAEC / NECO Resources', content: 'Coming Soon' },
      ],
    },
    {
      title: 'Professional & School Life',
      icon: Building2,
      panels: [
        { title: 'Gallery', content: 'Coming Soon' },
        { title: 'Professional Development Certificates', content: teacher.professionalDevelopment },
        { title: 'Classroom Announcements', content: 'Coming Soon' },
      ],
    },
  ]

  return (
    <section className="page-section teacher-profile-page">
      <div className="teacher-profile-card glass">
        <div className="teacher-photo large teacher-profile-portrait" role="img" aria-label={`Portrait placeholder for ${teacher.fullName}`}>
          <span className="teacher-avatar-initials" aria-hidden="true">{getTeacherInitials(teacher.fullName)}</span>
          <small>Profile will be available soon</small>
        </div>
        <div className="teacher-profile-info">
          <div className="eyebrow"><GraduationCap size={16} /> Teacher Profile</div>
          <h2>{teacher.fullName}</h2>
          <div className="teacher-profile-specialties">
            <span><Building2 size={14} aria-hidden="true" /><small>Department</small>{teacher.department}</span>
            <span><BookOpen size={14} aria-hidden="true" /><small>Subject</small>{teacher.subject}</span>
          </div>
          <dl className="teacher-profile-facts">
            <div>
              <dt>Classes Taught</dt>
              <dd>{teacher.classesTaught.join(', ')}</dd>
            </div>
            <div>
              <dt>Qualification</dt>
              <dd>{formatContent(teacher.qualification)}</dd>
            </div>
            <div>
              <dt>Years of Service</dt>
              <dd>{formatContent(teacher.yearsOfService)}</dd>
            </div>
          </dl>
          <div className="teacher-profile-contact" aria-label="Contact and location">
            <div className="teacher-contact-item">
              <Mail size={16} aria-hidden="true" />
              <span><small>Email</small><strong>{formatContent(teacher.email)}</strong></span>
            </div>
            <div className="teacher-contact-item">
              <Phone size={16} aria-hidden="true" />
              <span><small>Phone</small><strong>{formatContent(teacher.phoneNumber)}</strong></span>
            </div>
            <div className="teacher-contact-item">
              <MapPin size={16} aria-hidden="true" />
              <span><small>Office</small><strong>{formatContent(teacher.officeLocation)}</strong></span>
            </div>
          </div>
          <div className="teacher-profile-focus">
            <span>Teaching Focus</span>
            <p>{formatContent(teacher.biography)}</p>
          </div>
        </div>
      </div>

      <div className="teacher-profile-groups">
        {profileGroups.map((group, index) => {
          const GroupIcon = group.icon
          const headingId = `teacher-profile-group-${index}`

          return (
            <section key={group.title} className="teacher-profile-group" aria-labelledby={headingId}>
              <div className="teacher-profile-group-heading">
                <span><GroupIcon size={18} aria-hidden="true" /></span>
                <h3 id={headingId}>{group.title}</h3>
              </div>
              <div className="teacher-profile-group-grid">
                {group.panels.map(({ title, content }) => (
                  <article key={title} className="teacher-profile-panel glass panel">
                    <h4>{title}</h4>
                    {content.trim().toLowerCase() === 'coming soon' ? (
                      <span className="teacher-coming-soon">Coming Soon</span>
                    ) : (
                      <p>{content}</p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}

function AboutSection() {
  return (
    <section className="page-section about-page">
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
    <section className="page-section contact-page">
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
