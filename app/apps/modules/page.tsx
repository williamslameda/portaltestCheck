"use client"
import { Card } from "primereact/card";
import { useRouter } from "next/navigation";
import { useGetMyPermissionsQuery } from "../../redux/services/endpointsApi";
import { ProgressSpinner } from "primereact/progressspinner";
import { Message } from "primereact/message";

export default function Modules() {
    const router = useRouter();

    // Obtener permisos del usuario
    const { data: userPermissions, isLoading, isError } = useGetMyPermissionsQuery();

    const mainModules = [
        {
            name: "Desarrollo",
            icon: "pi pi-file-edit",
            link: "/desarrollo",
            description: "Precálculos, Fichas Técnicas, Planes de Calidad y Normas",
            color: "text-blue-500",
            permission: () => userPermissions?.desarrollo?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull
        },
        {
            name: "Calidad",
            icon: "pi pi-check-circle",
            link: "/calidad",
            description: "Órdenes de Calidad, Análisis y Revalidaciones",
            color: "text-green-500",
            permission: () => userPermissions?.calidad?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull
        },
        {
            name: "Producción",
            icon: "pi pi-cog",
            link: "/produccion",
            description: "Control Secado, Polvos/Líquidos, Etiquetas y Tarjas",
            color: "text-orange-500",
            permission: () => userPermissions?.produccion?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull
        },
    ];

    // Mostrar spinner mientras carga permisos
    if (isLoading) {
        return (
            <div className="flex justify-center items-center p-8">
                <ProgressSpinner style={{ width: '50px', height: '50px' }} />
                <span className="ml-3">Cargando módulos...</span>
            </div>
        );
    }

    // Mostrar error si falla la carga de permisos
    if (isError) {
        return (
            <div className="p-4">
                <Message
                    severity="error"
                    text="Error al cargar los permisos del usuario"
                    className="w-full"
                />
            </div>
        );
    }

    // Filtrar módulos según permisos
    const visibleModules = mainModules.filter(module => module.permission());

    // Si no tiene acceso a ningún módulo
    if (visibleModules.length === 0) {
        return (
            <div className="p-4">
                <Message
                    severity="warn"
                    text="No tienes permisos para acceder a ningún módulo"
                    className="w-full"
                />
            </div>
        );
    }

    return (
        <div className="grid grid-nogutter">
            {visibleModules.map((module, index) => (
                <div key={index} className="col-12 md:col-4 p-3">
                    <Card
                        className="h-full cursor-pointer hover:shadow-4 transition-all transition-duration-300"
                        onClick={() => router.push(module.link)}
                    >
                        <div className="flex flex-column align-items-center text-center p-4">
                            <i className={`${module.icon} ${module.color} text-6xl mb-4`}></i>
                            <h2 className="text-2xl font-bold mb-2">{module.name}</h2>
                            <p className="text-500">{module.description}</p>
                        </div>
                    </Card>
                </div>
            ))}
        </div>
    );
}