export type PieceType =
  | 'essay'
  | 'note'
  | 'poem'
  | 'liturgy'
  | 'photo'
  | 'photo-essay'
  | 'fragment'
  | 'audio'
  | 'video'
  | 'mixed';

export type CompositionFamily =
  | 'image-dominant'
  | 'text-dominant'
  | 'sparse'
  | 'dense'
  | 'horizontal'
  | 'fragmented'
  | 'typographic'
  | 'sequence-led'
  | 'mixed-media'
  | 'fallback';

export interface CompositionPiece {
  id: string;
  slug: string;
  title: string;
  summary: string;
  publishedAt: Date;
  type: PieceType;
  themes: string[];
  mediaCount: number;
  hasDominantMedia: boolean;
  density?: 'sparse' | 'balanced' | 'dense';
  homepageWeight?: number;
}

export interface SupportingPlacement {
  piece: CompositionPiece;
  role: 'anchor' | 'field' | 'fragment' | 'reference';
  scale: 'small' | 'medium' | 'large';
  overlap: 'none' | 'slight' | 'moderate';
}

export interface HomepageComposition {
  seed: number;
  feature: CompositionPiece;
  family: CompositionFamily;
  supporting: SupportingPlacement[];
  texture: 'none' | 'light' | 'medium';
  fallback: boolean;
}
