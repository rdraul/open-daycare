export type ChildValidationError =
  | "required"
  | "invalid"
  | "future"
  | "tooOld"
  | "tooYoung";

export interface ChildValidationResult {
  valid: boolean;
  error: ChildValidationError | null;
  message: string;
}

/** Edad máxima aceptada para un niño en el daycare (años). */
export const MAX_CHILD_AGE = 6;
/** Edad mínima aceptada (años). */
export const MIN_CHILD_AGE = 0;

const ERROR_MESSAGES: Record<ChildValidationError, string> = {
  required: "La fecha de nacimiento es obligatoria",
  invalid: "Ingresa una fecha de nacimiento válida",
  future: "La fecha de nacimiento no puede ser futura",
  tooOld: `El niño no puede tener más de ${MAX_CHILD_AGE} años`,
  tooYoung: `El niño debe tener al menos ${MIN_CHILD_AGE} año`,
};

/**
 * Valida una fecha de nacimiento más allá de la máscara visual.
 * Rechaza fechas calendario-imposibles, fechas futuras y edades fuera de rango.
 */
export function validateBirthdate(value: string): ChildValidationResult {
  if (!value || value.trim() === "") {
    return {
      valid: false,
      error: "required",
      message: ERROR_MESSAGES.required,
    };
  }

  // <input type="date"> entrega YYYY-MM-DD; parseamos de forma segura
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return {
      valid: false,
      error: "invalid",
      message: ERROR_MESSAGES.invalid,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Fecha futura
  if (date > today) {
    return {
      valid: false,
      error: "future",
      message: ERROR_MESSAGES.future,
    };
  }

  // Cálculo exacto de edad cumplida
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    age -= 1;
  }

  if (age > MAX_CHILD_AGE) {
    return {
      valid: false,
      error: "tooOld",
      message: ERROR_MESSAGES.tooOld,
    };
  }

  if (age < MIN_CHILD_AGE) {
    return {
      valid: false,
      error: "tooYoung",
      message: ERROR_MESSAGES.tooYoung,
    };
  }

  return { valid: true, error: null, message: "" };
}
