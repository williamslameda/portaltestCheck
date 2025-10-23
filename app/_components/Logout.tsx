"use client"

import { signOut } from "next-auth/react";
import { addLocale, locale } from "primereact/api";
import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";


export default function Logout () {

    const handleSignOut = () => {
        confirmDialog({
            message: "¿Está seguro que desea cerrar sesión?",
            header: "Cierre de sesión",
            icon: 'pi pi-exclamation-triangle',
            accept: signOutUser
        })
    }

    const signOutUser = async () => {
        console.log("Signing out...")
        console.log("Redirecting to logout URL:", process.env.NEXT_PUBLIC_LOGOUT_URL);
        await signOut({
            callbackUrl: "/signout"
        })
    }

    return (
        <>
            <Button type="button"  onClick={handleSignOut} ><i className="pi pi-sign-out"></i></Button>
            <ConfirmDialog></ConfirmDialog>
        </>
    )
}