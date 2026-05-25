// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  initCustomCursor();
  initMobileNav();
  initNeuralCanvas();
  initTerminal();
  initQuizWidget();
  initStudyDashboard();
  initScrollReveal();
});

/* ==========================================
   CUSTOM CURSOR LOGIC
   ========================================== */
function initCustomCursor() {
  const cursor = document.querySelector('.custom-cursor');
  const dot = document.querySelector('.custom-cursor-dot');
  
  if (!cursor || !dot) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let dotX = 0, dotY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth lerp animation for the outer cursor circle
  function animateCursor() {
    // Outer circle delay lerp
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    
    // Dot follows immediately
    dotX += (mouseX - dotX) * 0.4;
    dotY += (mouseY - dotY) * 0.4;

    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
    
    dot.style.left = `${dotX}px`;
    dot.style.top = `${dotY}px`;

    requestAnimationFrame(animateCursor);
  }
  
  animateCursor();

  // Scale cursor on hoverable elements
  const hoverables = document.querySelectorAll('a, button, input, textarea, .project-card, .terminal-card, .badge, .task-checkbox-btn, .btn-dashboard-action, .quiz-option-btn');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
    });
  });
}

/* ==========================================
   MOBILE NAV TOGGLE
   ========================================== */
function initMobileNav() {
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  
  if (!menuToggle || !mobileNav) return;

  menuToggle.addEventListener('click', () => {
    mobileNav.classList.toggle('active');
    
    // Toggle between menu and close icon
    const icon = menuToggle.querySelector('i');
    if (mobileNav.classList.contains('active')) {
      icon.setAttribute('data-lucide', 'x');
    } else {
      icon.setAttribute('data-lucide', 'menu');
    }
    lucide.createIcons();
  });

  // Close when clicking nav link
  const mobileLinks = document.querySelectorAll('.mobile-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('active');
      const icon = menuToggle.querySelector('i');
      icon.setAttribute('data-lucide', 'menu');
      lucide.createIcons();
    });
  });
}

/* ==========================================
   NEURAL NETWORK CANVAS PARTICLES
   ========================================== */
function initNeuralCanvas() {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null, radius: 150 };

  // Adjust canvas size
  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    initParticles();
  }

  // Particle Blueprint
  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.baseX = x;
      this.baseY = y;
      this.size = Math.random() * 3.5 + 1.5;
      // Soft velocities
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.density = (Math.random() * 30) + 10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.75)'; // Clean sky-blue nodes
      ctx.fill();
    }

    update() {
      // Return to base or bounce off boundaries
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

      // Interaction with cursor (repulsion/attraction)
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < mouse.radius) {
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        let force = (mouse.radius - distance) / mouse.radius;
        let directionX = forceDirectionX * force * this.density * 0.5;
        let directionY = forceDirectionY * force * this.density * 0.5;
        
        this.x -= directionX;
        this.y -= directionY;
      }
    }
  }

  function initParticles() {
    particles = [];
    // Number of nodes depends on screen size
    const particleCount = Math.floor((canvas.width * canvas.height) / 11000);
    const count = Math.min(Math.max(particleCount, 25), 90);
    
    for (let i = 0; i < count; i++) {
      let x = Math.random() * canvas.width;
      let y = Math.random() * canvas.height;
      particles.push(new Particle(x, y));
    }
  }

  function connectParticles() {
    let maxDistance = 145;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        let dx = particles[i].x - particles[j].x;
        let dy = particles[i].y - particles[j].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          // Transparency depends on distance
          let opacity = 1 - (distance / maxDistance);
          ctx.strokeStyle = `rgba(14, 165, 233, ${opacity * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particles.length; i++) {
      particles[i].draw();
      particles[i].update();
    }
    
    connectParticles();
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resizeCanvas);
  
  // Track cursor position inside hero boundaries
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  resizeCanvas();
  animate();
}

/* ==========================================
   INTERACTIVE CLI TERMINAL SIMULATOR
   ========================================== */
function initTerminal() {
  const terminalBody = document.getElementById('terminalBody');
  const hiddenInput = document.getElementById('terminalHiddenInput');
  
  if (!terminalBody || !hiddenInput) return;

  const terminalCard = document.querySelector('.terminal-card');
  const inputDisplay = terminalBody.querySelector('.terminal-input-display');

  // Simulator State: "standard" or "sms" (for Student Management System)
  let terminalState = "standard";
  
  // Mock Data for CLI-based Student Management System simulator
  let studentsDatabase = [
    { id: "101", name: "Ananya Rao", branch: "AIML", cgpa: "9.5" },
    { id: "102", name: "Rahul Kumar", branch: "CSE", cgpa: "8.9" },
    { id: "103", name: "Chittara D", branch: "AIML", cgpa: "9.35" }
  ];
  let smsSubState = "main_menu"; // main_menu, add_name, add_branch, add_cgpa, search_id
  let newStudentTemp = {};

  // Standard Terminal Commands
  const commands = {
    help: () => {
      printLines([
        "Available Commands:",
        "  <span class='cmd-highlight'>about</span>     - Bio and details about Chittara",
        "  <span class='cmd-highlight'>skills</span>    - Technical capabilities listing",
        "  <span class='cmd-highlight'>projects</span>  - Details on core accomplishments",
        "  <span class='cmd-highlight'>contact</span>   - How to reach her immediately",
        "  <span class='cmd-highlight'>sms</span>       - Launch the Student Management System CLI simulator!",
        "  <span class='cmd-highlight'>clear</span>     - Clear terminal buffer"
      ]);
    },
    about: () => {
      printLines([
        "Name: Chittara D",
        "Institution: BMS College of Engineering",
        "Course: B.E in Artificial Intelligence & Machine Learning",
        "CGPA: 9.35 / 10.00",
        "Bio: Detail-oriented undergraduate student with academic excellence.",
        "Passion for building intelligent algorithms, visual databases,",
        "and highly aesthetic web applications."
      ]);
    },
    skills: () => {
      printLines([
        "Technical Stack:",
        "  Languages: Python, C, C++, Java",
        "  Web Technology: HTML, CSS, JavaScript basics",
        "  Databases: MySQL, MongoDB",
        "  Core: DSA, OOP, OS, Computer Networks, DBMS"
      ]);
    },
    projects: () => {
      printLines([
        "Portfolio Projects:",
        "  1. <span class='cmd-highlight'>Interactive Quiz Platform</span>: Python, MySQL, HTML.",
        "     - Won 3rd place in Google Developer Group Hackathon!",
        "  2. <span class='cmd-highlight'>Smart Study Planner</span>: Excel & Python data analysis dashboard.",
        "  3. <span class='cmd-highlight'>Student Management System</span>: Java, OOPS, persistent file storage.",
        "     (Type 'sms' in this console to play the live interactive CLI simulation!)"
      ]);
    },
    contact: () => {
      printLines([
        "Contact Chittara D:",
        "  Email: chittarad06@gmail.com",
        "  Phone: +91 8073214415",
        "  Location: Bengaluru, India",
        "  Status: Actively open to AI/ML & Full Stack Internships!"
      ]);
    },
    clear: () => {
      // Clear all lines except input row
      const lineElements = terminalBody.querySelectorAll('.terminal-line');
      lineElements.forEach(line => line.remove());
    }
  };

  // Click anywhere on terminal card focuses invisible input
  terminalCard.addEventListener('click', () => {
    hiddenInput.focus();
  });

  // Track key inputs
  hiddenInput.addEventListener('input', (e) => {
    inputDisplay.textContent = e.target.value;
  });

  // Detect Enter key
  hiddenInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const commandText = hiddenInput.value.trim();
      
      // Log input on CLI
      createTerminalLine(`chittara-guest$ ${commandText}`, "terminal-prompt-echo");
      
      // Process command
      processInput(commandText);
      
      // Clear input
      hiddenInput.value = '';
      inputDisplay.textContent = '';
      
      // Scroll to bottom
      terminalBody.scrollTop = terminalBody.scrollHeight;
    }
  });

  function createTerminalLine(text, className = "") {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.innerHTML = text;
    
    // Insert before the input row (which is the last element)
    const inputRow = terminalBody.querySelector('.terminal-line:last-child');
    terminalBody.insertBefore(line, inputRow);
  }

  function printLines(linesArray) {
    linesArray.forEach(line => createTerminalLine(line));
  }

  // Handle Command Logic (standard CLI vs SMS application state machine)
  function processInput(input) {
    const normalized = input.toLowerCase().trim();
    
    if (terminalState === "standard") {
      if (normalized === "") return;
      
      if (commands[normalized]) {
        commands[normalized]();
      } else if (normalized === "sms") {
        // Launch SMS Simulator
        terminalState = "sms";
        smsSubState = "main_menu";
        printSMSWelcome();
      } else {
        createTerminalLine(`Command not found: <span class='cmd-highlight'>${input}</span>. Type <span class='cmd-highlight'>help</span> for valid commands.`, "text-danger");
      }
    } else if (terminalState === "sms") {
      processSMSInput(input);
    }
  }

  // ==========================================
  // SMS SIMULATOR (CLI STATE MACHINE)
  // ==========================================
  function printSMSWelcome() {
    printLines([
      "",
      "--------------------------------------------------",
      "📚 STUDENT MANAGEMENT SYSTEM - CLI EDITION 📚",
      "--------------------------------------------------",
      "Based on Chittara's OOP File-based Project.",
      "Enter a choice code below:",
      "  [1] View All Student Records",
      "  [2] Add New Student Record",
      "  [3] Search Student by ID",
      "  [4] Exit SMS Simulator",
      "--------------------------------------------------",
      "Enter option (1-4):"
    ]);
  }

  function processSMSInput(input) {
    const trimmed = input.trim();
    
    switch(smsSubState) {
      case "main_menu":
        if (trimmed === "1") {
          // View all
          createTerminalLine("Retrieving student file records...");
          studentsDatabase.forEach(std => {
            createTerminalLine(`ID: <strong>${std.id}</strong> | Name: ${std.name} | Branch: ${std.branch} | CGPA: ${std.cgpa}`);
          });
          createTerminalLine("--------------------------------------------------");
          createTerminalLine("Enter option (1-4):");
        } 
        else if (trimmed === "2") {
          // Add student
          createTerminalLine("Starting Add Record protocol...");
          createTerminalLine("Enter Student ID:");
          smsSubState = "add_id";
        } 
        else if (trimmed === "3") {
          // Search student
          createTerminalLine("Enter Student ID to query:");
          smsSubState = "search_id";
        } 
        else if (trimmed === "4" || trimmed.toLowerCase() === "exit") {
          createTerminalLine("Exiting SMS Simulator... Returning to regular guest terminal shell.");
          terminalState = "standard";
          createTerminalLine("Type <span class='cmd-highlight'>help</span> for standard Commands.");
        } 
        else {
          createTerminalLine("Invalid code selection. Choose 1, 2, 3, or 4:");
        }
        break;
        
      case "search_id":
        const found = studentsDatabase.find(s => s.id === trimmed);
        if (found) {
          createTerminalLine(`<strong>Record Found:</strong>`);
          createTerminalLine(`  ID: ${found.id}`);
          createTerminalLine(`  Name: ${found.name}`);
          createTerminalLine(`  Branch: ${found.branch}`);
          createTerminalLine(`  CGPA: ${found.cgpa}`);
        } else {
          createTerminalLine(`Error: Student with ID ${trimmed} not found in database.`, "text-danger");
        }
        createTerminalLine("--------------------------------------------------");
        smsSubState = "main_menu";
        printSMSWelcome();
        break;
        
      case "add_id":
        if (trimmed === "") {
          createTerminalLine("ID cannot be blank. Enter ID:");
          return;
        }
        // Check duplication
        if (studentsDatabase.some(s => s.id === trimmed)) {
          createTerminalLine("Error: ID already exists. Enter unique ID:");
          return;
        }
        newStudentTemp.id = trimmed;
        createTerminalLine("Enter Student Name:");
        smsSubState = "add_name";
        break;
        
      case "add_name":
        if (trimmed === "") {
          createTerminalLine("Name cannot be blank. Enter Name:");
          return;
        }
        newStudentTemp.name = trimmed;
        createTerminalLine("Enter Student Branch (e.g. AIML, ECE):");
        smsSubState = "add_branch";
        break;
        
      case "add_branch":
        newStudentTemp.branch = trimmed || "AIML";
        createTerminalLine("Enter CGPA (e.g. 9.1):");
        smsSubState = "add_cgpa";
        break;
        
      case "add_cgpa":
        newStudentTemp.cgpa = trimmed || "9.0";
        // Push record
        studentsDatabase.push({ ...newStudentTemp });
        createTerminalLine(`✅ Success: Record persistent database written!`, "text-success");
        createTerminalLine(`ID ${newStudentTemp.id} [${newStudentTemp.name}] added.`);
        newStudentTemp = {};
        createTerminalLine("--------------------------------------------------");
        smsSubState = "main_menu";
        printSMSWelcome();
        break;
    }
  }
}

/* ==========================================
   PLAYABLE MINI-QUIZ WIDGET LOGIC
   ========================================== */
function initQuizWidget() {
  const btnStartQuiz = document.getElementById('btnStartQuiz');
  const btnNextQuiz = document.getElementById('btnNextQuiz');
  const btnResetQuiz = document.getElementById('btnResetQuiz');
  
  const quizWelcomeScreen = document.getElementById('quizWelcomeScreen');
  const quizQuestionScreen = document.getElementById('quizQuestionScreen');
  const quizCompleteScreen = document.getElementById('quizCompleteScreen');
  
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizQuestionNum = document.getElementById('quizQuestionNum');
  const quizScoreText = document.getElementById('quizScoreText');
  const quizQuestionTitle = document.getElementById('quizQuestionTitle');
  const quizOptionsList = document.getElementById('quizOptionsList');
  const quizFeedbackBox = document.getElementById('quizFeedbackBox');
  const quizFeedbackText = document.getElementById('quizFeedbackText');
  const quizFinalScore = document.getElementById('quizFinalScore');
  const quizScoreEval = document.getElementById('quizScoreEval');

  if (!btnStartQuiz) return;

  const quizQuestions = [
    {
      question: "Which approach allows an AI algorithm to learn from labeled historical training datasets?",
      options: ["Unsupervised Learning", "Supervised Learning", "Reinforcement Learning", "Clustering"],
      correctIndex: 1,
      feedback: "Correct! Supervised learning uses labeled inputs to map correct answers."
    },
    {
      question: "What is the primary role of an Activation Function in neural network nodes?",
      options: ["Normalize dataset", "Calculate loss derivatives", "Introduce non-linearity", "Initialize weight values"],
      correctIndex: 2,
      feedback: "Superb! Activation functions (like ReLU) introduce non-linearity so networks solve complex, non-linear mapping tasks."
    },
    {
      question: "In standard DBMS, what does the 'A' in ACID stand for?",
      options: ["Atomicity", "Analytics", "Availability", "Authentication"],
      correctIndex: 0,
      feedback: "Brilliant! Atomicity guarantees that all database updates in a transaction commit fully, or roll back entirely."
    }
  ];

  let currentQuestionIndex = 0;
  let score = 0;

  btnStartQuiz.addEventListener('click', startQuiz);
  btnNextQuiz.addEventListener('click', goToNextQuestion);
  btnResetQuiz.addEventListener('click', resetQuiz);

  // Link "Try Demo Widget" buttons from projects section
  const projectDemoBtn = document.querySelector('.btn-play-quiz');
  if (projectDemoBtn) {
    projectDemoBtn.addEventListener('click', (e) => {
      // Smooth scroll is handled natively, but trigger start
      startQuiz();
    });
  }

  function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    
    quizWelcomeScreen.classList.add('hidden');
    quizCompleteScreen.classList.add('hidden');
    quizQuestionScreen.classList.remove('hidden');
    
    displayQuestion();
  }

  function displayQuestion() {
    const q = quizQuestions[currentQuestionIndex];
    
    // Progress UI
    const progressPercent = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    quizProgressFill.style.width = `${progressPercent}%`;
    quizQuestionNum.textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
    quizScoreText.textContent = `Score: ${score}`;
    
    // Load text
    quizQuestionTitle.textContent = q.question;
    quizOptionsList.innerHTML = '';
    
    // Clear feedback
    quizFeedbackBox.classList.add('hidden');
    btnNextQuiz.classList.add('hidden');

    // Create options
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectOption(idx));
      quizOptionsList.appendChild(btn);
    });
  }

  function selectOption(selectedIndex) {
    const q = quizQuestions[currentQuestionIndex];
    const optionBtns = quizOptionsList.querySelectorAll('.quiz-option-btn');
    
    // Disable all options
    optionBtns.forEach(btn => btn.disabled = true);
    
    // Apply styling
    if (selectedIndex === q.correctIndex) {
      optionBtns[selectedIndex].classList.add('correct');
      score += 10;
      quizScoreText.textContent = `Score: ${score}`;
      
      // Feedback box
      quizFeedbackBox.className = 'quiz-feedback-box correct';
      quizFeedbackText.textContent = q.feedback;
      quizFeedbackBox.classList.remove('hidden');
    } else {
      optionBtns[selectedIndex].classList.add('incorrect');
      optionBtns[q.correctIndex].classList.add('correct');
      
      quizFeedbackBox.className = 'quiz-feedback-box incorrect';
      quizFeedbackText.textContent = `Incorrect! The right answer was: ${q.options[q.correctIndex]}.`;
      quizFeedbackBox.classList.remove('hidden');
    }
    
    btnNextQuiz.classList.remove('hidden');
  }

  function goToNextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
      displayQuestion();
    } else {
      showResults();
    }
  }

  function showResults() {
    quizQuestionScreen.classList.add('hidden');
    quizCompleteScreen.classList.remove('hidden');
    
    quizFinalScore.textContent = `${score}/${quizQuestions.length * 10}`;
    
    let evaluation = "";
    if (score === 30) {
      evaluation = "Perfect Score! 🌟 You are an AI/ML Mastermind!";
    } else if (score >= 20) {
      evaluation = "Excellent Job! 🚀 Strong intelligence skills!";
    } else {
      evaluation = "Good Attempt! 📚 Keep learning and practicing.";
    }
    quizScoreEval.textContent = evaluation;
  }

  function resetQuiz() {
    quizCompleteScreen.classList.add('hidden');
    quizWelcomeScreen.classList.remove('hidden');
  }
}

/* ==========================================
   PRODUCTIVITY PLANNER DASHBOARD LOGIC
   ========================================== */
function initStudyDashboard() {
  const dashboardTasksList = document.getElementById('dashboardTasksList');
  const btnAddTask = document.getElementById('btnAddTask');
  const studyRing = document.getElementById('studyRing');
  const subjectRing = document.getElementById('subjectRing');
  const studyDialNum = document.getElementById('studyDialNum');
  const subjectDialNum = document.getElementById('subjectDialNum');
  const studyHoursText = document.getElementById('studyHoursText');
  const productivityBadge = document.getElementById('productivityLevelBadge');

  if (!dashboardTasksList) return;

  // Initial task records
  let tasks = [
    { text: "Solve 3 DSA Stack/Queue problems", hours: 2, completed: true },
    { text: "Implement Python quiz score calculation schema", hours: 2.5, completed: true },
    { text: "Prepare PPT deck for Deloitte internship review", hours: 2, completed: true },
    { text: "Optimize MySQL queries for relational schema indices", hours: 1.5, completed: false },
    { text: "Revise OS CPU Scheduling Algorithms theory", hours: 1, completed: false }
  ];

  btnAddTask.addEventListener('click', addNewTaskPrompt);
  
  // Connect "View Live Dashboard" button in projects section
  const viewDashboardBtn = document.querySelector('.btn-view-dashboard');
  if (viewDashboardBtn) {
    viewDashboardBtn.addEventListener('click', (e) => {
      // Smooth scroll triggers automatically
      animateDials();
    });
  }

  function renderTasks() {
    dashboardTasksList.innerHTML = '';
    
    tasks.forEach((task, index) => {
      const row = document.createElement('li');
      row.className = `task-item-row ${task.completed ? 'completed' : ''}`;
      
      const checkBtn = document.createElement('button');
      checkBtn.className = `task-checkbox-btn ${task.completed ? 'checked' : ''}`;
      checkBtn.innerHTML = task.completed ? '<i data-lucide="check-circle-2"></i>' : '<i data-lucide="circle"></i>';
      checkBtn.addEventListener('click', () => toggleTaskComplete(index));
      
      const label = document.createElement('span');
      label.className = 'task-label';
      label.textContent = `${task.text} (${task.hours} hr)`;
      
      row.appendChild(checkBtn);
      row.appendChild(label);
      dashboardTasksList.appendChild(row);
    });
    
    lucide.createIcons();
    updateDashboardMetrics();
  }

  function toggleTaskComplete(index) {
    tasks[index].completed = !tasks[index].completed;
    renderTasks();
  }

  function addNewTaskPrompt() {
    const text = prompt("Enter a brief study task name:");
    if (!text) return;
    
    const hoursInput = prompt("Enter target hours needed (e.g. 1.5):", "1.5");
    const hours = parseFloat(hoursInput) || 1.0;
    
    tasks.push({ text, hours, completed: false });
    renderTasks();
  }

  function updateDashboardMetrics() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    
    // 1) Focus hours metric
    const totalHoursPossible = tasks.reduce((sum, t) => sum + t.hours, 0);
    const completedHours = tasks.filter(t => t.completed).reduce((sum, t) => sum + t.hours, 0);
    
    const focusPercentage = totalHoursPossible > 0 ? Math.round((completedHours / totalHoursPossible) * 100) : 0;
    
    // Draw circles using dash offsets. Radius of svg ring is 40. Circumference = 2 * PI * R = 251.2
    const circumference = 251.2;
    
    // Update dials numbers
    studyDialNum.textContent = `${focusPercentage}%`;
    subjectDialNum.textContent = `${completedCount}/${totalCount}`;
    studyHoursText.textContent = `${completedHours.toFixed(1)} / ${totalHoursPossible.toFixed(1)} hrs`;
    
    // Set circle progress offsets
    const studyOffset = circumference - (focusPercentage / 100) * circumference;
    studyRing.style.strokeDashoffset = studyOffset;
    
    const subjectPercentage = totalCount > 0 ? (completedCount / totalCount) : 0;
    const subjectOffset = circumference - (subjectPercentage) * circumference;
    subjectRing.style.strokeDashoffset = subjectOffset;

    // Productivity level text description
    if (focusPercentage >= 85) {
      productivityBadge.textContent = "Superb";
      productivityBadge.className = "badge sky";
    } else if (focusPercentage >= 60) {
      productivityBadge.textContent = "Excellent";
      productivityBadge.className = "badge sky";
    } else if (focusPercentage >= 35) {
      productivityBadge.textContent = "Moderate";
      productivityBadge.className = "badge";
    } else {
      productivityBadge.textContent = "Low";
      productivityBadge.className = "badge";
    }
  }

  // Double trigger animations when visible
  function animateDials() {
    studyRing.style.strokeDashoffset = 251.2;
    subjectRing.style.strokeDashoffset = 251.2;
    setTimeout(() => {
      updateDashboardMetrics();
    }, 150);
  }

  renderTasks();
  
  // Trigger on load once
  setTimeout(animateDials, 800);
}

/* ==========================================
   INTERSECTION OBSERVERS FOR SCROLL REVEALS
   ========================================== */
function initScrollReveal() {
  // Skill bar animation observer
  const skillCategoryCards = document.querySelectorAll('.skill-category-card');
  
  const skillObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Find all skill bars inside card and trigger fill
        const fills = entry.target.querySelectorAll('.skill-bar-fill');
        fills.forEach(fill => {
          const widthStr = fill.style.width;
          // Temporarily set to 0, then restore
          fill.style.width = '0%';
          setTimeout(() => {
            fill.style.width = widthStr;
          }, 80);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  skillCategoryCards.forEach(card => {
    skillObserver.observe(card);
  });
}

/* ==========================================
   CONTACT FORM MOCK ACTION
   ========================================== */
function submitContactForm() {
  const form = document.getElementById('contactForm');
  const successBox = document.getElementById('contactFormSuccess');
  
  if (!form || !successBox) return;

  // Add subtle loader transition
  const btn = form.querySelector('#btnSubmitForm');
  const origContent = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span>Processing...</span>';

  setTimeout(() => {
    // Hide form, show successful animation
    form.classList.add('hidden');
    successBox.classList.remove('hidden');
    
    // Clear inputs
    form.reset();
  }, 1000);
}
