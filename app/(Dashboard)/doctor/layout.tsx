
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation"



export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await auth.api.getSession({
        headers: await headers() // you need to pass the headers object.
    })
    if (session?.user.role != 'doctor') {
        redirect('/unauth');
    }
    return (
        <main>
            {children}
        </main>
    )
}