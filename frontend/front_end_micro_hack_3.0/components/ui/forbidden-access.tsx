import { Button } from "@/components/ui/button"
import { ShieldAlert } from "lucide-react"
import { useRouter } from "next/navigation"

export function ForbiddenAccess() {
    const router = useRouter()

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
            <div className="rounded-full bg-red-100 p-4 dark:bg-red-900/20">
                <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Access Denied
            </h1>
            <p className="mt-4 text-muted-foreground">
                You do not have permission to access this page. Please contact your
                administrator if you believe this is an error.
            </p>
            <div className="mt-8 flex gap-4">
                <Button variant="outline" onClick={() => router.back()}>
                    Go Back
                </Button>
                <Button onClick={() => router.push("/")}>Go Home</Button>
            </div>
        </div>
    )
}
