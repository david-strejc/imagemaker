export interface Config {
    apiUrl: string;
    authUser: string;
    authPass: string;
    downloadDir: string;
    timeout: number;
}
export declare const config: Config;
export declare const validateConfig: () => void;
