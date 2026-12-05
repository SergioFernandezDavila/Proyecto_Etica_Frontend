import { z } from 'zod';
import i18n from '@/locales/i18n';

const { t } = i18n.global;

/**
 * Password complexity rules, aligned with the backend PasswordPolicyValidator.
 * The special-character set matches exactly `!@#$%^&*()-_=+[]{}|;:,.<>?`
 * (the hyphen is escaped so it is not interpreted as a character range).
 */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
export const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
export const PASSWORD_DIGIT_REGEX = /\d/;
export const PASSWORD_SPECIAL_CHAR_REGEX = /[!@#$%^&*()\-_=+[\]{}|;:,.<>?]/;

/**
 * Login form validation schema
 */
export const loginSchema = z.object({
  email: z.string().min(1, t('validation.emailRequired')).email(t('validation.emailInvalid')),
  password: z.string().min(1, t('validation.passwordRequired')),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Change password validation schema
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, t('validation.currentPasswordRequired')),
    newPassword: z
      .string()
      .min(12, 'La contraseña debe tener al menos 12 caracteres')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+[\]{}|;:,.<>?])/,
        'La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial'
      ),
    confirmPassword: z.string().min(1, t('validation.confirmPasswordRequired')),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: t('validation.passwordsDontMatch'),
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

const isAtLeast18YearsOld = (dateStr: string): boolean => {
  const birth = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime())) {
    return false;
  }
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 18;
};

/**
 * Public self-registration validation schema
 */
export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
    lastName: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres'),
    email: z
      .string()
      .trim()
      .min(1, t('validation.emailRequired'))
      .email(t('validation.emailInvalid')),
    phone: z
      .string()
      .trim()
      .min(1, 'El teléfono es obligatorio')
      .regex(
        /^\+?[\d\s()-]{7,20}$/,
        'Ingresa un teléfono válido (solo números, espacios, guiones y + inicial)'
      )
      .refine(
        (value) => value.replace(/\D/g, '').length >= 7,
        'El teléfono debe tener al menos 7 dígitos'
      ),
    birthDate: z
      .string()
      .min(1, 'La fecha de nacimiento es obligatoria')
      .refine(isAtLeast18YearsOld, 'Debes tener al menos 18 años para registrarte'),
    password: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`
      )
      .regex(PASSWORD_UPPERCASE_REGEX, 'La contraseña debe contener al menos una mayúscula')
      .regex(PASSWORD_LOWERCASE_REGEX, 'La contraseña debe contener al menos una minúscula')
      .regex(PASSWORD_DIGIT_REGEX, 'La contraseña debe contener al menos un número')
      .regex(
        PASSWORD_SPECIAL_CHAR_REGEX,
        'La contraseña debe contener al menos un símbolo (!@#$%^&*()-_=+[]{}|;:,.<>?)'
      ),
    confirmPassword: z.string().min(1, t('validation.confirmPasswordRequired')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: t('validation.passwordsDontMatch'),
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
