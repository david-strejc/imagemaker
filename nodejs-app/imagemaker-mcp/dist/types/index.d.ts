export interface Image {
    id: string;
    filename: string;
    url: string;
    thumbnailUrl: string | null;
    prompt: string;
    createdAt?: Date;
}
export interface ImageListResponse {
    items: Image[];
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}
export interface GenerateImageResponse {
    success: boolean;
    id: string;
    filename: string;
    url: string;
    thumbnailUrl: string;
    model: string;
    prompt: string;
    aspectRatio: string;
}
export interface UploadImageResponse {
    success: boolean;
    id: string;
    filename: string;
    url: string;
    thumbnailUrl: string;
}
export interface Model {
    id: string;
    name: string;
    provider: string;
    description: string;
}
export interface Style {
    id: string;
    description: string;
}
export type AspectRatio = '1:1' | '4:3' | '3:2' | '16:9' | '9:16' | '2:3' | '3:4' | '4:5' | '5:4' | '21:9';
export type StyleName = 'none' | 'photorealistic' | 'infographic' | 'webdesign' | 'logo' | 'product' | 'portrait' | 'landscape' | 'illustration' | 'digital_art' | 'anime' | 'oil_painting' | 'watercolor' | 'sketch' | '3d_render' | 'cinematic' | 'architecture' | 'fashion' | 'food' | 'abstract';
export type ModelName = 'gemini' | 'replicate';
