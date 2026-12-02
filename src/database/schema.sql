CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Saved',
    application_date TEXT,
    deadline TEXT,
    follow_up_date TEXT,
    job_url TEXT,
    notes TEXT,
    user_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT,
    university TEXT,
    degree TEXT,
    graduation_date TEXT,
    skills TEXT,
    interests TEXT,
    date_of_birth TEXT,
    user_id INTEGER NOT NULL UNIQUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    file_name TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_type TEXT,
    file_path TEXT NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
-- Endgame Sprint: database-backed directory of job-search resources.
-- These are resource websites, not claims about current job openings.
CREATE TABLE IF NOT EXISTS resource_catalog (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    summary TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL,
    employment_types TEXT NOT NULL,
    work_modes TEXT NOT NULL,
    website_url TEXT NOT NULL,
    search_url_template TEXT NOT NULL DEFAULT ''
);

-- Each logged-in student saves their own resources.
CREATE TABLE IF NOT EXISTS saved_resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    resource_id INTEGER NOT NULL,
    saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, resource_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (resource_id) REFERENCES resource_catalog(id) ON DELETE CASCADE
);

-- Starter data lives in SQLite and is queried by the backend; it is not
-- a hardcoded frontend result list. Resource filters query these rows.
INSERT OR IGNORE INTO resource_catalog
(id, name, summary, category, tags, employment_types, work_modes, website_url, search_url_template)
VALUES
(1, 'Handshake', 'Explore internships and early-career opportunities through a university-focused platform.', 'Campus recruiting', 'students campus internship employer recruiting', 'internship,entry-level', 'remote,hybrid,onsite', 'https://joinhandshake.com/', ''),
(2, 'LinkedIn Jobs', 'Search jobs by title and location, and research employers and connections.', 'Job board', 'networking internship entry level software business marketing analyst', 'internship,entry-level', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(3, 'Indeed', 'Search a broad range of internships and entry-level roles by keywords and location.', 'Job board', 'hiring jobs internships entry level engineering healthcare business', 'internship,entry-level', 'remote,hybrid,onsite', 'https://www.indeed.com/', 'https://www.indeed.com/jobs?q={role}&l={location}'),
(4, 'USAJOBS', 'Search federal government career opportunities; check each posting for eligibility.', 'Government careers', 'government federal public service pathways students internships', 'internship,entry-level', 'hybrid,onsite,remote', 'https://www.usajobs.gov/', ''),
(5, 'WayUp', 'Explore internships and early-career job opportunities.', 'Early-career jobs', 'students internship graduate career starting', 'internship,entry-level', 'hybrid,onsite,remote', 'https://www.wayup.com/', ''),
(6, 'Wellfound', 'Explore positions at startups and growing companies.', 'Startup jobs', 'startup engineering design product remote marketing', 'entry-level', 'remote,hybrid,onsite', 'https://wellfound.com/jobs', ''),
(7, 'Mason Career Services', 'Find George Mason University career advising and student career resources.', 'University resource', 'university student advising resume interview career fair gmu', 'internship,entry-level', 'onsite,hybrid', 'https://careers.gmu.edu/', ''),
(8, 'O*NET OnLine', 'Research occupations, common tasks, knowledge areas, and required skills.', 'Career research', 'career exploration skills occupations research', 'internship,entry-level', 'remote,hybrid,onsite', 'https://www.onetonline.org/', '');

-- StudentAtlas career-path suggestions. These are career categories and search
-- starting points, not actual job listings or AI-generated answers.
INSERT OR IGNORE INTO resource_catalog
(id, name, summary, category, tags, employment_types, work_modes, website_url, search_url_template)
VALUES
(9, 'Software Engineering Intern', 'Explore internships involving programming, debugging, software design, and web or application development.', 'Career path', 'computer science software engineering programming java python javascript developer coding', 'internship', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(10, 'Data Analyst Intern', 'Look for internships that use SQL, spreadsheets, Python, and data visualization to answer business questions.', 'Career path', 'data analyst analytics sql python excel statistics marketing business computer science', 'internship', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(11, 'Junior QA / Software Tester', 'Explore testing and software quality roles focused on finding bugs and improving application reliability.', 'Career path', 'software testing quality assurance QA debugging engineering test automation computer science', 'entry-level', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(12, 'Marketing Intern', 'Search for roles involving campaigns, social media, consumer research, and brand communication.', 'Career path', 'marketing branding consumer behavior advertising social media communications business', 'internship', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(13, 'Business Analyst Intern', 'Explore internships involving business processes, spreadsheets, presentations, and requirements analysis.', 'Career path', 'business analyst project management operations excel statistics analysis finance', 'internship', 'hybrid,onsite,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(14, 'UX Design Intern', 'Look for opportunities involving user interviews, wireframes, usability testing, and interface design.', 'Career path', 'ux user experience design ui figma usability research web product', 'internship', 'hybrid,onsite,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(15, 'Cybersecurity Intern', 'Explore internships in security monitoring, risk analysis, networks, and incident response.', 'Career path', 'cybersecurity information security network computer science IT risk analyst', 'internship', 'onsite,hybrid,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(16, 'Accounting Intern', 'Search for opportunities in accounting, financial reporting, audit support, and spreadsheets.', 'Career path', 'accounting finance audit bookkeeping excel business tax', 'internship', 'onsite,hybrid,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(17, 'Project Coordinator', 'Explore early-career roles coordinating schedules, tasks, meetings, and team updates.', 'Career path', 'business management project operations communication organization coordinator', 'entry-level', 'hybrid,onsite,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(18, 'Human Resources Intern', 'Find roles in recruiting, onboarding, employee relations, and people operations.', 'Career path', 'human resources hr business recruiting people operations psychology', 'internship', 'hybrid,onsite,remote', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(19, 'Research Assistant', 'Explore university and entry-level research roles involving literature review, data collection, and analysis.', 'Career path', 'research academic university biology social science data research assistant', 'entry-level', 'onsite,hybrid', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}'),
(20, 'Frontend Developer Intern', 'Search for internships building user interfaces with HTML, CSS, JavaScript, and React.', 'Career path', 'computer science web developer frontend react javascript html css interface', 'internship', 'remote,hybrid,onsite', 'https://www.linkedin.com/jobs/', 'https://www.linkedin.com/jobs/search/?keywords={role}&location={location}');


-- Only REAL AI career matches are saved here. Nothing is generated in advance.
CREATE TABLE IF NOT EXISTS ai_career_searches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  role_query TEXT NOT NULL,
  location_query TEXT NOT NULL DEFAULT '',
  employment_type TEXT NOT NULL DEFAULT 'all',
  work_mode TEXT NOT NULL DEFAULT 'all',
  recommendations_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_ai_career_search_user ON ai_career_searches(user_id, id);


-- Deliberate bookmarks: nothing is added here merely by generating AI suggestions.
CREATE TABLE IF NOT EXISTS saved_career_matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  reason TEXT NOT NULL,
  skill TEXT NOT NULL,
  role_query TEXT NOT NULL,
  location_query TEXT NOT NULL DEFAULT '',
  employment_type TEXT NOT NULL DEFAULT 'all',
  work_mode TEXT NOT NULL DEFAULT 'all',
  saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (user_id, title, role_query, location_query)
);
CREATE INDEX IF NOT EXISTS idx_saved_career_matches_user ON saved_career_matches(user_id, id);
