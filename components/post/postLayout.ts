import { spacing } from "@/ui/theme";

// Por debajo de este alto (teléfono en horizontal), el botón deja de estar fijo:
// el poco alto que hay es para escribir (clase Flexbox: useWindowDimensions).
const COMPACT_HEIGHT = 500;

export type PostLayout = {
  compact: boolean; // en horizontal: el botón va al final del formulario
  showFooter: boolean; // el botón fijo abajo
  bottomInset: number;
  topPadding: number;
};

// Cómo se acomoda "Post a gig" según el alto de la pantalla y el teclado.
// Una función pura: recibe medidas, devuelve decisiones.
export function postLayout(
  height: number,
  keyboardVisible: boolean,
  insets: { top: number; bottom: number },
): PostLayout {
  const compact = height < COMPACT_HEIGHT;
  return {
    compact,
    // Mientras se escribe, todo el alto es para el texto: la barra del botón se
    // esconde y vuelve al cerrar el teclado (cuando ya se terminó de escribir).
    showFooter: !compact && !keyboardVisible,
    // Con el teclado abierto, la barra del sistema queda tapada: su margen
    // seguro ya no protege nada y solo dejaría un hueco blanco.
    bottomInset: keyboardVisible ? 0 : insets.bottom,
    topPadding: insets.top + (compact ? spacing.xs : spacing.sm),
  };
}
