import { SeidorApplication } from "@/app/models/App"
import { Card } from "primereact/card"
import { Skeleton } from "primereact/skeleton"
import { useEffect, useState } from "react"

type SeidorAppProps = {
    app: string
}

function getSelectedApp(seidorApp: string, apps: SeidorApplication[]) : SeidorApplication | undefined {
    return apps.find((app) => seidorApp == app.group && app.active)
}

export default function SeidorApp (props: SeidorAppProps) {

    const [selectedApp, setSelectedApp] = useState<SeidorApplication | undefined>()
    const [loading, setLoading] = useState(true)

    useEffect( () => {
        fetch('/api/apps').then(response => {
            if(response.ok) {
                return response.json()
            }
            throw Error("Not found")
        })
        .then( (apps) => {
            setSelectedApp(getSelectedApp(props.app, apps))
        } )
        .catch(() => setSelectedApp(undefined))
        
        .finally( () => 
            setLoading(false)
        )
    }, [ props] )
    

  

    const footer = (
        <div className=" w-8 ">
            <a className="p-button flex flex-row align-items-baseline justify-content-around no-underline " 
            href={selectedApp?.link} target="_blank" >Ir a la aplicación <i className="pi pi-arrow-right"></i> </a>
        </div>  
    )

    if(loading) {
        return (
            <Card title={<Skeleton />} className="w-3" footer={<Skeleton className="w-2 border-round " />}>
                 
                        {/* <Skeleton className="mb-1" ></Skeleton>
                        <Skeleton className="mb-1" ></Skeleton>
                        <Skeleton className="mb-1" ></Skeleton> */}
                  
                </Card>
        )
    }

    if(selectedApp) {
        return(
            <Card title={selectedApp.name} className="w-25rem" footer={footer}>
                <p className="p-2">
                    {selectedApp.description}
                </p>
            </Card>
        )
    } else {
        return (<></>)
    }

    
}