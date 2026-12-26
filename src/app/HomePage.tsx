import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  GraduationCap,
  Lightbulb,
  MapPin,
  School,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import homepageStudents from '../assets/homepage-students.png'
import homepageYobeMap from '../assets/homepage-yobe-map.png'
import schoolPhoto from '../assets/school-directory-gss-damaturu.png'
import educationGoalsCrest from '../assets/yobe-education-goals-crest.png'
import { schoolDirectory } from '../config/schoolPulseData'

type HomePageProps = {
  selectedSchool: typeof schoolDirectory[number]
}

const yobeStatePath =
  'M 169 18 C 190 18 204 16 222 18 C 241 19 257 22 274 27 L 296 32 C 310 30 324 35 335 42 L 354 44 C 365 42 376 47 382 55 L 394 61 L 397 74 L 390 88 C 384 96 373 101 361 106 L 355 119 C 348 127 338 130 334 141 L 336 155 C 333 165 324 171 320 180 L 320 195 C 316 205 308 210 305 221 L 303 236 C 298 247 290 252 286 263 L 274 278 C 269 290 259 296 252 306 L 241 321 C 233 329 224 333 217 342 L 207 350 C 198 347 193 339 187 331 L 176 319 C 170 309 163 303 156 294 L 147 281 C 140 270 133 264 128 252 L 117 243 C 112 231 103 226 98 214 L 89 207 C 85 194 76 188 70 176 L 59 169 C 55 157 45 152 39 142 L 27 140 C 19 140 11 137 5 132 L 6 119 C 12 108 18 101 22 90 L 30 80 C 32 68 42 60 48 51 L 55 40 C 67 34 80 31 94 27 C 107 22 120 23 134 22 Z'

export function YobeMapMark({ className }: { className?: string }) {
  const gradientId = `yobe-map-${useId().replace(/:/g, '')}`

  return (
    <svg
      className={className}
      viewBox="0 0 402 362"
      role="img"
      aria-label="Illustrative Yobe State map outline"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="72" y1="22" x2="300" y2="340" gradientUnits="userSpaceOnUse">
          <stop stopColor="#15e543" />
          <stop offset=".48" stopColor="#00a92b" />
          <stop offset="1" stopColor="#006b1d" />
        </linearGradient>
      </defs>
      <path d={yobeStatePath} transform="translate(0 12)" fill="#064c1d" />
      <path d={yobeStatePath} transform="translate(0 7)" fill="#087b25" />
      <path
        d={yobeStatePath}
        fill={`url(#${gradientId})`}
        stroke="#83ff91"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M 28 126 C 42 127 49 121 56 109 M 74 75 C 92 62 110 62 128 56 M 153 38 C 175 36 189 39 208 38"
        fill="none"
        stroke="#b3ffb8"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".55"
      />
    </svg>
  )
}

const quickAccessCards = [
  { title: 'Teaching Resources', to: '/resources', icon: GraduationCap },
  { title: 'Academic Staff', to: '/teachers', icon: Users },
  { title: 'School Dashboard', to: `/schools/${schoolDirectory[0].slug}`, icon: TrendingUp },
  { title: 'Learning Innovation', to: '/about', icon: Lightbulb },
]

const schoolPulseValues = [
  {
    title: 'Connect Schools',
    description: 'Build a stronger education community.',
    icon: BookOpen,
  },
  {
    title: 'Empower Teachers',
    description: 'Provide the tools for better teaching.',
    icon: Users,
  },
  {
    title: 'Transform Education',
    description: 'Drive innovation for a brighter future.',
    icon: TrendingUp,
  },
]

export default function HomePage({ selectedSchool }: HomePageProps) {
  return (
    <div className="home-page">
      <section className="hero-section home-hero-section" aria-labelledby="home-hero-title">
        <div className="hero-copy">
          <h1 id="home-hero-title">
            Welcome to
            <span>SchoolPulse Yobe</span>
          </h1>
          <div className="hero-heading-underline" />
          <p className="hero-tagline">
            Empowering Schools. Enriching Learning.
            <br />
            Building a Smarter Yobe.
          </p>
          <p className="hero-description">
            A comprehensive digital platform for schools, teachers and learners
            across Yobe State.
          </p>
          <div className="hero-actions">
            <Link className="button primary large" to={`/schools/${selectedSchool.slug}`}>
              <School size={18} aria-hidden="true" />
              Explore Schools
              <ChevronRight size={17} aria-hidden="true" />
              <ChevronRight className="hero-double-chevron" size={17} aria-hidden="true" />
            </Link>
            <Link className="button secondary large" to="/resources">
              <BookOpen size={19} aria-hidden="true" />
              Access Resources
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-reference-students"
            src={homepageStudents}
            alt="Yobe school students in uniform, studying together."
          />
          <Link
            className="hero-reference-map-link"
            to="/map"
            aria-label="Open the interactive map of Yobe State"
          >
            <img
              className="hero-reference-map"
              src={homepageYobeMap}
              alt="Glossy green Yobe State map with decorative markers; the markers do not represent school coordinates."
            />
          </Link>
        </div>
      </section>

      <div className="home-content-grid">
        <section className="home-directory-panel" id="school-directory" aria-labelledby="school-directory-title">
          <div className="home-panel-heading">
            <h2 id="school-directory-title">
              <Building2 size={26} aria-hidden="true" />
              School Directory
            </h2>
            <a href="#school-directory">
              View All Schools
              <ChevronRight size={16} aria-hidden="true" />
              <ChevronRight className="panel-double-chevron" size={16} aria-hidden="true" />
            </a>
          </div>
          <article className="home-school-card">
            <img
              className="home-school-photo"
              src={schoolPhoto}
              alt={`${selectedSchool.name} school building`}
            />
            <div className="home-school-details">
              <h3>{selectedSchool.name}</h3>
              <p>
                <MapPin size={16} aria-hidden="true" />
                {selectedSchool.location}, {selectedSchool.region}
              </p>
              <span className="home-school-pilot">
                <span aria-hidden="true">✓</span>
                Pilot School
              </span>
            </div>
            <Link className="home-school-link" to={`/schools/${selectedSchool.slug}`}>
              View Details
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </article>
        </section>

        <section className="quick-access-panel" aria-labelledby="quick-access-title">
          <div className="home-panel-heading">
            <h2 id="quick-access-title">
              <Zap size={25} aria-hidden="true" />
              Quick Access
            </h2>
          </div>
          <div className="quick-access-grid">
            {quickAccessCards.map(({ title, to, icon: Icon }) => (
              <Link className="quick-access-card" to={to} key={title}>
                <span className="quick-access-icon">
                  <Icon size={28} aria-hidden="true" />
                </span>
                <strong>{title}</strong>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="homepage-values" aria-label="SchoolPulse mission">
        <div className="home-values-grid">
          {schoolPulseValues.map(({ title, description, icon: Icon }) => (
            <article className="home-value-card" key={title}>
              <span className="home-value-icon">
                <Icon size={27} aria-hidden="true" />
              </span>
              <span className="home-value-copy">
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </article>
          ))}
          <article className="education-goals-card">
            <img src={educationGoalsCrest} alt="" aria-hidden="true" />
            <p>
              <strong>In Support of</strong>
              <span>Yobe State Education Development Goals</span>
            </p>
          </article>
        </div>
      </section>
    </div>
  )
}
