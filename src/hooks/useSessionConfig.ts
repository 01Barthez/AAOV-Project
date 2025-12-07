import { useState, useCallback } from 'react';
import type { SessionConfig, UserInfo, OrganizationInfo, ValidationError } from '@/types';

const createEmptyUser = (id: string): UserInfo => ({
  id,
  username: '',
  phone: '',
  email: '',
  tutorName: '',
  tutorEmail: '',
});

const createEmptyOrg = (): OrganizationInfo => ({
  name: '',
  email: '',
  phone: '',
});

interface UseSessionConfigReturn {
  config: SessionConfig;
  errors: ValidationError[];
  isValid: boolean;
  updateUser1: (field: keyof UserInfo, value: string) => void;
  updateUser2: (field: keyof UserInfo, value: string) => void;
  updateOrganization: (field: keyof OrganizationInfo, value: string) => void;
  validate: () => boolean;
  reset: () => void;
}

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-+()]{8,}$/;
  return phoneRegex.test(phone);
};

export const useSessionConfig = (): UseSessionConfigReturn => {
  const [config, setConfig] = useState<SessionConfig>({
    user1: createEmptyUser('user_1'),
    user2: createEmptyUser('user_2'),
    organization: createEmptyOrg(),
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);

  const updateUser1 = useCallback((field: keyof UserInfo, value: string) => {
    setConfig(prev => ({
      ...prev,
      user1: { ...prev.user1, [field]: value },
    }));
    // Clear related errors
    setErrors(prev => prev.filter(e => !e.field.startsWith('user1')));
  }, []);

  const updateUser2 = useCallback((field: keyof UserInfo, value: string) => {
    setConfig(prev => ({
      ...prev,
      user2: { ...prev.user2, [field]: value },
    }));
    setErrors(prev => prev.filter(e => !e.field.startsWith('user2')));
  }, []);

  const updateOrganization = useCallback((field: keyof OrganizationInfo, value: string) => {
    setConfig(prev => ({
      ...prev,
      organization: { ...prev.organization, [field]: value },
    }));
    setErrors(prev => prev.filter(e => !e.field.startsWith('org')));
  }, []);

  const validate = useCallback((): boolean => {
    const newErrors: ValidationError[] = [];

    // Validate User 1
    if (!config.user1.username.trim()) {
      newErrors.push({ field: 'user1.username', message: 'Username is required' });
    }
    if (!validateEmail(config.user1.email)) {
      newErrors.push({ field: 'user1.email', message: 'Invalid email format' });
    }
    if (!validatePhone(config.user1.phone)) {
      newErrors.push({ field: 'user1.phone', message: 'Invalid phone number' });
    }
    if (!config.user1.tutorName.trim()) {
      newErrors.push({ field: 'user1.tutorName', message: 'Tutor name is required' });
    }
    if (!validateEmail(config.user1.tutorEmail)) {
      newErrors.push({ field: 'user1.tutorEmail', message: 'Invalid tutor email' });
    }

    // Validate User 2
    if (!config.user2.username.trim()) {
      newErrors.push({ field: 'user2.username', message: 'Username is required' });
    }
    if (!validateEmail(config.user2.email)) {
      newErrors.push({ field: 'user2.email', message: 'Invalid email format' });
    }
    if (!validatePhone(config.user2.phone)) {
      newErrors.push({ field: 'user2.phone', message: 'Invalid phone number' });
    }
    if (!config.user2.tutorName.trim()) {
      newErrors.push({ field: 'user2.tutorName', message: 'Tutor name is required' });
    }
    if (!validateEmail(config.user2.tutorEmail)) {
      newErrors.push({ field: 'user2.tutorEmail', message: 'Invalid tutor email' });
    }

    // Validate Organization
    if (!config.organization.name.trim()) {
      newErrors.push({ field: 'org.name', message: 'Organization name is required' });
    }
    if (!validateEmail(config.organization.email)) {
      newErrors.push({ field: 'org.email', message: 'Invalid organization email' });
    }
    if (!validatePhone(config.organization.phone)) {
      newErrors.push({ field: 'org.phone', message: 'Invalid organization phone' });
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  }, [config]);

  const reset = useCallback(() => {
    setConfig({
      user1: createEmptyUser('user_1'),
      user2: createEmptyUser('user_2'),
      organization: createEmptyOrg(),
    });
    setErrors([]);
  }, []);

  return {
    config,
    errors,
    isValid: errors.length === 0,
    updateUser1,
    updateUser2,
    updateOrganization,
    validate,
    reset,
  };
};

export default useSessionConfig;
