// Colores del tema
export const COLORS = {
    primary: '#e91e63',
    secondary: '#4caf50',
    danger: '#f44336',
    info: '#2196f3',
    disabled: '#ccc',
    white: '#fff',
    black: '#000',
    background: '#f5f5f5',
    text: '#333',
    textSecondary: '#666',
    textLight: '#999',
    border: '#ddd',
} as const;

// Tamaños de fuente
export const FONT_SIZES = {
    small: 14,
    medium: 16,
    large: 18,
    xlarge: 20,
    xxlarge: 24,
    huge: 32,
} as const;

// Espaciado
export const SPACING = {
    xs: 5,
    sm: 10,
    md: 15,
    lg: 20,
    xl: 50,
} as const;

// Configuración de la base de datos
export const DATABASE_CONFIG = {
    name: 'beybladeX.sqlite',
    location: 'default',
    createFromLocation: 1,
} as const;
