import { GIG_TILE_HEIGHT } from "@/components/GigCard";
import { spacing } from "@/ui/theme";

// Medidas de la cuadrícula de Home, compartidas por la pantalla y sus listas.
// Altura fija de cada fila → su posición se calcula, no se mide (Lists II).
export const ROW_GAP = 18; // entre filas
export const COLUMN_GAP = 14; // entre columnas
export const ROW_HEIGHT = GIG_TILE_HEIGHT + ROW_GAP;
// Desde este ancho (teléfono horizontal, tablet) la cuadrícula usa 3 columnas.
export const THREE_COLUMNS_MIN_WIDTH = 700;
// Espacio al final de la lista para que el botón flotante no tape la última fila.
export const FAB_CLEARANCE = 56 + spacing.xl * 2;
// La barra compacta que aparece al bajar (sin contar la barra de estado).
export const COMPACT_BAR_HEIGHT = 56;
