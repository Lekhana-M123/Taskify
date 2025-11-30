import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Github, Linkedin, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DeveloperPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <Avatar className="w-32 h-32 mx-auto mb-4 border-4 border-primary/20">
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">Lekhana M</CardTitle>
          <p className="text-muted-foreground text-lg">Full-Stack Developer & AI Enthusiast</p>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground leading-relaxed mb-8">
            Hello! I'm the creator of Taskify. I am passionate about building beautiful, functional applications that solve real-world problems. This project is a demonstration of combining modern web technologies with the power of generative AI to create a truly smart and intuitive user experience.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" size="icon" asChild>
              <Link href="https://www.linkedin.com/in/lekhana-m-34723b266/" target="_blank" aria-label="LinkedIn">
                <Linkedin className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="icon" asChild>
              <Link
                href="https://github.com/Lekhana-M123"
                target="_blank"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="icon" asChild>
              <Link href="mailto:lekhanalekhu125@gmail.com" aria-label="Email">
                <Mail className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
