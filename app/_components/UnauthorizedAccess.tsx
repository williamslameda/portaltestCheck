import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { signOut } from 'next-auth/react';

interface UnauthorizedAccessProps {
    userEmail?: string;
    userName?: string;
    provider?: string;
    reason?: string;
}

export const UnauthorizedAccess = ({ 
    userEmail, 
    userName, 
    provider = 'Microsoft',
    reason = 'no registrado'
}: UnauthorizedAccessProps) => {
    
    const handleLogout = async () => {
        await signOut({ callbackUrl: '/' });
    };

    const handleContactAdmin = () => {
        const subject = `Solicitud de acceso - ${userEmail}`;
        const body = `Hola,\n\nSolicito acceso al Portal de Compras.\n\nDatos:\n- Email: ${userEmail}\n- Nombre: ${userName}\n- Proveedor: ${provider}\n\nGracias.`;
        
        window.location.href = `mailto:admin@tuempresa.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    return (
        <div className="min-h-screen flex align-items-center justify-content-center bg-gray-50">
            <div className="w-full max-w-md">
                <Card className="shadow-4">
                    <div className="text-center p-4">
                        {/* Icono de advertencia */}
                        <div className="mb-4">
                            <i className="pi pi-exclamation-triangle text-6xl text-orange-500"></i>
                        </div>

                        {/* Título */}
                        <h2 className="text-2xl font-bold text-gray-800 mb-3">
                            Acceso Restringido
                        </h2>

                        {/* Mensaje principal */}
                        <div className="mb-4">
                            <Message 
                                severity="warn" 
                                text={`Tu cuenta está ${reason} en nuestro sistema`}
                                className="w-full"
                            />
                        </div>

                        {/* Información del usuario */}
                        <div className="bg-gray-100 p-3 border-round mb-4">
                            <div className="text-sm text-gray-600 mb-2">
                                <strong>Usuario autenticado:</strong>
                            </div>
                            <div className="text-sm">
                                <div><strong>Email:</strong> {userEmail}</div>
                                {userName && <div><strong>Nombre:</strong> {userName}</div>}
                                <div><strong>Proveedor:</strong> {provider}</div>
                            </div>
                        </div>

                        {/* Mensaje explicativo */}
                        <p className="text-gray-600 mb-4 text-sm">
                            Aunque tu autenticación con {provider} fue exitosa, 
                            necesitas autorización del administrador para acceder 
                            al Portal de Compras.
                        </p>

                        {/* Botones de acción */}
                        <div className="flex flex-column gap-3">
                            <Button 
                                label="Solicitar Acceso" 
                                icon="pi pi-envelope" 
                                onClick={handleContactAdmin}
                                className="w-full"
                                severity="info"
                            />
                            
                            <Button 
                                label="Cerrar Sesión" 
                                icon="pi pi-sign-out" 
                                onClick={handleLogout}
                                className="w-full"
                                severity="secondary"
                                outlined
                            />
                        </div>

                        {/* Información de contacto */}
                        <div className="mt-4 pt-3 border-top-1 border-gray-200">
                            <p className="text-xs text-gray-500">
                                ¿Necesitas ayuda? Contacta al administrador del sistema
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};