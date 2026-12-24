/**
 * Tokens de diseño de TurnoYa (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  // Tema oscuro por clase: la persona elige Claro / Oscuro / Sistema en Preferencias (colorScheme.set() de NativeWind).
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        profundo: '#831843',
        oscuro: '#9D174D',
        secundario: '#BE185D',
        primario: '#EC4899',
        acento: { DEFAULT: '#8B5CF6', oscuro: '#6D28D9' },
        exito: { DEFAULT: '#10B981', oscuro: '#047857' },
        aviso: { DEFAULT: '#F59E0B', oscuro: '#92400E' },
        peligro: { DEFAULT: '#DC2626', claro: '#FEE2E2' },
        fondo: '#FDF2F8',
        tinta: '#0F172A',
        gris: { DEFAULT: '#5F6F86', claro: '#94A3B8' },
        linea: '#E2E8F0',
        'rosa-claro': '#FCE7F3',
        'rosa-suave': '#FFF5FA',
        'borde-rosa': '#FBCFE8',
        // Paleta oscura (variantes dark:). Los mismos valores están en src/ui/tema.ts para los estilos en línea.
        noche: {
          fondo: '#1A0711',
          superficie: '#2A0F1E',
          suave: '#3A1729',
          rosa: '#4A1C34',
          borde: '#6B2A4C',
          tinta: '#FCEAF3',
          gris: '#C9A3B6',
          linea: '#44203A',
          marca: '#F9A8D4',
          peligro: '#FCA5A5',
          'peligro-claro': '#3B1A1E',
          exito: '#123A30',
          'exito-texto': '#6EE7B7',
          aviso: '#3A2E10',
          'aviso-texto': '#FCD34D',
        },
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: '0 4px 16px rgba(15, 23, 42, 0.07)',
        flotante: '0 6px 16px rgba(15, 23, 42, 0.25)',
      },
      spacing: { xs: '4px', s: '8px', m: '12px', l: '16px', xl: '20px', xxl: '24px' },
    },
  },
  plugins: [],
};
