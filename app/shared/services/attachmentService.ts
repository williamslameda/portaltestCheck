export interface UploadProgress {
    fileName: string;
    progress: number;
    completed: number;
    total: number;
}

export interface UploadResult {
    attachmentId: number;
    s3Key: string;
    originalFileName: string;
    fileSize: number;
    success: boolean;
    temporaryId?: string; 
}

export interface BatchUploadResult {
    successfulUploads: UploadResult[];
    failedUploads: { fileName: string; error: string; }[];
    totalUploaded: number;
    totalFailed: number;
}

export interface AttachmentConfig {
    maxFiles?: number;
    maxFileSize?: number; 
    acceptedTypes?: string[];
}

export interface UserContext {
    token?: string;
}

export interface TempUploadSession {
    sessionId: string;
    attachmentIds: number[];
    createdAt: Date;
}

class AttachmentService {
    private baseUrl: string;

    constructor(baseUrl = '/api/portalAlfa/api/v1') {
        this.baseUrl = baseUrl;
    }

    private getAuthHeaders(token?: string): Record<string, string> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json'
        };

        const authToken = token || localStorage.getItem('token');
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        return headers;
    }

    generateTempSessionId(): string {
        return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    async uploadToTempFolder(
        file: File,
        sessionId: string,
         documentTypeId: number,
        onProgress?: (progress: number) => void
    ): Promise<UploadResult> {
        try {
            onProgress?.(10);

            const generateResponse = await fetch(`${this.baseUrl}/attachments/generate-temp-upload-url`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({
                    fileName: file.name,
                    contentType: file.type,
                    sessionId,
                    documentTypeId,
                    description: `Archivo temporal - Sesión: ${sessionId}`
                })
            });
            
            if (!generateResponse.ok) {
                const error = await generateResponse.json().catch(() => ({}));
                throw new Error(error.detail || `Error generando URL temporal: ${generateResponse.status}`);
            }

            const { uploadUrl, attachmentId, temporaryId } = await generateResponse.json();
            onProgress?.(30);
            
            const formData = new FormData();
            formData.append('file', file);

            const uploadResponse = await fetch(uploadUrl, {
                method: 'PUT',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (!uploadResponse.ok) {
                throw new Error(`Error subiendo a S3 temporal: ${uploadResponse.status} ${uploadResponse.statusText}`);
            }

            onProgress?.(80);

            const confirmResponse = await fetch(`${this.baseUrl}/attachments/${attachmentId}/confirm-temp`, {
                method: 'POST',
                headers: this.getAuthHeaders()
            });

            if (!confirmResponse.ok) {
                const error = await confirmResponse.json().catch(() => ({}));
                throw new Error(error.detail || `Error confirmando subida temporal: ${confirmResponse.status}`);
            }

            const confirmResult = await confirmResponse.json();
            onProgress?.(100);

            return {
                attachmentId: confirmResult.attachmentId,
                s3Key: confirmResult.s3Key,
                originalFileName: confirmResult.originalFileName,
                fileSize: confirmResult.fileSize,
                success: confirmResult.success,
                temporaryId
            };

        } catch (error) {
            onProgress?.(0);
            throw error;
        }
    }

    async uploadMultipleToTempFolder(
        files: File[],
        sessionId: string,
        documentTypeId: number,
        onProgress?: (progress: UploadProgress) => void
    ): Promise<BatchUploadResult> {
        const successfulUploads: UploadResult[] = [];
        const failedUploads: { fileName: string; error: string; }[] = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            try {
                const result = await this.uploadToTempFolder(
                    file,
                    sessionId,
                    documentTypeId,
                    (progress: any) => onProgress?.({
                        fileName: file.name,
                        progress,
                        completed: i,
                        total: files.length
                    })
                );
                
                successfulUploads.push(result);
                onProgress?.({
                    fileName: file.name,
                    progress: 100,
                    completed: i + 1,
                    total: files.length
                });
                
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
                failedUploads.push({
                    fileName: file.name,
                    error: errorMessage
                });
                onProgress?.({
                    fileName: file.name,
                    progress: 0,
                    completed: i + 1,
                    total: files.length
                });
            }
        }

        return {
            successfulUploads,
            failedUploads,
            totalUploaded: successfulUploads.length,
            totalFailed: failedUploads.length
        };
    }

    async moveTempFilesToDocument(
        attachmentIds: number[],
        docEntry: number,
        documentTypeId: number
    ): Promise<{
        movedSuccessfully: number[];
        failedToMove: { attachmentId: number; error: string; }[];
    }> {
        try {
            const response = await fetch(`${this.baseUrl}/attachments/move-temp-to-document`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({
                    attachmentIds,
                    docEntry,
                    documentTypeId
                })
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.detail || `Error moviendo archivos: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    async cleanupTempFiles(sessionId: string): Promise<void> {
        try {
            await fetch(`${this.baseUrl}/attachments/cleanup-temp/${sessionId}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders()
            });
        } catch (error) {
            console.warn('Error limpiando archivos temporales:', error);
        }
    }

    async uploadSingleFile(
        file: File,
        docEntry: number,
        documentTypeId: number,
        onProgress?: (progress: number) => void
    ): Promise<UploadResult> {
        try {
            onProgress?.(10);

            const generateResponse = await fetch(`${this.baseUrl}/attachments/generate-upload-url`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({
                    fileName: file.name,
                    contentType: file.type,
                    docEntry,
                    documentTypeId,
                    description: `Anexo para documento ${docEntry}`
                })
            });
            
            if (!generateResponse.ok) {
                const error = await generateResponse.json().catch(() => ({}));
                throw new Error(error.detail || `Error generando URL: ${generateResponse.status}`);
            }

            const { uploadUrl, attachmentId } = await generateResponse.json();
            onProgress?.(30);
            
            const formData = new FormData();
            formData.append('file', file);

            const uploadResponse = await fetch(uploadUrl, {
                method: 'PUT',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (!uploadResponse.ok) {
                throw new Error(`Error subiendo a S3: ${uploadResponse.status} ${uploadResponse.statusText}`);
            }

            onProgress?.(80);

            const confirmResponse = await fetch(`${this.baseUrl}/attachments/${attachmentId}/confirm`, {
                method: 'POST',
                headers: this.getAuthHeaders()
            });

            if (!confirmResponse.ok) {
                const error = await confirmResponse.json().catch(() => ({}));
                throw new Error(error.detail || `Error confirmando subida: ${confirmResponse.status}`);
            }

            const confirmResult = await confirmResponse.json();
            onProgress?.(100);

            return {
                attachmentId: confirmResult.attachmentId,
                s3Key: confirmResult.s3Key,
                originalFileName: confirmResult.originalFileName,
                fileSize: confirmResult.fileSize,
                success: confirmResult.success
            };

        } catch (error) {
            onProgress?.(0);
            throw error;
        }
    }

    async uploadMultipleFiles(
        files: File[],
        docEntry: number,
        documentTypeId: number,
        onProgress?: (progress: UploadProgress) => void
    ): Promise<BatchUploadResult> {
        const successfulUploads: UploadResult[] = [];
        const failedUploads: { fileName: string; error: string; }[] = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            try {
                const result = await this.uploadSingleFile(
                    file,
                    docEntry,
                    documentTypeId,                    
                    (progress) => onProgress?.({
                        fileName: file.name,
                        progress,
                        completed: i,
                        total: files.length
                    })
                );
                
                successfulUploads.push(result);
                onProgress?.({
                    fileName: file.name,
                    progress: 100,
                    completed: i + 1,
                    total: files.length
                });
                
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
                failedUploads.push({
                    fileName: file.name,
                    error: errorMessage
                });
                onProgress?.({
                    fileName: file.name,
                    progress: 0,
                    completed: i + 1,
                    total: files.length
                });
            }
        }

        return {
            successfulUploads,
            failedUploads,
            totalUploaded: successfulUploads.length,
            totalFailed: failedUploads.length
        };
    }

    async getAttachmentsByDocument(
        docEntry: number,
        documentTypeId: number,
        userContext?: UserContext
    ): Promise<any[]> {
        const response = await fetch(
            `${this.baseUrl}/attachments?docEntry=${docEntry}&documentTypeId=${documentTypeId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${userContext?.token || localStorage.getItem('token')}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Error obteniendo attachments: ${response.status}`);
        }

        return await response.json();
    }

    async deleteAttachment(attachmentId: number, userContext?: UserContext): Promise<void> {
        const response = await fetch(`${this.baseUrl}/attachments/${attachmentId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${userContext?.token || localStorage.getItem('token')}`
            }
        });

        if (!response.ok) {
            throw new Error(`Error eliminando attachment: ${response.status}`);
        }
    }

    validateFiles(files: File[], config: AttachmentConfig): {
        valid: File[];
        invalid: { file: File; reason: string; }[];
    } {
        const { maxFiles = 10, maxFileSize = 10 * 1024 * 1024, acceptedTypes = ["*"] } = config;
        const valid: File[] = [];
        const invalid: { file: File; reason: string; }[] = [];

        if (files.length > maxFiles) {
            files.forEach(file => invalid.push({
                file,
                reason: `Excede el límite de ${maxFiles} archivos`
            }));
            return { valid, invalid };
        }

        for (const file of files) {
            if (file.size > maxFileSize) {
                invalid.push({
                    file,
                    reason: `Archivo muy grande (${this.formatFileSize(file.size)}). Máximo: ${this.formatFileSize(maxFileSize)}`
                });
                continue;
            }

            if (!this.isValidFileType(file, acceptedTypes)) {
                invalid.push({
                    file,
                    reason: `Tipo de archivo no permitido: ${file.type || 'desconocido'}`
                });
                continue;
            }

            valid.push(file);
        }

        return { valid, invalid };
    }

    private isValidFileType(file: File, acceptedTypes: string[]): boolean {
        if (acceptedTypes.includes("*")) return true;

        return acceptedTypes.some(type => {
            if (type.startsWith('.')) {
                return file.name.toLowerCase().endsWith(type.toLowerCase());
            }
            if (type.includes('*')) {
                const baseType = type.split('/')[0];
                return file.type.startsWith(baseType);
            }
            return file.type === type;
        });
    }

    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

export const attachmentService = new AttachmentService();

export const useAttachmentService = (userContext: UserContext) => {
    const uploadFiles = async (
        files: File[],
        docEntry: number,
        documentTypeId: number,
        onProgress?: (progress: UploadProgress) => void
    ) => {
        return attachmentService.uploadMultipleFiles(files, docEntry, documentTypeId, onProgress);
    };

    const uploadToTempFolder = async (
        files: File[],
        sessionId: string,
         documentTypeId: number,
        onProgress?: (progress: UploadProgress) => void
    ) => {
        return attachmentService.uploadMultipleToTempFolder(files, sessionId, documentTypeId, onProgress);
    };

    const moveTempToDocument = async (
        attachmentIds: number[],
        docEntry: number,
        documentTypeId: number
    ) => {
        return attachmentService.moveTempFilesToDocument(attachmentIds, docEntry, documentTypeId);
    };

    const getAttachments = async (docEntry: number, documentTypeId: number) => {
        return attachmentService.getAttachmentsByDocument(docEntry, documentTypeId, userContext);
    };

    const deleteAttachment = async (attachmentId: number) => {
        return attachmentService.deleteAttachment(attachmentId, userContext);
    };

    const cleanupTemp = async (sessionId: string) => {
        return attachmentService.cleanupTempFiles(sessionId);
    };

    return {
        uploadFiles,
        uploadToTempFolder,
        moveTempToDocument,
        getAttachments,
        deleteAttachment,
        cleanupTemp,
        generateTempSessionId: attachmentService.generateTempSessionId.bind(attachmentService),
        validateFiles: attachmentService.validateFiles.bind(attachmentService),
        formatFileSize: attachmentService.formatFileSize.bind(attachmentService)
    };
};