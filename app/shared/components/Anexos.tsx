import { FileUpload, FileUploadSelectEvent } from "primereact/fileupload";
import { Toast } from "primereact/toast";
import { useState, useRef, useCallback, useEffect, useMemo, useLayoutEffect } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Chip } from "primereact/chip";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressBar } from "primereact/progressbar";
import { Dialog } from "primereact/dialog";
import { attachmentService, AttachmentConfig, UserContext, UploadProgress } from "../services/attachmentService";

interface FileData {
    id: string;
    file: File;
    name: string;
    size: number;
    type: string;
    status: 'pending' | 'uploading' | 'uploaded' | 'failed';
    attachmentId?: number;
    error?: string;
    progress?: number;
}

interface AnexosProps {
    onFilesUploaded?: (attachmentIds: number[]) => void;
    onUploadStatusChange?: (isUploading: boolean, hasFiles: boolean) => void;
    documentTypeId: number; 
    config?: AttachmentConfig;
    disabled?: boolean;
    title?: string;
    showValidationInfo?: boolean;
    cardClassName?: string;
    tableClassName?: string;
    allowDuplicates?: boolean;
    autoValidate?: boolean;
    initialFiles?: File[];
      onFilesSelected?: (files: File[]) => void;
       resetTrigger?: number;
}

export default function Anexos({
    onFilesUploaded,
    onUploadStatusChange,
    documentTypeId, 
    config = {
        maxFiles: 10,
        maxFileSize: 10 * 1024 * 1024, 
        acceptedTypes: ["*"]
    },
    disabled = false,
    title = "Anexos del Documento",
    showValidationInfo = true,
    cardClassName = "",
    tableClassName = "",
    allowDuplicates = false,
    autoValidate = true,
    initialFiles = [],
    onFilesSelected,
     resetTrigger = 0,
}: AnexosProps) {
    const toast = useRef<Toast>(null);
    const fileUploadRef = useRef<FileUpload>(null);
    const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);
    const [sessionId] = useState(() => attachmentService.generateTempSessionId()); // NUEVO
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState({
        show: false,
        currentFile: '',
        progress: 0,
        completed: 0,
        total: 0
    });

    const { maxFiles = 10, maxFileSize = 10 * 1024 * 1024, acceptedTypes = ["*"] } = config;

    const currentFiles = useMemo(() => {
        return selectedFiles.map(f => f.file);
    }, [selectedFiles]);

    useEffect(() => {
        if (resetTrigger > 0) {
            // Limpiar archivos temporales del servidor
            if (sessionId) {
                attachmentService.cleanupTempFiles(sessionId).catch(error => {
                    console.warn('Error limpiando archivos temporales:', error);
                });
            }
            
            // Limpiar estado local
            setSelectedFiles([]);
            setIsUploading(false);
            setUploadProgress({
                show: false,
                currentFile: '',
                progress: 0,
                completed: 0,
                total: 0
            });
            
            // Notificar al padre
            onFilesSelected?.([]);
            onFilesUploaded?.([]);
            onUploadStatusChange?.(false, false);
            
        }
    }, [resetTrigger, sessionId, onFilesSelected, onFilesUploaded, onUploadStatusChange]);

    
    useEffect(() => {
        if (initialFiles.length > 0) {
            const mappedFiles = initialFiles.map((file, index) => ({
                id: `initial-${Date.now()}-${index}`,
                file,
                name: file.name,
                size: file.size,
                type: file.type,
                status: 'uploaded' as const,
                attachmentId: undefined
            }));
            setSelectedFiles(mappedFiles);
        }
    }, [initialFiles]);

    useLayoutEffect(() => {
        const uploadedIds = selectedFiles
            .filter(f => f.status === 'uploaded' && f.attachmentId)
            .map(f => f.attachmentId!);

        if (uploadedIds.length > 0) {
            onFilesUploaded?.(uploadedIds);
        }
        onUploadStatusChange?.(isUploading, selectedFiles.length > 0);
    }, [selectedFiles, isUploading, onFilesUploaded, onUploadStatusChange]);

   const uploadFilesToTemp = useCallback(async (files: FileData[]) => {
        if (files.length === 0) return;

        setIsUploading(true);
        setUploadProgress({
            show: true,
            currentFile: '',
            progress: 0,
            completed: 0,
            total: files.length
        });

        const filesToUpload = files.map(f => f.file);
        
        try {
            const result = await attachmentService.uploadMultipleToTempFolder(
                filesToUpload,
                sessionId,
                documentTypeId,
                (progress: UploadProgress) => {
                    setUploadProgress({
                        show: true,
                        currentFile: progress.fileName,
                        progress: progress.progress,
                        completed: progress.completed,
                        total: progress.total
                    });

                    setSelectedFiles(prev => prev.map(file => 
                        file.name === progress.fileName 
                            ? { ...file, status: 'uploading' as const, progress: progress.progress }
                            : file
                    ));
                }
            );

            result.successfulUploads.forEach(upload => {
                setSelectedFiles(prev => prev.map(file => 
                    file.name === upload.originalFileName
                        ? { 
                            ...file, 
                            status: 'uploaded' as const, 
                            attachmentId: upload.attachmentId,
                            progress: 100
                        }
                        : file
                ));
            });

            result.failedUploads.forEach(failed => {
                setSelectedFiles(prev => prev.map(file => 
                    file.name === failed.fileName
                        ? { 
                            ...file, 
                            status: 'failed' as const, 
                            error: failed.error,
                            progress: 0
                        }
                        : file
                ));
            });

            if (result.totalUploaded > 0) {
                 const uploadedIds = result.successfulUploads.map(upload => upload.attachmentId);
    
                queueMicrotask(() => {
                    onFilesUploaded?.(uploadedIds);
                });
                
                toast.current?.show({
                    severity: 'success',
                    summary: 'Archivos cargados',
                    detail: `${result.totalUploaded} archivo(s) cargado(s) correctamente`,
                    life: 3000
                });
            }

            if (result.totalFailed > 0) {
                toast.current?.show({
                    severity: 'error',
                    summary: 'Algunos archivos fallaron',
                    detail: `${result.totalFailed} archivo(s) no se pudieron cargar`,
                    life: 5000
                });
            }

        } catch (error) {
            console.error('Error durante la carga de archivos:', error);

            setSelectedFiles(prev => prev.map(file => 
                file.status === 'uploading' || file.status === 'pending'
                    ? { 
                        ...file, 
                        status: 'failed' as const, 
                        error: 'Error de conexión o servidor',
                        progress: 0
                    }
                    : file
            ));

            let errorMessage = 'Error durante la carga';
            let errorDetail = 'Por favor, inténtalo de nuevo';

            if (error instanceof Error) {
                if (error.name === 'NetworkError' || error.message.includes('fetch') || error.message.includes('network')) {
                    errorMessage = 'Error de conexión';
                    errorDetail = 'Verifica tu conexión a internet e inténtalo de nuevo';
                }
                else if (error.message.includes('timeout') || error.name === 'TimeoutError') {
                    errorMessage = 'Tiempo de espera agotado';
                    errorDetail = 'La carga tardó demasiado. Verifica tu conexión o inténtalo más tarde';
                }
                else if (error.message.includes('size') || error.message.includes('large') || error.message.includes('413')) {
                    errorMessage = 'Archivos demasiado grandes';
                    errorDetail = 'Uno o más archivos exceden el tamaño máximo permitido';
                }
                else if (error.message.includes('format') || error.message.includes('type') || error.message.includes('415')) {
                    errorMessage = 'Formato no válido';
                    errorDetail = 'Algunos archivos no tienen un formato permitido';
                }
                else if (error.message.includes('401') || error.message.includes('unauthorized')) {
                    errorMessage = 'Sesión expirada';
                    errorDetail = 'Por favor, inicia sesión nuevamente';
                }
                else if (error.message.includes('403') || error.message.includes('forbidden')) {
                    errorMessage = 'Sin permisos';
                    errorDetail = 'No tienes permisos para cargar archivos';
                }
                else if (error.message.includes('500') || error.message.includes('502') || error.message.includes('503')) {
                    errorMessage = 'Error del servidor';
                    errorDetail = 'Problema temporal del servidor. Inténtalo en unos momentos';
                }
                else if (error.message.includes('quota') || error.message.includes('limit') || error.message.includes('429')) {
                    errorMessage = 'Límite excedido';
                    errorDetail = 'Has alcanzado el límite de archivos permitidos';
                }
                else if (error.message) {
                    errorMessage = 'Error en la carga';
                    errorDetail = error.message;
                }
            }

            toast.current?.show({
                severity: 'error',
                summary: errorMessage,
                detail: errorDetail,
                life: 6000
            });
        } finally {
            setIsUploading(false);
            setTimeout(() => {
                setUploadProgress(prev => ({ ...prev, show: false }));
            }, 2000);
        }
    }, [sessionId, documentTypeId, onFilesUploaded]);

    const handleFileSelect = useCallback(async (e: FileUploadSelectEvent) => {
        const files = Array.from(e.files) as File[];
        
        if (files.length === 0) return;

        if (selectedFiles.length + files.length > maxFiles) {
            toast.current?.show({
                severity: 'warn',
                summary: 'Límite excedido',
                detail: `Solo se pueden seleccionar máximo ${maxFiles} archivos en total`,
                life: 5000
            });
            return;
        }

        const newFiles: FileData[] = [];
        const errors: string[] = [];

        if (autoValidate) {
            const validation = attachmentService.validateFiles(files, config);
            
            validation.valid.forEach(file => {
                if (!allowDuplicates) {
                    const exists = selectedFiles.some(f => 
                        f.name === file.name && f.size === file.size
                    );
                    
                    if (exists) {
                        errors.push(`${file.name} ya está seleccionado`);
                        return;
                    }
                }

                newFiles.push({
                    id: `${Date.now()}-${Math.random()}`,
                    file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    status: 'pending',
                    progress: 0
                });
            });

            validation.invalid.forEach(({ file, reason }) => {
                errors.push(`${file.name}: ${reason}`);
            });
        } else {
            files.forEach(file => {
                newFiles.push({
                    id: `${Date.now()}-${Math.random()}`,
                    file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    status: 'pending',
                    progress: 0
                });
            });
        }

        if (errors.length > 0) {
            toast.current?.show({
                severity: 'error',
                summary: 'Archivos rechazados',
                detail: errors.join('\n'),
                life: 6000
            });
        }

        if (newFiles.length > 0) {
            const updatedFiles = [...selectedFiles, ...newFiles];
            setSelectedFiles(updatedFiles);
            onFilesSelected?.(updatedFiles.map(f => f.file));
            
            if (fileUploadRef.current) {
                fileUploadRef.current.clear();
            }

            await uploadFilesToTemp(newFiles);

             
        }
    }, [selectedFiles, maxFiles, config, allowDuplicates, autoValidate, sessionId, documentTypeId]);

    const removeFile = useCallback(async (id: string) => {
        const fileToRemove = selectedFiles.find(f => f.id === id);
        
        if (fileToRemove?.attachmentId) {
            try {
                await attachmentService.deleteAttachment(fileToRemove.attachmentId);
            } catch (error) {
                console.warn('Error eliminando attachment temporal:', error);
            }
        }

        const updatedFiles = selectedFiles.filter(f => f.id !== id);
            setSelectedFiles(updatedFiles);
            onFilesSelected?.(updatedFiles.map(f => f.file));

            const uploadedIds = updatedFiles
                .filter(f => f.status === 'uploaded' && f.attachmentId)
                .map(f => f.attachmentId!);
            onFilesUploaded?.(uploadedIds);

            toast.current?.show({
                severity: 'info',
                summary: 'Archivo eliminado',
                detail: 'Archivo removido de la selección',
                life: 2000
            });
        }, [selectedFiles]);

    const clearAllFiles = useCallback(async () => {
        try {
            await attachmentService.cleanupTempFiles(sessionId);
        } catch (error) {
            console.warn('Error limpiando archivos temporales:', error);
        }

        setSelectedFiles([]);
        onFilesSelected?.([]);
        onFilesUploaded?.([]);
        toast.current?.show({
            severity: 'info',
            summary: 'Archivos eliminados',
            detail: 'Todos los archivos han sido removidos',
            life: 2000
        });
    }, [sessionId]);

    const retryFailedFile = useCallback(async (id: string) => {
        const fileToRetry = selectedFiles.find(f => f.id === id);
        if (!fileToRetry || fileToRetry.status !== 'failed') return;

        setSelectedFiles(prev => prev.map(file => 
            file.id === id 
                ? { ...file, status: 'pending' as const, error: undefined, progress: 0 }
                : file
        ));

        await uploadFilesToTemp([fileToRetry]);
    }, [selectedFiles, uploadFilesToTemp]);

    const getUploadedAttachmentIds = useCallback(() => {
        return selectedFiles
            .filter(f => f.status === 'uploaded' && f.attachmentId)
            .map(f => f.attachmentId!);
    }, [selectedFiles]);

    const cleanupTempFiles = useCallback(async () => {
        try {
            await attachmentService.cleanupTempFiles(sessionId);
        } catch (error) {
            console.warn('Error limpiando archivos temporales:', error);
        }
    }, [sessionId]);

    const sizeBodyTemplate = (rowData: FileData) => {
        return attachmentService.formatFileSize(rowData.size);
    };

    const typeBodyTemplate = (rowData: FileData) => {
        return (
            <Chip 
                label={rowData.type || 'Desconocido'} 
                className="p-chip-sm"
                style={{ backgroundColor: '#e3f2fd', color: '#1976d2' }}
            />
        );
    };

    const statusBodyTemplate = (rowData: FileData) => {
        switch (rowData.status) {
            case 'pending':
                return <Chip label="Pendiente" className="p-chip-sm" style={{ backgroundColor: '#fff3e0', color: '#f57c00' }} />;
            case 'uploading':
                return (
                    <div className="flex align-items-center gap-2">
                        <Chip label="Subiendo" className="p-chip-sm" style={{ backgroundColor: '#e8f5e8', color: '#2e7d32' }} />
                        <ProgressBar value={rowData.progress || 0} style={{ width: '60px', height: '6px' }} showValue={false} />
                    </div>
                );
            case 'uploaded':
                return <Chip label="Cargado" className="p-chip-sm" style={{ backgroundColor: '#e8f5e8', color: '#2e7d32' }} />;
            case 'failed':
                return (
                    <div className="flex align-items-center gap-2">
                        <Chip label="Error" className="p-chip-sm" style={{ backgroundColor: '#ffebee', color: '#c62828' }} />
                        <Button
                            icon="pi pi-refresh"
                            className="p-button-rounded p-button-text p-button-sm"
                            onClick={() => retryFailedFile(rowData.id)}
                            tooltip="Reintentar"
                            tooltipOptions={{ position: 'top' }}
                            disabled={disabled || isUploading}
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    const actionBodyTemplate = (rowData: FileData) => {
        return (
            <Button
                icon="pi pi-times"
                className="p-button-rounded p-button-text p-button-danger p-button-sm"
                onClick={() => removeFile(rowData.id)}
                tooltip="Eliminar archivo"
                tooltipOptions={{ position: 'top' }}
                disabled={disabled || rowData.status === 'uploading'}
            />
        );
    };

    const errorBodyTemplate = (rowData: FileData) => {
        if (rowData.status === 'failed' && rowData.error) {
            return (
                <small className="text-red-500" title={rowData.error}>
                    {rowData.error.length > 30 ? `${rowData.error.substring(0, 30)}...` : rowData.error}
                </small>
            );
        }
        return null;
    };

    return (
        <div className="anexos-oc-container">
            <Toast ref={toast} />
            
            <Card 
                title={
                    <div className="flex justify-content-between align-items-center">
                        <span>{title}</span>
                        <div className="flex align-items-center gap-2">
                            {isUploading && (
                                <div className="flex align-items-center gap-2">
                                    <i className="pi pi-spin pi-spinner text-primary"></i>
                                    <span className="text-sm text-primary">Cargando...</span>
                                </div>
                            )}
                            {selectedFiles.length > 0 && (
                                <div className="flex gap-2">
                                    <Chip 
                                        label={`${selectedFiles.filter(f => f.status === 'uploaded').length}/${selectedFiles.length} cargados`} 
                                        className="p-chip-sm" 
                                        style={{ backgroundColor: '#e3f2fd', color: '#1976d2' }}
                                    />
                                    <Button
                                        icon="pi pi-trash"
                                        label="Limpiar todo"
                                        className="p-button-outlined p-button-danger p-button-sm"
                                        onClick={clearAllFiles}
                                        size="small"
                                        disabled={disabled || isUploading}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                }
                className={cardClassName}
            >
                <div className="mb-3">
                    <FileUpload
                        ref={fileUploadRef}
                        mode="basic"
                        name="files[]"
                        multiple
                        accept={acceptedTypes.join(',')}
                        maxFileSize={maxFileSize}
                        onSelect={handleFileSelect}
                        disabled={disabled || selectedFiles.length >= maxFiles || isUploading}
                        chooseLabel={
                            disabled 
                                ? "Deshabilitado"
                                : isUploading
                                    ? "Cargando..."
                                    : selectedFiles.length >= maxFiles 
                                        ? "Límite alcanzado" 
                                        : "Seleccionar Archivos"
                        }
                        className="w-full"
                        chooseOptions={{
                            icon: isUploading 
                                ? 'pi pi-spin pi-spinner' 
                                : selectedFiles.length >= maxFiles 
                                    ? 'pi pi-ban' 
                                    : 'pi pi-fw pi-file',
                            iconOnly: false,
                            className: `w-full ${
                                disabled 
                                    ? 'p-button-secondary' 
                                    : isUploading
                                        ? 'p-button-info'
                                        : selectedFiles.length >= maxFiles 
                                            ? 'p-button-danger' 
                                            : 'p-button-outlined'
                            }`
                        }}
                    />
                    
                    {showValidationInfo && (
                        <div className="mt-2 text-sm text-color-secondary">
                            <div>
                                <strong>Límites:</strong> Máximo {maxFiles} archivos • {attachmentService.formatFileSize(maxFileSize)} por archivo
                            </div>
                            <div>
                                <strong>Tipos permitidos:</strong> {acceptedTypes.join(', ')}
                            </div>
                            <div className="text-orange-600 mt-1">
                                <strong>Nota:</strong> Los archivos se cargan automáticamente al seleccionarlos
                            </div>
                        </div>
                    )}
                </div>

                {selectedFiles.length > 0 && (
                    <div className="selected-files-section">
                        <DataTable 
                            value={selectedFiles} 
                            responsiveLayout="scroll"
                            size="small"
                            stripedRows
                            className={`p-datatable-sm ${tableClassName}`}
                        >
                            <Column 
                                field="name" 
                                header="Nombre del Archivo" 
                                style={{ width: '30%' }}
                                className="font-medium"
                            />
                            <Column 
                                field="size" 
                                header="Tamaño" 
                                body={sizeBodyTemplate}
                                style={{ width: '12%' }}
                            />
                            <Column 
                                field="type" 
                                header="Tipo" 
                                body={typeBodyTemplate}
                                style={{ width: '15%' }}
                            />
                            <Column 
                                field="status" 
                                header="Estado" 
                                body={statusBodyTemplate}
                                style={{ width: '20%' }}
                            />
                            <Column 
                                header="Error" 
                                body={errorBodyTemplate}
                                style={{ width: '13%' }}
                            />
                            <Column 
                                header="Acciones" 
                                body={actionBodyTemplate}
                                style={{ width: '10%' }}
                                className="text-center"
                            />
                        </DataTable>
                    </div>
                )}

                {selectedFiles.length === 0 && (
                    <div className="text-center p-4 text-color-secondary">
                        <i className="pi pi-cloud-upload text-4xl mb-3"></i>
                        <p>No hay archivos seleccionados</p>
                        <p className="text-sm">Los archivos se cargarán automáticamente al seleccionarlos</p>
                    </div>
                )}
            </Card>

            <Dialog
                header="Cargando Archivos"
                visible={uploadProgress.show}
                closable={false}
                modal
                onHide={() => {}}
                style={{ width: '400px' }}
            >
                <div className="text-center">
                    <div className="mb-3">
                        <i className="pi pi-cloud-upload text-4xl text-primary mb-2"></i>
                        <h6>Cargando archivos a almacenamiento temporal...</h6>
                    </div>
                    
                    <div className="mb-3">
                        <p className="text-sm text-color-secondary mb-1">
                            Archivo actual: <strong>{uploadProgress.currentFile}</strong>
                        </p>
                        <ProgressBar 
                            value={uploadProgress.progress} 
                            className="mb-2"
                            style={{ height: '8px' }}
                        />
                    </div>
                    
                    <div className="text-sm text-color-secondary">
                        Completados: {uploadProgress.completed} de {uploadProgress.total}
                    </div>
                    
                    <div className="mt-3">
                        <ProgressBar 
                            value={uploadProgress.total > 0 ? (uploadProgress.completed / uploadProgress.total) * 100 : 0}
                            className="mb-1"
                            style={{ height: '6px' }}
                            showValue={false}
                        />
                        <div className="text-xs text-color-secondary">
                            Progreso general
                        </div>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}