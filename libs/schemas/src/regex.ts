export const REGEX = {
  AUTH: {
    USERNAME: /^[a-z0-9]+$/,
    PASSWORD: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d\S]{8,20}$/,
  },
  // A MongoDB id: 24 hexadecimal characters.
  OBJECT_ID: /^[0-9a-f]{24}$/i,
  // A color code, always in upper case, e.g. #3A9A55.
  LABEL_COLOR: /^#[0-9A-F]{6}$/,
  INSTALLMENT: {
    START_DATE: /^\d{4}-\d{2}-\d{2}$/,
    MONTHLY_PAYMENT_DATE: /^\d{4}-\d{2}-\d{2}$/,
  },
} as const;
