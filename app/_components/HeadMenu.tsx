"use client"

import { Menubar } from "primereact/menubar";
import Logout from "./Logout";
import Logo from "./Logo";
import { ReactNode, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Skeleton } from "primereact/skeleton";

export default function HeadMenu() {

    const session = useSession()

    const EndMenu: ReactNode = (
        <div className="flex flex-row align-items-center flex-wrap gap-2">
            <span>{session.status == "authenticated" ? ` Bienvenido: ${session.data?.user.name} ` : <Skeleton className="flex-1" />}  </span>
            {session.status == "authenticated" && <Logout></Logout> }
        </div>
    )
    return (
        <Menubar model={[]} start={Logo({ heigth: 45, width: 100 })} end={  EndMenu} /> 

    )
}
 