import re
import math
import json
from collections import Counter

class PasswordMLAnalyzer:
    def __init__(self):
        self.common_passwords = {
            'password', '123456', '123456789', 'qwerty', 'abc123', 
            'password123', 'admin', 'letmein', 'welcome', 'monkey'
        }
        
        self.keyboard_patterns = [
            'qwerty', 'asdf', 'zxcv', 'qaz', 'wsx', 'edc',
            '123456', '654321', 'abcdef', 'fedcba'
        ]
    
    def analyze_password(self, password):
        """Main analysis function using ML-inspired techniques"""
        features = self.extract_features(password)
        score = self.calculate_ml_score(features)
        
        return {
            'score': min(100, max(0, score)),
            'features': features,
            'recommendations': self.generate_recommendations(features),
            'risk_level': self.assess_risk(score)
        }
    
    def extract_features(self, password):
        """Extract numerical features for ML analysis"""
        return {
            'length': len(password),
            'char_diversity': len(set(password)),
            'entropy': self.calculate_entropy(password),
            'has_upper': int(bool(re.search(r'[A-Z]', password))),
            'has_lower': int(bool(re.search(r'[a-z]', password))),
            'has_digit': int(bool(re.search(r'\d', password))),
            'has_special': int(bool(re.search(r'[^A-Za-z0-9]', password))),
            'sequential_penalty': self.detect_sequences(password),
            'repetition_penalty': self.detect_repetitions(password),
            'keyboard_penalty': self.detect_keyboard_patterns(password),
            'dictionary_penalty': self.detect_dictionary_words(password),
            'common_password_penalty': int(password.lower() in self.common_passwords)
        }
    
    def calculate_entropy(self, password):
        """Calculate Shannon entropy"""
        if not password:
            return 0
        
        char_counts = Counter(password)
        length = len(password)
        entropy = 0
        
        for count in char_counts.values():
            probability = count / length
            entropy -= probability * math.log2(probability)
        
        return entropy * length
    
    def detect_sequences(self, password):
        """Detect sequential patterns"""
        sequences = ['012', '123', '234', '345', '456', '567', '678', '789', '890',
                    'abc', 'bcd', 'cde', 'def', 'efg', 'fgh', 'ghi', 'hij', 'ijk']
        
        penalty = 0
        for seq in sequences:
            if seq in password.lower():
                penalty += 1
        return penalty
    
    def detect_repetitions(self, password):
        """Detect character repetitions"""
        repetitions = re.findall(r'(.)\1{2,}', password)
        return len(repetitions)
    
    def detect_keyboard_patterns(self, password):
        """Detect keyboard walking patterns"""
        penalty = 0
        for pattern in self.keyboard_patterns:
            if pattern in password.lower():
                penalty += 1
        return penalty
    
    def detect_dictionary_words(self, password):
        """Simple dictionary word detection"""
        common_words = ['password', 'admin', 'user', 'login', 'welcome', 'hello', 'world']
        penalty = 0
        for word in common_words:
            if word in password.lower():
                penalty += 1
        return penalty
    
    def calculate_ml_score(self, features):
        """ML-inspired scoring algorithm"""
        score = 0
        
        # Length component (0-30 points)
        if features['length'] >= 12:
            score += 30
        elif features['length'] >= 8:
            score += 20
        elif features['length'] >= 6:
            score += 10
        
        # Character diversity (0-25 points)
        score += min(25, features['char_diversity'] * 2)
        
        # Character types (0-20 points)
        score += (features['has_upper'] + features['has_lower'] + 
                 features['has_digit'] + features['has_special']) * 5
        
        # Entropy bonus (0-15 points)
        score += min(15, features['entropy'] / 4)
        
        # Penalties
        score -= features['sequential_penalty'] * 10
        score -= features['repetition_penalty'] * 8
        score -= features['keyboard_penalty'] * 15
        score -= features['dictionary_penalty'] * 12
        score -= features['common_password_penalty'] * 50
        
        return score
    
    def generate_recommendations(self, features):
        """Generate personalized recommendations"""
        recommendations = []
        
        if features['length'] < 8:
            recommendations.append("Increase length to at least 8 characters")
        elif features['length'] < 12:
            recommendations.append("Consider using 12+ characters for better security")
        
        if not features['has_upper']:
            recommendations.append("Add uppercase letters")
        if not features['has_lower']:
            recommendations.append("Add lowercase letters")
        if not features['has_digit']:
            recommendations.append("Include numbers")
        if not features['has_special']:
            recommendations.append("Use special characters (!@#$%)")
        
        if features['sequential_penalty'] > 0:
            recommendations.append("Avoid sequential patterns (123, abc)")
        if features['repetition_penalty'] > 0:
            recommendations.append("Reduce repeated characters")
        if features['keyboard_penalty'] > 0:
            recommendations.append("Avoid keyboard patterns (qwerty)")
        if features['dictionary_penalty'] > 0:
            recommendations.append("Avoid common dictionary words")
        
        return recommendations
    
    def assess_risk(self, score):
        """Assess security risk level"""
        if score >= 80:
            return "Very Low Risk"
        elif score >= 60:
            return "Low Risk"
        elif score >= 40:
            return "Medium Risk"
        elif score >= 20:
            return "High Risk"
        else:
            return "Very High Risk"

# Example usage
if __name__ == "__main__":
    analyzer = PasswordMLAnalyzer()
    
    test_passwords = [
        "password123",
        "MyStr0ng!P@ssw0rd",
        "qwerty",
        "Tr0ub4dor&3"
    ]
    
    for pwd in test_passwords:
        result = analyzer.analyze_password(pwd)
        print(f"\nPassword: {pwd}")
        print(f"Score: {result['score']}/100")
        print(f"Risk Level: {result['risk_level']}")
        print("Recommendations:", result['recommendations'])