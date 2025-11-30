import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Zap, BrainCircuit, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <BrainCircuit className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">Taskify</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
          <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">About</Link>
          <Link href="/developer" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Developer</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="flex-grow">
        <section className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32 text-center">
           {heroImage && (
            <div className="absolute inset-0 -z-10 opacity-10">
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
              />
               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
            </div>
          )}
          <div className="max-w-4xl mx-auto">
             <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
              Meet 
              <span className="bg-gradient-to-r from-primary to-primary/50 text-transparent bg-clip-text"> Taskify</span>
              , Your Personal AI Taskmaster
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-muted-foreground">
              Stop juggling tasks. Start achieving goals. Taskify uses AI to intelligently capture, organize, and prioritize your work, so you can focus on what matters.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/signup">Get Started for Free</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">View Demo</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">An Entirely New Way to Get Things Done</h2>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              Taskify isn't just another to-do list. It's an intelligent partner in your productivity.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center border-primary/20">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                  <Zap className="h-8 w-8" />
                </div>
                <CardTitle className="mt-4">Instant Capture</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                 Speak or type your thoughts in natural language. Our AI agent parses it all into perfectly structured tasks.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center border-primary/20">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                  <BrainCircuit className="h-8 w-8" />
                </div>
                <CardTitle className="mt-4">Intelligent Prioritization</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Taskify automatically suggests deadlines and priorities based on context, helping you focus on the right things.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center border-primary/20">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <CardTitle className="mt-4">Seamless Workflow</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your tasks, your data. A beautiful, real-time interface that's secure, private, and always in sync.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Taskify. All rights reserved.</p>
      </footer>
    </div>
  );
}
