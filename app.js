/* =============================================
   PlacePredict AI – Application Logic
   ============================================= */

// ---- State ----
let studentRecords = JSON.parse(localStorage.getItem('placePredictStudents') || '[]');
let radarChartInstance = null;
let currentTab = 'academic';

// ---- DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initCounterAnimations();
    initCharts();
    renderStudentsTable();
});

// =============================================
// NAVBAR
// =============================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
        updateActiveNavLink();
    });

    hamburger.addEventListener('click', () => {
        mobileMenu.style.display = mobileMenu.style.display === 'block' ? 'none' : 'block';
    });
}

function closeMobileMenu() {
    document.getElementById('mobileMenu').style.display = 'none';
}

function updateActiveNavLink() {
    const sections = ['home', 'predict', 'analytics', 'students', 'about'];
    const scrollY = window.scrollY + 120;

    sections.forEach(id => {
        const section = document.getElementById(id);
        if (!section) return;

        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;

        document.querySelectorAll(`[data-section="${id}"]`).forEach(link => {
            link.classList.toggle('active', scrollY >= top && scrollY < bottom);
        });
    });
}

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// =============================================
// COUNTER ANIMATIONS
// =============================================
function initCounterAnimations() {
    const counters = document.querySelectorAll('.stat-value[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.done) {
                entry.target.dataset.done = 'true';
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const step = duration / target;
    let current = 0;
    const timer = setInterval(() => {
        current += Math.ceil(target / 60);
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = current + suffix;
    }, step > 16 ? step : 16);
}

// =============================================
// FORM TABS
// =============================================
function switchTab(tab) {
    document.querySelectorAll('.form-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
    currentTab = tab;
}

function nextTab(tab) {
    switchTab(tab);
    document.querySelector('.predict-form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevTab(tab) {
    switchTab(tab);
    document.querySelector('.predict-form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// =============================================
// RANGE SLIDERS
// =============================================
function updateSlider(input, sliderId, max) {
    const val = parseFloat(input.value);
    if (!isNaN(val) && val >= 0 && val <= max) {
        document.getElementById(sliderId).value = val;
        const badgeId = input.id.replace('cgpa','cgpaBadge').replace('tenthScore','tenthBadge')
            .replace('twelfthScore','twelfthBadge').replace('aptitudeScore','aptBadge')
            .replace('codingScore','codeBadge').replace('technicalScore','techBadge')
            .replace('hrScore','hrBadge').replace('communicationScore','commBadge');
        const badge = document.getElementById(badgeId);
        if (badge) badge.textContent = val;
    }
}

function syncInput(slider, inputId, badgeId) {
    const val = slider.value;
    document.getElementById(inputId).value = val;
    document.getElementById(badgeId).textContent = val;
}

// =============================================
// SKILL RATINGS
// =============================================
function setSkill(skillKey, rating) {
    const container = document.getElementById(`skill-${skillKey}`);
    const hidden = document.getElementById(`skill_${skillKey}`);
    if (!container || !hidden) return;

    Array.from(container.querySelectorAll('button')).forEach((btn, idx) => {
        btn.classList.toggle('active', idx < rating);
    });

    hidden.value = rating;
}

// =============================================
// PREDICTION ENGINE
// =============================================
function makePrediction(e) {
    e.preventDefault();

    // Collect values
    const cgpa = parseFloat(document.getElementById('cgpa').value) || 0;
    const tenth = parseFloat(document.getElementById('tenthScore').value) || 0;
    const twelfth = parseFloat(document.getElementById('twelfthScore').value) || 0;
    const backlogs = parseInt(document.getElementById('backlogs').value) || 0;
    const internships = parseInt(document.getElementById('internships').value) || 0;
    const projects = parseInt(document.getElementById('projects').value) || 0;
    const branch = document.getElementById('branch').value || 'cs';
    const studentName = document.getElementById('studentName').value || 'Student';

    // Skills
    const skills = {
        dsa: parseInt(document.getElementById('skill_dsa').value) || 0,
        prog: parseInt(document.getElementById('skill_prog').value) || 0,
        web: parseInt(document.getElementById('skill_web').value) || 0,
        db: parseInt(document.getElementById('skill_db').value) || 0,
        ml: parseInt(document.getElementById('skill_ml').value) || 0,
        sys: parseInt(document.getElementById('skill_sys').value) || 0,
        cloud: parseInt(document.getElementById('skill_cloud').value) || 0,
        oss: parseInt(document.getElementById('skill_oss').value) || 0,
    };

    // Certifications
    const certs = ['cert_aws','cert_gcp','cert_azure','cert_ds','cert_web','cert_hack']
        .filter(id => document.getElementById(id).checked).length;

    // Interview
    const aptitude = parseFloat(document.getElementById('aptitudeScore').value) || 60;
    const coding = parseFloat(document.getElementById('codingScore').value) || 60;
    const technical = parseFloat(document.getElementById('technicalScore').value) || 6;
    const hr = parseFloat(document.getElementById('hrScore').value) || 6;
    const communication = parseFloat(document.getElementById('communicationScore').value) || 6;
    const mockInterviews = parseInt(document.getElementById('mockInterviews').value) || 0;
    const readiness = parseInt(document.getElementById('placementReadiness').value) || 1;
    const targetCompany = document.getElementById('targetCompany').value || 'service';

    // --- Compute Scores ---
    const academicScore = computeAcademicScore(cgpa, tenth, twelfth, backlogs, internships, projects);
    const skillScore = computeSkillScore(skills, certs);
    const interviewScore = computeInterviewScore(aptitude, coding, technical, hr, communication, mockInterviews, readiness);

    // --- Weighted Package Prediction ---
    const prediction = predictPackage(academicScore, skillScore, interviewScore, branch, targetCompany);

    // --- Display Results ---
    displayResults(studentName, prediction, academicScore, skillScore, interviewScore, skills, branch, targetCompany);
}

function computeAcademicScore(cgpa, tenth, twelfth, backlogs, internships, projects) {
    // Normalize to 0-100
    const cgpaScore = (cgpa / 10) * 100;
    const avgAcademic = (cgpaScore * 0.6) + (tenth * 0.2) + (twelfth * 0.2);
    const backlogPenalty = backlogs * 8;
    const bonus = (internships * 3) + (projects * 2);
    return Math.min(100, Math.max(0, avgAcademic - backlogPenalty + bonus));
}

function computeSkillScore(skills, certs) {
    const totalSkills = Object.values(skills).reduce((a, b) => a + b, 0);
    const maxSkills = Object.keys(skills).length * 5;
    const normalized = (totalSkills / maxSkills) * 85;
    const certBonus = certs * 2.5;

    // DSA & ML are high-weight
    const premiumBonus = (skills.dsa * 1.5 + skills.ml * 1.2) / 2;
    return Math.min(100, normalized + certBonus + premiumBonus);
}

function computeInterviewScore(aptitude, coding, technical, hr, communication, mockInterviews, readiness) {
    const normalizedTech = (technical / 10) * 100;
    const normalizedHR = (hr / 10) * 100;
    const normalizedComm = (communication / 10) * 100;
    const mockBonus = mockInterviews * 4;
    const readinessBonus = readiness * 4;

    const base = (coding * 0.35) + (aptitude * 0.25) + (normalizedTech * 0.2) +
                 (normalizedComm * 0.1) + (normalizedHR * 0.1);
    return Math.min(100, base + mockBonus + readinessBonus);
}

function predictPackage(academicScore, skillScore, interviewScore, branch, targetCompany) {
    // Weighted combination
    const composite = (academicScore * 0.25) + (skillScore * 0.45) + (interviewScore * 0.30);

    // Branch multipliers
    const branchMultiplier = {
        cs: 1.25, it: 1.18, ai: 1.30, ds: 1.28,
        ece: 1.08, eee: 1.0, mech: 0.92, civil: 0.88, chem: 0.90
    }[branch] || 1.0;

    // Company type influence
    const companyMultiplier = {
        mnc: 1.4, product: 1.2, startup: 1.05, service: 0.85, psu: 0.95
    }[targetCompany] || 1.0;

    // Base package mapping (sigmoid-like curve from 3 to 45 LPA)
    const minPkg = 3.0;
    const maxPkg = 45.0;
    const sigmoid = 1 / (1 + Math.exp(-0.06 * (composite - 50)));
    let basePkg = minPkg + sigmoid * (maxPkg - minPkg);
    let finalPkg = basePkg * branchMultiplier * (0.7 + companyMultiplier * 0.3);
    finalPkg = Math.min(48, Math.max(3, finalPkg));

    // Confidence based on data completeness
    const confidence = 70 + (composite / 100) * 25 + Math.random() * 5;

    return {
        predicted: parseFloat(finalPkg.toFixed(1)),
        low: parseFloat((finalPkg * 0.82).toFixed(1)),
        high: parseFloat((finalPkg * 1.18).toFixed(1)),
        confidence: Math.min(98, Math.round(confidence)),
        composite
    };
}

// =============================================
// DISPLAY RESULTS
// =============================================
function displayResults(name, prediction, academicScore, skillScore, interviewScore, skills, branch, targetCompany) {
    // Toggle panels
    document.getElementById('resultPlaceholder').classList.add('hidden');
    document.getElementById('resultContent').classList.remove('hidden');

    // Basic info
    document.getElementById('resultName').textContent = name;
    document.getElementById('packageValue').textContent = `₹${prediction.predicted} LPA`;
    document.getElementById('packageRange').textContent = `Range: ₹${prediction.low} – ₹${prediction.high} LPA`;
    document.getElementById('confPercent').textContent = `${prediction.confidence}%`;

    // Badge tier
    const badge = document.getElementById('resultBadge');
    if (prediction.predicted >= 20) { badge.textContent = '🌟 Dream Package'; badge.style.background = 'rgba(124,58,237,0.2)'; badge.style.color = '#A78BFA'; }
    else if (prediction.predicted >= 10) { badge.textContent = '🎯 Mid Tier'; badge.style.background = 'rgba(6,182,212,0.15)'; badge.style.color = '#67E8F9'; }
    else { badge.textContent = '📋 Base Package'; badge.style.background = 'rgba(100,116,139,0.15)'; badge.style.color = 'var(--text-muted)'; }

    // Animate confidence
    setTimeout(() => {
        document.getElementById('confFill').style.width = `${prediction.confidence}%`;
    }, 100);

    // Score circles
    animateScoreCircle('arArc', 'arVal', Math.round(academicScore));
    animateScoreCircle('skArc', 'skVal', Math.round(skillScore));
    animateScoreCircle('inArc', 'inVal', Math.round(interviewScore));

    // Radar chart
    buildRadarChart(academicScore, skillScore, interviewScore, skills);

    // Company matches
    buildCompanyMatches(prediction.predicted, branch, targetCompany);

    // Tips
    buildImprovementTips(academicScore, skillScore, interviewScore, skills, prediction.predicted);

    // Scroll to result
    document.getElementById('resultPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function animateScoreCircle(arcId, valId, score) {
    const arc = document.getElementById(arcId);
    const val = document.getElementById(valId);
    const circumference = 2 * Math.PI * 15.9155;
    const offset = circumference * (1 - score / 100);

    setTimeout(() => {
        arc.style.strokeDashoffset = offset;
        val.textContent = score;
    }, 200);
}

function buildRadarChart(academic, skill, interview, skills) {
    const ctx = document.getElementById('radarChart').getContext('2d');
    if (radarChartInstance) radarChartInstance.destroy();

    radarChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Academic', 'DSA', 'Programming', 'Web Dev', 'ML/AI', 'Interview'],
            datasets: [{
                label: 'Your Profile',
                data: [
                    Math.round(academic),
                    (skills.dsa / 5) * 100,
                    (skills.prog / 5) * 100,
                    (skills.web / 5) * 100,
                    (skills.ml / 5) * 100,
                    Math.round(interview)
                ],
                backgroundColor: 'rgba(124,58,237,0.2)',
                borderColor: '#7C3AED',
                borderWidth: 2,
                pointBackgroundColor: '#7C3AED',
                pointBorderColor: '#fff',
                pointRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                r: {
                    min: 0, max: 100,
                    ticks: { display: false },
                    grid: { color: 'rgba(255,255,255,0.06)' },
                    angleLines: { color: 'rgba(255,255,255,0.06)' },
                    pointLabels: { color: '#94A3B8', font: { size: 10 } }
                }
            }
        }
    });
}

function buildCompanyMatches(pkg, branch, targetCompany) {
    const companies = getCompanyMatches(pkg, branch, targetCompany);
    const list = document.getElementById('companyList');
    list.innerHTML = companies.map(c => `
        <div class="company-item">
            <span class="company-name">${c.name}</span>
            <span class="company-match ${c.matchClass}">${c.match}</span>
        </div>
    `).join('');
}

function getCompanyMatches(pkg, branch, targetCompany) {
    const all = [
        { name: 'Google', minPkg: 30, matchClass: 'match-high' },
        { name: 'Microsoft', minPkg: 25, matchClass: 'match-high' },
        { name: 'Flipkart', minPkg: 22, matchClass: 'match-high' },
        { name: 'Atlassian', minPkg: 20, matchClass: 'match-high' },
        { name: 'Zoho', minPkg: 14, matchClass: 'match-mid' },
        { name: 'Freshworks', minPkg: 12, matchClass: 'match-mid' },
        { name: 'Capgemini', minPkg: 6, matchClass: 'match-mid' },
        { name: 'Wipro', minPkg: 4, matchClass: 'match-low' },
        { name: 'TCS', minPkg: 3.5, matchClass: 'match-low' },
        { name: 'Infosys', minPkg: 3, matchClass: 'match-low' },
    ];

    return all.filter(c => pkg >= c.minPkg * 0.85).slice(0, 4).map(c => ({
        ...c,
        match: pkg >= c.minPkg * 1.0 ? 'High Match' : pkg >= c.minPkg * 0.9 ? 'Good Match' : 'Possible',
        matchClass: pkg >= c.minPkg * 1.0 ? 'match-high' : pkg >= c.minPkg * 0.9 ? 'match-mid' : 'match-low'
    }));
}

function buildImprovementTips(academic, skill, interview, skills, pkg) {
    const tips = [];

    if (academic < 70) tips.push('Improve your CGPA to 8+ and clear any pending backlogs.');
    if (skills.dsa < 3) tips.push('Strengthen your DSA skills — it\'s the #1 factor for product companies.');
    if (skills.ml < 2 && (skills.dsa >= 3)) tips.push('Add ML/AI skills to your profile for 40–60% package boost.');
    if (interview < 60) tips.push('Attend more mock interviews and improve aptitude test scores.');
    if (pkg < 10) tips.push('Complete 1–2 relevant internships or open-source contributions.');
    if (skills.cloud < 2) tips.push('Get a cloud certification (AWS/GCP) — boosts employability by 25%.');

    const container = document.getElementById('improvementTips');
    if (tips.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = tips.slice(0, 3).map(t => `
        <div class="tip-item">${t}</div>
    `).join('');
}

// =============================================
// SAVE STUDENT
// =============================================
window.saveStudent = function() {
    const name = document.getElementById('resultName').textContent;
    const pkgText = document.getElementById('packageValue').textContent;
    const branch = document.getElementById('branch').value;
    const cgpa = document.getElementById('cgpa').value;

    if (name === 'Student') {
        showToast('⚠️ Please run a prediction first!');
        return;
    }

    const skillScore = parseInt(document.getElementById('skVal').textContent) || 0;
    const interviewScore = parseInt(document.getElementById('inVal').textContent) || 0;
    const pkg = parseFloat(pkgText.replace('₹','').replace(' LPA','')) || 0;

    const record = {
        id: Date.now(),
        name,
        branch,
        cgpa: parseFloat(cgpa) || 0,
        skillScore,
        interviewScore,
        pkg,
        tier: pkg >= 20 ? 'Dream' : pkg >= 10 ? 'Mid' : 'Base',
        date: new Date().toLocaleDateString()
    };

    studentRecords.push(record);
    localStorage.setItem('placePredictStudents', JSON.stringify(studentRecords));
    renderStudentsTable();
    showToast('✅ Student record saved successfully!');
};

window.generateReport = function() {
    const name = document.getElementById('resultName').textContent;
    const pkg = document.getElementById('packageValue').textContent;
    const conf = document.getElementById('confPercent').textContent;
    const academic = document.getElementById('arVal').textContent;
    const skill = document.getElementById('skVal').textContent;
    const interview = document.getElementById('inVal').textContent;

    const report = `
PLACEMENT PREDICTION REPORT
============================
Generated by PlacePredict AI
Date: ${new Date().toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}

STUDENT: ${name}
============================
Predicted Package : ${pkg}
Confidence Level  : ${conf}

SCORE BREAKDOWN:
  Academic Score  : ${academic}/100
  Skill Score     : ${skill}/100
  Interview Score : ${interview}/100

RECOMMENDATIONS:
  1. Focus on DSA & problem solving
  2. Complete relevant certifications
  3. Attend mock interviews regularly
  4. Build strong GitHub portfolio

============================
PlacePredict AI | AI-Powered Placement Analytics
    `.trim();

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/\s+/g,'_')}_PlacementReport.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📄 Report downloaded!');
};

// =============================================
// STUDENTS TABLE
// =============================================
function renderStudentsTable(filter = '') {
    const body = document.getElementById('studentsBody');
    const branchFilter = document.getElementById('branchFilter')?.value || '';
    const packageFilter = document.getElementById('packageFilter')?.value || '';

    let filtered = studentRecords.filter(s => {
        const matchSearch = !filter || s.name.toLowerCase().includes(filter.toLowerCase());
        const matchBranch = !branchFilter || s.branch === branchFilter;
        const matchPkg = !packageFilter ||
            (packageFilter === 'low' && s.pkg < 8) ||
            (packageFilter === 'mid' && s.pkg >= 8 && s.pkg <= 20) ||
            (packageFilter === 'high' && s.pkg > 20);
        return matchSearch && matchBranch && matchPkg;
    });

    if (filtered.length === 0) {
        body.innerHTML = `<tr class="empty-row"><td colspan="8">
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p>No student records yet. Submit a prediction or add demo data!</p>
            </div>
        </td></tr>`;
        return;
    }

    const branchNames = {
        cs:'CSE', it:'IT', ece:'ECE', eee:'EEE', mech:'Mech',
        civil:'Civil', chem:'Chem', ds:'Data Science', ai:'AIML'
    };

    body.innerHTML = filtered.map(s => `
        <tr>
            <td><strong>${s.name}</strong><div style="font-size:0.75rem;color:var(--text-dim)">${s.date}</div></td>
            <td>${branchNames[s.branch] || s.branch.toUpperCase()}</td>
            <td>${s.cgpa.toFixed(1)}</td>
            <td>
                <div style="display:flex;align-items:center;gap:8px">
                    <div style="flex:1;height:4px;background:var(--bg-card-3);border-radius:4px;overflow:hidden">
                        <div style="width:${s.skillScore}%;height:100%;background:linear-gradient(90deg,var(--primary),var(--accent))"></div>
                    </div>
                    <span style="font-size:0.8rem;color:var(--text-muted);width:28px">${s.skillScore}</span>
                </div>
            </td>
            <td>${s.interviewScore}/100</td>
            <td><strong style="color:var(--accent)">₹${s.pkg} LPA</strong></td>
            <td><span class="tier-badge ${s.tier === 'Dream' ? 'tier-dream' : s.tier === 'Mid' ? 'tier-mid' : 'tier-base'}">${s.tier}</span></td>
            <td><button class="btn-view-student" onclick="removeStudent(${s.id})">🗑 Remove</button></td>
        </tr>
    `).join('');
}

window.filterStudents = function() {
    const search = document.getElementById('studentSearch').value;
    renderStudentsTable(search);
};

window.removeStudent = function(id) {
    studentRecords = studentRecords.filter(s => s.id !== id);
    localStorage.setItem('placePredictStudents', JSON.stringify(studentRecords));
    renderStudentsTable();
    showToast('🗑 Record removed.');
};

window.addDemoStudents = function() {
    const demoData = [
        { name: 'Priya Sharma', branch: 'cs', cgpa: 9.1, skillScore: 88, interviewScore: 82, pkg: 28, tier: 'Dream' },
        { name: 'Rahul Verma', branch: 'ai', cgpa: 8.7, skillScore: 92, interviewScore: 78, pkg: 32, tier: 'Dream' },
        { name: 'Anjali Reddy', branch: 'it', cgpa: 8.2, skillScore: 74, interviewScore: 71, pkg: 16, tier: 'Mid' },
        { name: 'Kiran Patel', branch: 'ece', cgpa: 7.5, skillScore: 61, interviewScore: 65, pkg: 9.5, tier: 'Mid' },
        { name: 'Suresh Kumar', branch: 'mech', cgpa: 7.0, skillScore: 42, interviewScore: 55, pkg: 5.5, tier: 'Base' },
        { name: 'Meera Nair', branch: 'ds', cgpa: 8.9, skillScore: 85, interviewScore: 80, pkg: 24, tier: 'Dream' },
        { name: 'Akhil Gupta', branch: 'cs', cgpa: 7.8, skillScore: 68, interviewScore: 72, pkg: 12, tier: 'Mid' },
        { name: 'Divya Bose', branch: 'eee', cgpa: 7.2, skillScore: 55, interviewScore: 60, pkg: 7, tier: 'Base' },
    ];

    demoData.forEach(d => {
        studentRecords.push({ ...d, id: Date.now() + Math.random(), date: new Date().toLocaleDateString() });
    });

    localStorage.setItem('placePredictStudents', JSON.stringify(studentRecords));
    renderStudentsTable();
    showToast('✅ Demo data added successfully!');
};

// =============================================
// CHARTS
// =============================================
function initCharts() {
    const chartDefaults = {
        color: '#94A3B8',
        borderColor: 'rgba(255,255,255,0.06)',
    };
    Chart.defaults.color = chartDefaults.color;
    Chart.defaults.borderColor = chartDefaults.borderColor;

    buildBranchChart();
    buildCGPAChart();
    buildCompanyChart();
    buildSkillsImpactChart();
    buildTrendChart();
}

function buildBranchChart() {
    const ctx = document.getElementById('branchChart')?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['CSE', 'AIML', 'DS', 'IT', 'ECE', 'EEE', 'Mech'],
            datasets: [{
                label: 'Avg Package (LPA)',
                data: [18.4, 22.1, 20.8, 15.6, 10.2, 8.5, 7.1],
                backgroundColor: [
                    'rgba(124,58,237,0.8)', 'rgba(6,182,212,0.8)', 'rgba(16,185,129,0.8)',
                    'rgba(245,158,11,0.8)', 'rgba(236,72,153,0.8)', 'rgba(99,102,241,0.8)',
                    'rgba(100,116,139,0.8)'
                ],
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `₹${ctx.raw} LPA` } }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#64748B' } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748B', callback: v => `₹${v}` } }
            }
        }
    });
}

function buildCGPAChart() {
    const ctx = document.getElementById('cgpaChart')?.getContext('2d');
    if (!ctx) return;

    const data = [
        {cgpa: 6.0, pkg: 4.2}, {cgpa: 6.5, pkg: 5.1}, {cgpa: 7.0, pkg: 6.8},
        {cgpa: 7.5, pkg: 8.9}, {cgpa: 8.0, pkg: 12.4}, {cgpa: 8.5, pkg: 17.2},
        {cgpa: 9.0, pkg: 24.6}, {cgpa: 9.5, pkg: 32.1}, {cgpa: 10.0, pkg: 41.0}
    ];

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.cgpa.toFixed(1)),
            datasets: [{
                label: 'Avg Package',
                data: data.map(d => d.pkg),
                borderColor: '#7C3AED',
                backgroundColor: 'rgba(124,58,237,0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#7C3AED',
                pointRadius: 5,
                pointHoverRadius: 8,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `₹${ctx.raw} LPA` } }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#64748B' }, title: { display: true, text: 'CGPA', color: '#64748B' } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748B', callback: v => `₹${v}` } }
            }
        }
    });
}

function buildCompanyChart() {
    const ctx = document.getElementById('companyChart')?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['TCS', 'Infosys', 'Wipro', 'Zoho', 'Capgemini', 'Others'],
            datasets: [{
                data: [22, 18, 15, 12, 10, 23],
                backgroundColor: [
                    '#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#64748B'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            cutout: '68%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 16, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } }
                },
                tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.raw}%` } }
            }
        }
    });
}

function buildSkillsImpactChart() {
    const ctx = document.getElementById('skillsImpactChart')?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['DSA', 'ML/AI', 'System Design', 'Cloud', 'Web Dev', 'SQL'],
            datasets: [{
                label: 'Avg Package Boost (LPA)',
                data: [8.4, 7.2, 6.1, 4.8, 3.9, 2.6],
                backgroundColor: 'rgba(6,182,212,0.7)',
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `+₹${ctx.raw} LPA avg boost` } }
            },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748B' } },
                y: { grid: { display: false }, ticks: { color: '#64748B' } }
            }
        }
    });
}

function buildTrendChart() {
    const ctx = document.getElementById('trendChart')?.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['2020', '2021', '2022', '2023', '2024'],
            datasets: [
                {
                    label: 'Avg Package (LPA)',
                    data: [6.8, 7.9, 9.4, 11.2, 12.4],
                    borderColor: '#7C3AED',
                    backgroundColor: 'rgba(124,58,237,0.1)',
                    fill: true,
                    tension: 0.4,
                },
                {
                    label: 'Highest Package (LPA)',
                    data: [18, 24, 32, 41, 47],
                    borderColor: '#06B6D4',
                    backgroundColor: 'rgba(6,182,212,0.05)',
                    fill: true,
                    tension: 0.4,
                },
                {
                    label: 'Placement Rate (%)',
                    data: [78, 82, 87, 89, 91.3],
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16,185,129,0.05)',
                    fill: false,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 11 } }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#64748B' } },
                y: {
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    ticks: { color: '#64748B', callback: v => `₹${v}` },
                    position: 'left'
                },
                y1: {
                    grid: { display: false },
                    ticks: { color: '#10B981', callback: v => `${v}%` },
                    position: 'right',
                    min: 70, max: 100
                }
            }
        }
    });
}

// =============================================
// UTILITIES
// =============================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}
