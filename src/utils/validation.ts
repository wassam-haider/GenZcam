// Email validation
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Password validation
export const isValidPassword = (password: string): boolean => {
    // At least 6 characters
    return password.length >= 6;
};

// Password strength checker
export const getPasswordStrength = (password: string): 'weak' | 'medium' | 'strong' => {
    if (password.length < 6) return 'weak';

    let strength = 0;

    // Check for length
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;

    // Check for uppercase
    if (/[A-Z]/.test(password)) strength++;

    // Check for lowercase
    if (/[a-z]/.test(password)) strength++;

    // Check for numbers
    if (/[0-9]/.test(password)) strength++;

    // Check for special characters
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
};

// Display name validation
export const isValidDisplayName = (name: string): boolean => {
    return name.trim().length >= 2 && name.trim().length <= 50;
};

// Validate form field
export interface ValidationResult {
    isValid: boolean;
    error?: string;
}

export const validateEmail = (email: string): ValidationResult => {
    if (!email.trim()) {
        return { isValid: false, error: 'Email is required' };
    }
    if (!isValidEmail(email)) {
        return { isValid: false, error: 'Please enter a valid email address' };
    }
    return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
    if (!password) {
        return { isValid: false, error: 'Password is required' };
    }
    if (!isValidPassword(password)) {
        return { isValid: false, error: 'Password must be at least 6 characters' };
    }
    return { isValid: true };
};

export const validateDisplayName = (name: string): ValidationResult => {
    if (!name.trim()) {
        return { isValid: false, error: 'Display name is required' };
    }
    if (!isValidDisplayName(name)) {
        return { isValid: false, error: 'Display name must be 2-50 characters' };
    }
    return { isValid: true };
};

export const validateConfirmPassword = (password: string, confirmPassword: string): ValidationResult => {
    if (!confirmPassword) {
        return { isValid: false, error: 'Please confirm your password' };
    }
    if (password !== confirmPassword) {
        return { isValid: false, error: 'Passwords do not match' };
    }
    return { isValid: true };
};
