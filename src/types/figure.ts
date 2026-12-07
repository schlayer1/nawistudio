export type SubjectId = 'math' | 'physics' | 'chemistry' | 'biology';

export type LabelSize = 'small' | 'medium' | 'large';
export type FigureColorMode = 'bw' | 'hbs';

export interface FigureColorPalette {
  ink: string;
  muted: string;
  primary: string;
  teal: string;
  amber: string;
  danger: string;
  bg: string;
  grid: string;
  fillSoft: string;
  fillAccent: string;
}

export interface LabelOffset {
  dx: number;
  dy: number;
  hidden?: boolean;
}

export type LabelOffsetMap = Record<string, LabelOffset>;

export interface FigureRenderContext {
  params: Record<string, any>;
  labelOffsets: LabelOffsetMap;
  onLabelDrag: (labelId: string, dx: number, dy: number) => void;
  onToggleLabelBlank: (labelId: string) => void;
  blankMode: boolean;
  labelSize: LabelSize;
  colorMode: FigureColorMode;
  fontScale: number;
  palette: FigureColorPalette;
}

export type ControlType =
  | 'number'
  | 'slider'
  | 'text'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'color';

export interface ControlOption {
  value: string;
  label: string;
}

export interface ControlSpec {
  key: string;
  label: string;
  type: ControlType;
  group?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
  hint?: string;
  options?: ControlOption[];
  showIf?: (params: Record<string, any>) => boolean;
}

export interface FigurePreset {
  id: string;
  label: string;
  params: Record<string, any>;
}

export interface FigureDefinition {
  id: string;
  subject: SubjectId;
  category: string;
  title: string;
  shortDescription: string;
  gradeHint?: string;
  isEditor?: boolean;
  isExtension?: boolean;
  isInteractiveLab?: boolean;
  tags: string[];
  viewBox?: string;
  defaultParams: Record<string, any>;
  controls: ControlSpec[];
  presets: FigurePreset[];
  renderSvg: (ctx: FigureRenderContext) => React.ReactNode;
  customEditorComponent?: React.ComponentType<{
    params: Record<string, any>;
    onChange: (next: Record<string, any>) => void;
    colorMode: FigureColorMode;
    blankMode: boolean;
    labelSize: LabelSize;
    svgRef: React.RefObject<SVGSVGElement | null>;
  }>;
}

export interface WorksheetItem {
  uid: string;
  figureId: string;
  title: string;
  subject: SubjectId;
  params: Record<string, any>;
  labelOffsets: LabelOffsetMap;
  blankMode: boolean;
  labelSize: LabelSize;
  colorMode: FigureColorMode;
  svgMarkup: string;
  taskPrompt: string;
  points?: string;
}

export interface TeacherSessionUser {
  id: string;
  name: string;
  gender?: 'f' | 'm' | 'd' | '';
  role: 'teacher' | 'admin';
}

export interface NawiSessionPayload {
  id: string;
  title: string;
  subjectFilter: SubjectId | 'all';
  activeView: 'hub' | 'figure' | 'solids-lab' | 'algebra-lab' | 'worksheet';
  activeFigureId?: string;
  figureParams?: Record<string, any>;
  labelOffsets?: LabelOffsetMap;
  solidsState?: Record<string, any>;
  algebraState?: Record<string, any>;
  worksheetItems: WorksheetItem[];
  worksheetTitle: string;
  worksheetSubtitle: string;
  worksheetColumns: 1 | 2 | 3;
  updatedAt: number;
  createdAt: number;
  authorId: string;
  authorName: string;
  r2Key?: string;
}

export interface SharedNawiItem {
  code: string;
  title: string;
  kind: 'figure' | 'solids-task' | 'algebra-task' | 'worksheet';
  authorId: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  r2Key?: string;
  summary: string;
  payload: Record<string, any>;
}
