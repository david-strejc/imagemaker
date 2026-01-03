import type { Image, ImageListResponse, GenerateImageResponse, UploadImageResponse, Model, Style } from '../types/index.js';
export declare const listImages: (page?: number, perPage?: number, search?: string) => Promise<ImageListResponse>;
export declare const getImage: (id: string) => Promise<Image>;
export declare const generateImage: (prompt: string, model?: "gemini" | "replicate", aspectRatio?: string, referenceImage?: string) => Promise<GenerateImageResponse>;
export declare const enhancePrompt: (prompt: string, style?: string) => Promise<string>;
export declare const deleteImage: (filename: string) => Promise<void>;
export declare const uploadImage: (imageData: Buffer, filename: string) => Promise<UploadImageResponse>;
export declare const downloadImage: (imageUrl: string, _unused?: boolean) => Promise<Buffer>;
export declare const listModels: () => Promise<{
    models: Model[];
}>;
export declare const listStyles: () => Promise<{
    styles: Style[];
}>;
