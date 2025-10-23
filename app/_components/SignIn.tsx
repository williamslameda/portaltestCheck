"use client"
import { Button } from 'primereact/button'
import { signIn, useSession } from 'next-auth/react'
import { Skeleton } from 'primereact/skeleton';
import { useRouter } from 'next/navigation';

export default function SignIn() {

    const session = useSession();
    const router = useRouter();

    const handleSignInCognito = () => {
        signIn('cognito', {
            callbackUrl: '/apps'
        })
    }

    const handleSignInMicrosoft = () => {
        signIn('azure-ad', {
            callbackUrl: '/apps'
        })
    }

    const handleContinue = () => {
        router.push('/apps')
    }

    return (
        <>
        {session.status == 'unauthenticated' && (
            <div className="flex flex-column gap-2">
                <Button 
                    type='button' 
                    className='p-4 py-2 px-4 rounded mt-4 mb-2' 
                    label='Iniciar con Email' 
                    onClick={handleSignInCognito}
                    icon={<i className='pi pi-envelope px-2'></i>}
                />
                <Button 
                    type='button' 
                    className='p-4 py-2 px-4 rounded mb-4' 
                    label='Iniciar con Microsoft' 
                    onClick={handleSignInMicrosoft}
                    icon={<i className='pi pi-microsoft px-2'></i>}
                    severity="secondary"
                />
            </div>
        )}
         {session.status == 'loading' && <Skeleton className='p-4 py-2 px-4 w-7 rounded mt-4 mb-4 h-3rem' />}
         {session.status == 'authenticated' && <Button type='button' className=' p-4 py-2 px-4 rounded mt-4 mb-4' label={`Continuar como: ${session.data?.user.name}`} onClick={handleContinue}
         icon={<i className='pi pi-sign-in px-2'></i>}></Button>}
        </>
    )
}