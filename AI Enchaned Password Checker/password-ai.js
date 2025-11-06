class AIPasswordChecker {
  constructor() {
    this.commonPasswords = new Set([
      'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
      'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'dragon'
    ]);
    
    this.patterns = {
      sequential: /(?:012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i,
      repeated: /(.)\1{2,}/,
      keyboard: /(?:qwerty|asdf|zxcv|qaz|wsx|edc)/i,
      common: /(?:password|admin|user|login|pass)/i
    };
    
    this.initializeElements();
    this.bindEvents();
  }

  initializeElements() {
    this.passwordInput = document.getElementById("password");
    this.strengthBar = document.getElementById("strength");
    this.feedback = document.getElementById("feedback");
    this.togglePass = document.getElementById("togglePass");
    this.aiScore = document.getElementById("aiScore");
    this.suggestions = document.getElementById("suggestions");
    this.analysis = document.getElementById("analysis");
  }

  bindEvents() {
    this.togglePass.addEventListener("change", () => {
      this.passwordInput.type = this.togglePass.checked ? "text" : "password";
    });

    this.passwordInput.addEventListener("input", () => {
      this.analyzePassword(this.passwordInput.value);
    });
  }

  analyzePassword(password) {
    if (!password) {
      this.resetDisplay();
      return;
    }

    const analysis = this.performAIAnalysis(password);
    this.updateDisplay(analysis);
  }

  performAIAnalysis(password) {
    let score = 0;
    let issues = [];
    let strengths = [];
    
    // Length analysis
    if (password.length >= 12) {
      score += 25;
      strengths.push("Good length");
    } else if (password.length >= 8) {
      score += 15;
      issues.push("Consider longer password (12+ chars)");
    } else {
      issues.push("Too short - use 8+ characters");
    }

    // Character diversity
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/[0-9]/.test(password)) score += 10;
    if (/[^A-Za-z0-9]/.test(password)) {
      score += 15;
      strengths.push("Special characters used");
    } else {
      issues.push("Add special characters (!@#$%)");
    }

    // Pattern detection (AI-like analysis)
    if (this.patterns.sequential.test(password)) {
      score -= 20;
      issues.push("Avoid sequential patterns");
    }
    
    if (this.patterns.repeated.test(password)) {
      score -= 15;
      issues.push("Avoid repeated characters");
    }
    
    if (this.patterns.keyboard.test(password)) {
      score -= 25;
      issues.push("Avoid keyboard patterns");
    }

    // Common password check
    if (this.commonPasswords.has(password.toLowerCase())) {
      score -= 50;
      issues.push("This is a common password");
    }

    // Entropy calculation (simplified)
    const entropy = this.calculateEntropy(password);
    if (entropy > 50) {
      score += 20;
      strengths.push("High entropy");
    } else if (entropy > 30) {
      score += 10;
    } else {
      issues.push("Low randomness detected");
    }

    // Dictionary word detection
    if (this.containsDictionaryWords(password)) {
      score -= 10;
      issues.push("Avoid dictionary words");
    }

    score = Math.max(0, Math.min(100, score));
    
    return {
      score,
      issues,
      strengths,
      entropy: Math.round(entropy),
      level: this.getStrengthLevel(score)
    };
  }

  calculateEntropy(password) {
    const charSet = new Set(password);
    const uniqueChars = charSet.size;
    return password.length * Math.log2(uniqueChars);
  }

  containsDictionaryWords(password) {
    const commonWords = ['password', 'admin', 'user', 'login', 'welcome', 'hello'];
    return commonWords.some(word => password.toLowerCase().includes(word));
  }

  getStrengthLevel(score) {
    if (score >= 80) return { level: 'strong', width: '100%', class: 'strong' };
    if (score >= 60) return { level: 'good', width: '75%', class: 'medium' };
    if (score >= 40) return { level: 'moderate', width: '50%', class: 'medium' };
    if (score >= 20) return { level: 'weak', width: '25%', class: 'weak' };
    return { level: 'very weak', width: '10%', class: 'weak' };
  }

  updateDisplay(analysis) {
    // Update AI score
    this.aiScore.textContent = analysis.score;
    
    // Update strength bar
    this.strengthBar.style.width = analysis.level.width;
    this.strengthBar.className = `strength ${analysis.level.class}`;
    
    // Update feedback
    this.feedback.textContent = `${analysis.level.level.toUpperCase()} Password (Entropy: ${analysis.entropy} bits)`;
    
    // Update suggestions
    this.suggestions.innerHTML = '';
    if (analysis.issues.length > 0) {
      const issuesDiv = document.createElement('div');
      issuesDiv.className = 'issues';
      issuesDiv.innerHTML = '<strong>⚠️ Improvements:</strong><ul>' + 
        analysis.issues.map(issue => `<li>${issue}</li>`).join('') + '</ul>';
      this.suggestions.appendChild(issuesDiv);
    }
    
    if (analysis.strengths.length > 0) {
      const strengthsDiv = document.createElement('div');
      strengthsDiv.className = 'strengths';
      strengthsDiv.innerHTML = '<strong>✅ Strengths:</strong><ul>' + 
        analysis.strengths.map(strength => `<li>${strength}</li>`).join('') + '</ul>';
      this.suggestions.appendChild(strengthsDiv);
    }
  }

  resetDisplay() {
    this.strengthBar.style.width = "0%";
    this.feedback.textContent = "Type a password...";
    this.aiScore.textContent = "0";
    this.suggestions.innerHTML = "";
    this.analysis.innerHTML = "";
  }
}

// Initialize the AI Password Checker
document.addEventListener('DOMContentLoaded', () => {
  new AIPasswordChecker();
});