import Image from 'next/image'
import Link from 'next/link';
import logo from '@/public/images/LogoAlfa.png'


type LogoProps = {
    width: number
    heigth: number
}

export default function Logo (props: LogoProps) {
    return <div>
    <Link href="/apps">
        <Image
            className='mx-auto mb-14'
            src={logo}
            alt='logo'
            width={props.width}
            height={props.heigth}
            priority={true}
        ></Image>
    </Link>
    </div>
}
