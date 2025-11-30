import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
        <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center">
            <Link href="/" className="flex items-center gap-2">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <span className="text-2xl font-bold text-foreground">Taskify</span>
            </Link>
        </header>
        <main className="flex-grow flex items-center justify-center">
            <div className="w-full max-w-md px-4 py-12">
                {children}
            </div>
        </main>
    </div>
  );
}
