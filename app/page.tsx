import SignIn from './_components/SignIn'
import Logo from './_components/Logo'
import { redirect } from 'next/navigation'

export default function Home() {
   redirect('/apps')
 /* return (

      <div className="flex flex-column justify-content-center align-items-center flex-grow-1">
        <Logo heigth={400} width={400}></Logo>
        <SignIn></SignIn>
      </div>
  )*/
}
