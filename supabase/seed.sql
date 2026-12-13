-- =============================================================================
-- Sanjana Chinta Portfolio — Initial Verified Portfolio Seed Data
-- Run this AFTER running schema.sql in Supabase SQL Editor.
--
-- IMPORTANT: After creating your first administrator account in
-- Supabase Dashboard -> Authentication -> Users -> Add user, run:
--   INSERT INTO public.admin_users (user_id, email)
--   VALUES ('YOUR-AUTH-USER-UUID', 'sanjanachinta127@gmail.com');
-- =============================================================================

INSERT INTO public.site_profile (
  id, name, headline, tagline, intro, about_summary, email, github_url, linkedin_url,
  phone, show_phone, location, languages
)
VALUES (
  1,
  'Sanjana Chinta',
  'Building Ideas Into Intelligent Digital Experiences.',
  'Computer Engineering Student | Aspiring Software Engineer | AI & ML Enthusiast',
  'I enjoy transforming ideas into practical digital solutions through programming, modern web technologies, and intelligent systems.',
  'I am a Computer Engineering student (B.Tech expected 2029 at A.G. Patil Institute of Technology, Solapur; Diploma in Computer Engineering completed in 2026 at Government Polytechnic, Solapur with 90.18%) passionate about building reliable software, database-backed web systems, and thoughtful digital experiences. With hands-on internship experience in collaborative frontend web development at Zilla Parishad, Solapur and academic projects spanning Python, Flask, MySQL, IoT, and Machine Learning fundamentals, I focus on creating practical, well-structured solutions to real-world problems.',
  'sanjanachinta127@gmail.com',
  'https://github.com/sanj31ch',
  'https://linkedin.com/in/sanjana-chinta-b27b7b384',
  '+91 9422530206',
  FALSE,
  'Solapur, Maharashtra, India',
  ARRAY['Marathi', 'English', 'Hindi', 'Telugu']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.education (degree, institution, completion_year, score_or_status, display_order) VALUES
('B.Tech — Computer Engineering', 'A.G. Patil Institute of Technology (AGPIT), Solapur', 'Expected 2029', 'Currently Pursuing', 1),
('Diploma — Computer Engineering', 'Government Polytechnic, Solapur', '2026', '90.18%', 2);

INSERT INTO public.experiences (organization, role, duration, location, description, highlights, is_internship, is_published, display_order) VALUES
(
  'Zilla Parishad, Solapur',
  'Website Development Intern',
  '3 Months',
  'Solapur, Maharashtra',
  'Participated in a collaborative group website-development internship creating responsive websites for administrative departments.',
  ARRAY[
    'Built responsive departmental pages using HTML, CSS, and JavaScript',
    'Implemented frontend UI features and resolved layout issues across devices',
    'Assisted with code validation, testing, and deployment support',
    'Collaborated closely with team members on shared departmental deliverables'
  ],
  TRUE,
  TRUE,
  1
);

INSERT INTO public.projects (title, slug, category, short_description, full_description, features, working_explanation, tech_stack, is_internship_work, is_published, display_order) VALUES
(
  'AI-Powered Smart Home Automation',
  'ai-powered-smart-home-automation',
  'AI & IoT',
  'Voice-controlled smart-home system managing lighting, ventilation, and security-lock controls with a mobile interface and database backend.',
  'A voice-controlled smart-home automation project focused on lighting, ventilation, and security-lock control.',
  ARRAY[
    'Voice command processing for lighting, ventilation, and security-lock control',
    'Mobile-app interface for triggering and checking connected home controls',
    'Python Flask backend handling command routing and device states',
    'MySQL database logging device states and automation entries'
  ],
  'Spoken instructions captured on the mobile interface are sent to a Python Flask API, which updates device state records in MySQL and relays switching signals through Arduino IDE-programmed IoT hardware.',
  ARRAY['Python', 'Flask', 'MySQL', 'Arduino IDE', 'IoT'],
  FALSE,
  TRUE,
  1
),
(
  'Library Management System',
  'library-management-system',
  'Software & Database',
  'Database-backed library management application streamlining book inventory, catalog records, and member operations.',
  'A structured library management application built with Python, Flask, and MySQL.',
  ARRAY[
    'Structured catalog management for adding, updating, and searching books',
    'Database-backed CRUD operations for member and lending records',
    'Clean administrative views for tracking book availability'
  ],
  'The Flask backend serves structured forms and processes SQL queries against a relational MySQL database so librarians can search titles and update lending records accurately.',
  ARRAY['Python', 'Flask', 'MySQL'],
  FALSE,
  TRUE,
  2
),
(
  'Scheme Tracking System',
  'scheme-tracking-system',
  'Web & MIS',
  'Structured information system for organizing and tracking public and student welfare scheme details.',
  'A tracking application built to organize public and student scheme information and eligibility records.',
  ARRAY[
    'Centralized listing of public and student scheme records',
    'Structured tracking of scheme categories and status updates',
    'Organized data layout built for fast administrative lookup'
  ],
  'Organizes scheme records into normalized categories and searchable tables, reducing manual spreadsheet lookups when checking scheme details.',
  ARRAY['Database Management', 'Data Organization'],
  FALSE,
  TRUE,
  3
),
(
  'MIS Report System',
  'mis-report-system',
  'Data & MIS',
  'Management information system focused on preparing, organizing, and maintaining structured operational reports.',
  'A dedicated MIS Report System built to streamline data organization and management reporting.',
  ARRAY[
    'Structured organization of operational records for periodic reporting',
    'Consistent formatting and data cleaning workflow',
    'Clear summary outputs ready for administrative review'
  ],
  'Consolidates raw operational entries into clean, validated tabular structures so managers can review consistent MIS summaries without manual re-formatting.',
  ARRAY['MIS Reports', 'Data Organization', 'Excel'],
  FALSE,
  TRUE,
  4
),
(
  'Attendance Management System',
  'attendance-management-system',
  'Web & MIS',
  'Multi-level login platform for student tracking, daily attendance recording, and structured MIS reporting.',
  'A comprehensive attendance tracking and MIS system featuring multi-level authentication and MySQL storage.',
  ARRAY[
    'Multi-level login access separating administrative and student views',
    'Student profile tracking and daily attendance recording',
    'Automated MIS attendance summaries backed by MySQL'
  ],
  'Authenticated users record daily attendance through HTML/CSS web interfaces connected to Python server logic, storing entries in MySQL to generate attendance summaries.',
  ARRAY['Python', 'HTML', 'CSS', 'MySQL'],
  FALSE,
  TRUE,
  5
),
(
  'Hostel Management System',
  'hostel-management-system',
  'Software & Database',
  'Student-housing management application for organizing resident records, room allocations, and administrative entries.',
  'A student-housing management application designed to organize resident profiles and room assignments.',
  ARRAY[
    'Structured resident profile and room allocation records',
    'Database-organized administrative entries for student housing',
    'Clean lookup workflow for occupancy and resident details'
  ],
  'Maintains relational records linking students to rooms and administrative statuses so hostel coordinators can track housing assignments accurately.',
  ARRAY['Database Management', 'SQL'],
  FALSE,
  TRUE,
  6
),
(
  'Departmental Websites — Zilla Parishad Internship',
  'zilla-parishad-departmental-websites',
  'Web Development',
  'Collaborative internship work developing responsive administrative department websites with HTML, CSS, and JavaScript.',
  'Completed as part of a 3-month group internship at Zilla Parishad, Solapur.',
  ARRAY[
    'Responsive departmental layouts built with HTML, CSS, and JavaScript',
    'Frontend UI enhancements and cross-device layout fixes',
    'Code validation and collaborative deployment support'
  ],
  'Collaborated within an internship team to structure public-facing administrative pages using semantic HTML, responsive CSS rules, and interactive JavaScript.',
  ARRAY['HTML', 'CSS', 'JavaScript'],
  TRUE,
  TRUE,
  7
);

INSERT INTO public.skills (category, group_type, name, display_order) VALUES
('Programming', 'technical', 'C', 1),
('Programming', 'technical', 'C++', 2),
('Programming', 'technical', 'Java', 3),
('Programming', 'technical', 'Python', 4),
('Programming', 'technical', 'Data Structures & Algorithms', 5),
('Web Development', 'technical', 'HTML', 6),
('Web Development', 'technical', 'CSS', 7),
('Web Development', 'technical', 'JavaScript', 8),
('Web Development', 'technical', 'Responsive Web Design', 9),
('Database', 'technical', 'MySQL', 10),
('Database', 'technical', 'SQL', 11),
('Database', 'technical', 'CRUD & Relational DBs', 12),
('Technologies', 'technical', 'Flask', 13),
('Technologies', 'technical', 'Kivy', 14),
('Technologies', 'technical', 'Machine Learning', 15),
('Technologies', 'technical', 'IoT & Arduino IDE', 16),
('Tools', 'technical', 'Git', 17),
('Tools', 'technical', 'GitHub', 18),
('Tools', 'technical', 'Excel', 19),
('Tools', 'technical', 'VS Code', 20),
('Tools', 'technical', 'MIS Reports & Office', 21),
('Creative Skills', 'creative', 'Canva Design', 22),
('Creative Skills', 'creative', 'Graphic Design', 23),
('Creative Skills', 'creative', 'Photo Editing', 24),
('Creative Skills', 'creative', 'Video Editing', 25),
('Creative Skills', 'creative', 'Social Media Content', 26),
('Creative Skills', 'creative', 'Presentation Design', 27);

INSERT INTO public.services (title, category, description, level_note, is_published, display_order) VALUES
('Website Development', 'technical', 'Clean, responsive informational websites built with HTML, CSS, and JavaScript tailored for individuals, students, and small organizations.', 'Entry-level / Practical', TRUE, 1),
('Basic Web Application Development', 'technical', 'Structured web applications with multi-page navigation, forms, and clear layouts.', 'Entry-level / Practical', TRUE, 2),
('Python & Flask Projects', 'technical', 'Custom Python scripts, Flask web backends, and utility software projects.', 'Practical Project Experience', TRUE, 3),
('Database Management', 'technical', 'MySQL schema setup, SQL query writing, CRUD operations, and structured data record organization.', 'Practical Project Experience', TRUE, 4),
('Excel & Data Entry', 'technical', 'Accurate spreadsheet formatting, data entry, cleaning fundamentals, and structured workbook organization.', 'Reliable & Detail-Oriented', TRUE, 5),
('Data Organization & MIS Reports', 'technical', 'Organizing raw records into clear Management Information System (MIS) reports and analytical summaries.', 'Practical Experience', TRUE, 6),
('Canva Graphic Design', 'creative', 'Posters, flyers, event banners, and clean digital layouts designed with Canva.', 'Creative Services', TRUE, 7),
('Photo Editing', 'creative', 'Color correction, background cleanup, retouching, and visual image enhancement.', 'Creative Services', TRUE, 8),
('Video Editing', 'creative', 'Clean cuts, transitions, pacing, captions, and polished short-form or presentation video edits.', 'Creative Services', TRUE, 9),
('Social Media Creative Design', 'creative', 'Consistent visual posts, carousels, and engaging social media content assets.', 'Creative Services', TRUE, 10),
('Presentation Design', 'creative', 'Clear, well-structured PowerPoint and Canva pitch decks for academic, business, or project showcases.', 'Creative Services', TRUE, 11);

INSERT INTO public.certifications (title, issuer, details, date_label, is_published, display_order) VALUES
('Java, C++ & Data Structures Courses', 'Microsoft', 'Completed foundational coursework and certificates covering Java, C++, and Data Structures.', 'Verified Coursework', TRUE, 1),
('3-Month Website Development Internship Certificate', 'Zilla Parishad, Solapur', 'Awarded for participating in responsive departmental website development using HTML, CSS, and JavaScript.', '3-Month Internship', TRUE, 2),
('Springboard Learning Certification', 'Infosys Springboard', 'Completed structured learning modules and certification assessments.', 'Learning Certificate', TRUE, 3),
('Technical Quiz Participation (Passed 2 Rounds at AGPIT)', 'Soni Dhobi College & AGPIT', 'Participated in inter-collegiate technical quizzes; successfully cleared two competitive rounds at A.G. Patil Institute of Technology.', 'Achievement', TRUE, 4);
