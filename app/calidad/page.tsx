// app/calidad/page.tsx

"use client"
import { Card } from "primereact/card";
import { useRouter } from "next/navigation";

export default function CalidadPage() {
    const router = useRouter();

    const subModules = [
        { name: "Órdenes de Calidad", icon: "pi pi-clipboard", link: "/calidad/ordenes", active: false },
        { name: "Resultados de Análisis", icon: "pi pi-chart-bar", link: "/calidad/analisis", active: false },
        { name: "Revalidaciones", icon: "pi pi-refresh", link: "/calidad/revalidaciones", active: false },
    ];

    return (
        <div className="p-4">
            <h1 className="text-4xl font-bold mb-4">Módulo de Calidad</h1>
            <p className="text-xl text-500 mb-6">Control y aseguramiento de calidad</p>
            
            <div className="grid">
                {subModules.map((module, index) => (
                    <div key={index} className="col-12 md:col-6 lg:col-4 p-2">
                        <Card
                            className={`cursor-pointer hover:shadow-4 ${!module.active ? 'opacity-75' : ''}`}
                            onClick={() => module.active && router.push(module.link)}
                        >
                            <div className="flex flex-column align-items-center text-center p-3">
                                <i className={`${module.icon} text-4xl text-green-500 mb-3`}></i>
                                <h3 className="mb-2">{module.name}</h3>
                                {!module.active && (
                                    <span className="bg-primary text-white px-2 py-1 border-round text-xs">
                                        Próximamente
                                    </span>
                                )}
                            </div>
                        </Card>
                    </div>
                ))}
            </div>
        </div>
    );
}