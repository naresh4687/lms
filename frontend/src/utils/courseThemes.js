/**
 * courseThemes.js
 * Returns a rich visual theme for any course based on its name / code.
 * Priority: keyword rules → deterministic hash fallback (so every course
 * looks different even when no keyword matches).
 */

/* ─── Ordered rule table ─────────────────────────────────────────────────── */
const RULES = [
  // ── AI / ML
  {
    test: /\b(ai|ml|machine.?learn|neural|deep.?learn|nlp|computer.?vision|intelligence|llm|generative)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
      accentColor: '#6366F1',
      badge: 'AI & ML',
      icon: 'ai',
    },
  },

  // ── Full Stack / Web Dev
  {
    test: /\b(full.?stack|web.?dev|frontend|back.?end|react|next\.?js|vue|angular|html|css|node|express|rest.?api|graphql)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
      accentColor: '#0EA5E9',
      badge: 'FULL STACK',
      icon: 'web',
    },
  },

  // ── Data Science / Analytics / Big Data
  {
    test: /\b(big.?data|data.?(sci|analyt|engineer|warehouse|lake|mine|viz)|analytic|tableau|power.?bi|spark|hadoop|etl)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #1E3A5F 0%, #1D4ED8 100%)',
      accentColor: '#2563EB',
      badge: 'DATA ANALYTICS',
      icon: 'data',
    },
  },

  // ── Databases
  {
    test: /\b(database|dbms|sql|nosql|mongo|postgres|mysql|oracle|redis|cassandra|rdbms)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)',
      accentColor: '#14B8A6',
      badge: 'DATABASE',
      icon: 'database',
    },
  },

  // ── Cloud / DevOps
  {
    test: /\b(cloud|aws|azure|gcp|devops|docker|kubernetes|terraform|ci.?cd|microservice|serverless)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #0369A1 0%, #38BDF8 100%)',
      accentColor: '#38BDF8',
      badge: 'CLOUD & DEVOPS',
      icon: 'cloud',
    },
  },

  // ── Cybersecurity / Networks
  {
    test: /\b(cyber|security|network|cryptograph|ethical.?hack|penetrat|firewall|forensic|malware|protocol)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #7F1D1D 0%, #EF4444 100%)',
      accentColor: '#EF4444',
      badge: 'SECURITY',
      icon: 'security',
    },
  },

  // ── Programming / DSA / Algorithms
  {
    test: /\b(algorithm|data.?struct|dsa|python|java\b|c\+\+|golang|rust|swift|kotlin|programm|coding|competitive)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #B45309 0%, #F59E0B 100%)',
      accentColor: '#F59E0B',
      badge: 'PROGRAMMING',
      icon: 'code',
    },
  },

  // ── Optimization / Operations Research
  {
    test: /\b(optim|operation.?research|linear.?prog|integer.?prog|heuristic|metaheuristic|genetic|simulated.?anneal)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #C2410C 0%, #FB923C 100%)',
      accentColor: '#FB923C',
      badge: 'OPTIMIZATION',
      icon: 'optimization',
    },
  },

  // ── Mathematics / Statistics
  {
    test: /\b(math|calculus|algebra|statistic|probability|discrete|number.?theory|topology|differential)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
      accentColor: '#A78BFA',
      badge: 'MATHEMATICS',
      icon: 'math',
    },
  },

  // ── Business / Management / Entrepreneurship
  {
    test: /\b(entrepreneur|business|management|startup|venture|finance|accounting|marketing|hrm|strategy|economics|commerce)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #92400E 0%, #F59E0B 100%)',
      accentColor: '#D97706',
      badge: 'ENTREPRENEURSHIP',
      icon: 'business',
    },
  },

  // ── IoT / Embedded / Hardware
  {
    test: /\b(iot|embedded|arduino|raspberry|microcontroller|fpga|verilog|hardware|vlsi|circuit|sensor)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #065F46 0%, #34D399 100%)',
      accentColor: '#34D399',
      badge: 'IoT & EMBEDDED',
      icon: 'iot',
    },
  },

  // ── Mobile Development
  {
    test: /\b(mobile|android|ios|flutter|react.?native|swift|kotlin|xamarin)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #1D4ED8 0%, #818CF8 100%)',
      accentColor: '#818CF8',
      badge: 'MOBILE DEV',
      icon: 'mobile',
    },
  },

  // ── Game Dev / Graphics
  {
    test: /\b(game|unity|unreal|opengl|computer.?graphic|3d|animation|rendering|shader)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #5B21B6 0%, #EC4899 100%)',
      accentColor: '#EC4899',
      badge: 'GAME & GRAPHICS',
      icon: 'game',
    },
  },

  // ── Robotics / Automation
  {
    test: /\b(robot|automat|control.?system|mechatron|plc|servo|actuator)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #0F172A 0%, #334155 100%)',
      accentColor: '#94A3B8',
      badge: 'ROBOTICS',
      icon: 'robot',
    },
  },

  // ── Soft Skills / Communication / HR
  {
    test: /\b(soft.?skill|commun|leadership|team|personality|interview|professional|presentation)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #BE185D 0%, #F472B6 100%)',
      accentColor: '#F472B6',
      badge: 'SOFT SKILLS',
      icon: 'people',
    },
  },

  // ── Research / Thesis
  {
    test: /\b(research|thesis|dissertation|seminar|survey|review|paper|publication)\b/i,
    theme: {
      gradient: 'linear-gradient(135deg, #1E3A5F 0%, #475569 100%)',
      accentColor: '#94A3B8',
      badge: 'RESEARCH',
      icon: 'research',
    },
  },
];

/* ─── Deterministic fallback palette ─────────────────────────────────────── */
// Any course that doesn't match a rule gets a unique colour from this pool
// based on a hash of the course name → always the same colour for the same name.
const FALLBACK_POOL = [
  { gradient: 'linear-gradient(135deg, #6366F1 0%, #818CF8 100%)', accentColor: '#6366F1', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #0EA5E9 0%, #38BDF8 100%)', accentColor: '#0EA5E9', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)', accentColor: '#10B981', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%)', accentColor: '#F59E0B', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)', accentColor: '#EF4444', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #8B5CF6 0%, #C4B5FD 100%)', accentColor: '#8B5CF6', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #EC4899 0%, #F9A8D4 100%)', accentColor: '#EC4899', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #14B8A6 0%, #5EEAD4 100%)', accentColor: '#14B8A6', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #F97316 0%, #FDBA74 100%)', accentColor: '#F97316', icon: 'book' },
  { gradient: 'linear-gradient(135deg, #0369A1 0%, #7DD3FC 100%)', accentColor: '#0369A1', icon: 'book' },
];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/* ─── Public API ──────────────────────────────────────────────────────────── */
/**
 * getCourseTheme(course)
 * @param {{ name?: string, code?: string }} course
 * @returns {{ gradient, accentColor, badge, icon }}
 */
export function getCourseTheme(course) {
  const text = `${course.name || ''} ${course.code || ''}`;

  for (const rule of RULES) {
    if (rule.test.test(text)) return rule.theme;
  }

  // Deterministic fallback: pick from pool based on course name hash
  const idx = hashString(text.toLowerCase()) % FALLBACK_POOL.length;
  const fb  = FALLBACK_POOL[idx];
  return {
    gradient:     fb.gradient,
    accentColor:  fb.accentColor,
    badge:        (course.code || 'COURSE').toUpperCase(),
    icon:         fb.icon,
  };
}
