/**
 * APURV GOEL - DEVELOPER PORTFOLIO JAVASCRIPT ENGINE
 * Features: 3D Particle Starfield Canvas, Custom Cursor, Typewriter, Modals, Filters
 */

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initBackgroundCanvas();
  initTypewriter();
  initNavbar();
  initProjectFilters();
  initProjectModals();
  initClipboardToast();
});

/* ===================================================
   1. CUSTOM CURSOR
   =================================================== */
function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function renderRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(renderRing);
  }
  renderRing();

  // Hover expansion on interactive elements
  const interactiveEls = document.querySelectorAll('a, button, .glass-card, .project-card, .skill-chip, .filter-btn');
  interactiveEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.width = '54px';
      ring.style.height = '54px';
      ring.style.borderColor = 'rgba(56, 189, 248, 0.9)';
      ring.style.background = 'rgba(56, 189, 248, 0.08)';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.width = '32px';
      ring.style.height = '32px';
      ring.style.borderColor = 'rgba(56, 189, 248, 0.5)';
      ring.style.background = 'transparent';
    });
  });
}

/* ===================================================
   2. 3D PARTICLE / CONSTELLATION CANVAS
   =================================================== */
function initBackgroundCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const count = Math.min(Math.floor((width * height) / 14000), 90);

  let mouse = { x: null, y: null, radius: 150 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 0.8;
      this.baseX = this.x;
      this.baseY = this.y;
      this.density = Math.random() * 20 + 5;
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.alpha = Math.random() * 0.6 + 0.2;
      this.color = Math.random() > 0.6 ? '#38bdf8' : (Math.random() > 0.5 ? '#818cf8' : '#c084fc');
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse repulsion/interaction
      if (mouse.x != null && mouse.y != null) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          let force = (mouse.radius - dist) / mouse.radius;
          let directionX = (dx / dist) * force * this.density;
          let directionY = (dy / dist) * force * this.density;
          this.x -= directionX;
          this.y -= directionY;
        }
      }
    }
  }

  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      // Connect nearby particles with glow lines
      for (let j = i + 1; j < particles.length; j++) {
        let dx = particles[i].x - particles[j].x;
        let dy = particles[i].y - particles[j].y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = '#38bdf8';
          ctx.globalAlpha = (1 - dist / 110) * 0.15;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ===================================================
   3. HERO TYPEWRITER
   =================================================== */
function initTypewriter() {
  const target = document.getElementById('typed-text');
  if (!target) return;

  const roles = [
    "Full-Stack Web Engineer",
    "React & Node.js Specialist",
    "AI & Deep Learning Developer",
    "SQL & Database Architect"
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let speed = 90;

  function type() {
    const current = roles[roleIdx];

    if (isDeleting) {
      target.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      speed = 45;
    } else {
      target.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      speed = 90;
    }

    if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      speed = 1800; // Pause at end of word
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      speed = 400; // Pause before typing next
    }

    setTimeout(type, speed);
  }

  type();
}

/* ===================================================
   4. NAVBAR SCROLL & ACTIVE LINK HIGHLIGHTER
   =================================================== */
function initNavbar() {
  const header = document.querySelector('.site-header');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const toggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active Section Link Tracker
    let scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });

  if (toggle && navMenu) {
    toggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
    navLinks.forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('open'));
    });
  }
}

/* ===================================================
   5. PROJECT CATEGORY FILTERS
   =================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card-wrapper');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category.includes(filter)) {
          card.style.display = 'block';
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.opacity = '1';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ===================================================
   6. PROJECT ARCHITECTURE / CASE STUDY MODALS
   =================================================== */
const projectData = {
  agribandhu: {
    tag: "AI & Full-Stack Portal",
    title: "Agribandhu – Crop Disease Analytics & AI Web Portal",
    repo: "https://github.com/apurv68",
    overview: "A comprehensive agricultural intelligence portal that leverages a deep learning Convolutional Neural Network (CNN) trained with TensorFlow to detect 38 distinct crop leaf diseases from image uploads and provide instant remediation guidance.",
    architecture: `• Frontend: Responsive React.js SPA with stateful component trees and instant prediction previews.
• Backend: Node.js & Express.js REST API layer handling multipart image parsing and inference dispatch.
• Database: Supabase (PostgreSQL) with automated SQL Triggers and Row-Level Security (RLS) policies.
• ML Pipeline: MobileNetV2 / ResNet CNN model deployed for sub-second classification latency.`,
    schemaSnippet: `-- Supabase Row Level Security (RLS) Policy Example
CREATE TABLE crop_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES auth.users(id),
  disease_name TEXT NOT NULL,
  confidence_score NUMERIC(5,2),
  remedy_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE crop_diagnoses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Farmers can only view their own diagnoses" 
ON crop_diagnoses FOR SELECT 
USING (auth.uid() = farmer_id);`
  },

  placement: {
    tag: "Full-Stack Web App",
    title: "Placement Drive Tracker & Recruitment Manager",
    repo: "https://github.com/apurv68",
    overview: "An enterprise college placement management application designed to organize company drives, track multi-round student candidate stages (Aptitude, Technical, HR), and sync with live cloud data sheets.",
    architecture: `• Frontend: High-performance Vanilla JavaScript (ES6+) with dynamic DOM filtering, live search indexing, and CSV export.
• Backend: Express.js REST API with CORS middleware, JSON schema validation, and defensive try-catch error routing.
• Integration: Two-way Google Apps Script API webhook synchronization for real-time spreadsheet records.`,
    schemaSnippet: `// Express REST API Endpoint Structure
app.get('/api/drives', async (req, res) => {
  try {
    const { status, role } = req.query;
    const drives = await db.query('SELECT * FROM placement_drives WHERE status = $1', [status]);
    res.json({ success: true, count: drives.length, data: drives });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Database query failed' });
  }
});`
  },

  bharatbills: {
    tag: "Enterprise System",
    title: "BharatBills Enterprise Billing & Accounting Engine",
    repo: "https://github.com/apurv68",
    overview: "Production billing and financial accounting platform developed during Software Engineer Internship at 30 Days Technologies (Bahadurgarh). Features multi-tenant receipts, inventory turnover analytics, and ledger reporting.",
    architecture: `• Core Engine: PHP & MySQL with sub-second optimized multi-table JOIN queries and transaction isolation.
• Analytics: Client-side interactive dashboards rendering financial profitability trends.
• Data Auditing: Exploratory Data Analysis (EDA) scripts written in Python (NumPy, Pandas) to identify ledger discrepancies.`,
    schemaSnippet: `-- MySQL Multi-Tenant Invoice & Transaction Schema
CREATE TABLE invoices (
  invoice_id INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id INT NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  tax_amount DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tenant_date (tenant_id, created_at)
) ENGINE=InnoDB;`
  },

  anpr: {
    tag: "Computer Vision & Systems",
    title: "Lane Violation Detection & Automatic Number Plate Recognition (ANPR)",
    repo: "https://github.com/apurv68",
    overview: "Real-time automated traffic surveillance software that identifies wrong-lane vehicle trajectories, performs automatic vehicle counting, and extracts alphanumeric license plate text.",
    architecture: `• Video Processing: OpenCV background subtraction, frame masking, and centroid trajectory tracking.
• OCR Engine: EasyOCR model pipeline for character bounding-box segmentation and optical character recognition.
• Web Interface: Flask dashboard streaming live video feed with timestamped violation capture logs.`,
    schemaSnippet: `# Python ANPR Optical Character Extraction Snippet
import cv2
import easyocr

reader = easyocr.Reader(['en'], gpu=False)

def extract_plate_text(cropped_plate_frame):
    gray = cv2.cvtColor(cropped_plate_frame, cv2.COLOR_BGR2GRAY)
    filtered = cv2.bilateralFilter(gray, 11, 17, 17)
    results = reader.readtext(filtered)
    return results[0][1] if results else "UNRECOGNIZED"`
  },

  heart: {
    tag: "Machine Learning",
    title: "Heart Disease Clinical Risk Prediction System",
    repo: "https://github.com/apurv68",
    overview: "Predictive diagnostic machine learning application trained on multi-attribute patient clinical data (cholesterol levels, resting blood pressure, max heart rate, chest pain type).",
    architecture: `• Model Comparison: Evaluated Random Forest Classifier, Support Vector Machines (SVM), and Logistic Regression.
• Data Pipeline: StandardScaler normalization, outlier removal, and correlation heatmap generation.
• Performance: Achieved high classification accuracy with cross-validated ROC-AUC scoring.`,
    schemaSnippet: `# Machine Learning Evaluation Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
clf = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
clf.fit(X_train, y_train)

print(classification_report(y_test, clf.predict(X_test)))`
  }
};

function initProjectModals() {
  const modalOverlay = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalOverview = document.getElementById('modal-overview');
  const modalArch = document.getElementById('modal-arch');
  const modalCode = document.getElementById('modal-code');
  const modalRepoBtn = document.getElementById('modal-repo-btn');

  if (!modalOverlay) return;

  document.querySelectorAll('.open-modal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const projKey = btn.getAttribute('data-project');
      const data = projectData[projKey];
      if (!data) return;

      modalTag.textContent = data.tag;
      modalTitle.textContent = data.title;
      modalOverview.textContent = data.overview;
      modalArch.innerHTML = data.architecture.replace(/\n/g, '<br>');
      modalCode.textContent = data.schemaSnippet;
      modalRepoBtn.setAttribute('href', data.repo);

      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = 'auto';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
  });
}

/* ===================================================
   7. COPY TO CLIPBOARD & TOAST NOTIFICATION
   =================================================== */
function initClipboardToast() {
  const toast = document.getElementById('toast-msg');

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  document.querySelectorAll('.copy-trigger').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = el.getAttribute('data-copy');
      if (!textToCopy) return;

      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast(`✓ Copied "${textToCopy}" to clipboard!`);
      }).catch(() => {
        showToast(`✓ Selected: ${textToCopy}`);
      });
    });
  });
}
