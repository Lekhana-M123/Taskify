import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Lightbulb, BarChart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          About Taskify
        </h1>
        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
          Our mission is to empower individuals and teams to achieve peak productivity through intelligent, intuitive, and beautiful software.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <Card>
          <CardHeader>
            <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full w-fit">
              <Target className="h-8 w-8" />
            </div>
            <CardTitle className="mt-4">Our Mission</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              To provide a seamless and powerful task management experience that leverages AI to reduce complexity and help you focus on what truly matters.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="mx-auto bg-accent/10 text-accent p-3 rounded-full w-fit">
              <Lightbulb className="h-8 w-8" />
            </div>
            <CardTitle className="mt-4">Our Vision</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              We envision a world where technology works as a true partner, anticipating needs and clearing the path for creativity and accomplishment.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="mx-auto bg-secondary-foreground/10 text-secondary-foreground p-3 rounded-full w-fit">
              <BarChart className="h-8 w-8" />
            </div>
            <CardTitle className="mt-4">Our Principles</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              We are committed to user-centric design, data privacy, and building a product that is both powerful and a joy to use every day.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-20 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">The Story of Taskify</h2>
        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <p>
            Taskify was born from a simple idea: what if your to-do list could do more than just list things? What if it could help you think, prioritize, and even handle the tedious parts of task creation for you? We were tired of juggling clunky interfaces and rigid systems that felt more like a chore than a tool.
          </p>
          <p>
            We set out to build something different. A task manager that feels less like a database and more like a personal assistant. By integrating cutting-edge AI, we've enabled users to simply state their goals in plain language, and watch as Taskify transforms them into actionable, organized tasks. It's the beginning of a journey to make productivity software truly productive.
          </p>
        </div>
      </div>
    </div>
  );
}
