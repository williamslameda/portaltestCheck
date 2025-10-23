import { redirect, RedirectType } from 'next/navigation'

export default function signOut () {

    const path = process.env.NEXT_PUBLIC_LOGOUT_URL as string
    redirect(path, RedirectType.replace)

}