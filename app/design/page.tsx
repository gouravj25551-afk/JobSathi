import { notFound } from "next/navigation";
import { CheckCircle2, Target, TriangleAlert, Info } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ProgressRing } from "@/components/ui/progress-ring";

// Dev-only style guide — not linked from the app, not built in production.
// Shows the whole design system in one place so changes to app/globals.css
// are easy to eyeball before they ripple across every page.
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-12">
      <header className="flex items-center justify-between">
        <div>
          <Logo markClassName="size-10" />
          <p className="mt-2 text-sm text-muted-foreground">
            Design system reference — dev only, not part of the shipped app.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Color">
        <SubSection title="Brand">
          <Swatch name="primary" classes="bg-primary text-primary-foreground" />
          <Swatch name="warm" classes="bg-warm text-warm-foreground" />
          <Swatch name="secondary" classes="bg-secondary text-secondary-foreground" />
          <Swatch name="accent" classes="bg-accent text-accent-foreground" />
        </SubSection>
        <SubSection title="Feedback">
          <Swatch name="success" classes="bg-success text-success-foreground" />
          <Swatch name="success-subtle" classes="bg-success-subtle text-success-subtle-foreground" />
          <Swatch name="warm-subtle" classes="bg-warm-subtle text-warm-subtle-foreground" />
          <Swatch name="destructive" classes="bg-destructive/10 text-destructive" />
          <Swatch name="destructive-subtle" classes="bg-destructive-subtle text-destructive-subtle-foreground" />
        </SubSection>
        <SubSection title="Neutrals">
          <Swatch name="background" classes="bg-background text-foreground border" />
          <Swatch name="card" classes="bg-card text-card-foreground border" />
          <Swatch name="muted" classes="bg-muted text-muted-foreground" />
          <Swatch name="border" classes="bg-background text-foreground border-2 border-border" />
        </SubSection>
      </Section>

      <Section title="Typography">
        <div className="flex flex-col gap-3">
          <p className="text-4xl font-semibold tracking-tight">Aa — text-4xl semibold</p>
          <p className="text-2xl font-semibold tracking-tight">Aa — text-2xl semibold (page titles)</p>
          <p className="text-lg font-medium">Aa — text-lg medium (section headings)</p>
          <p className="text-base">Aa — text-base (body)</p>
          <p className="text-sm text-muted-foreground">Aa — text-sm muted (secondary text)</p>
          <p className="text-xs text-muted-foreground">Aa — text-xs muted (captions, timestamps)</p>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Font: Plus Jakarta Sans (next/font/google), loaded once in app/layout.tsx.
        </p>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Target">
            <Target />
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge className="bg-success text-success-foreground">Success</Badge>
          <Badge className="bg-success-subtle text-success-subtle-foreground">React</Badge>
          <Badge className="bg-warm-subtle text-warm-subtle-foreground">SQL</Badge>
          <Badge className="bg-warm text-warm-foreground">Fresher-friendly</Badge>
        </div>
      </Section>

      <Section title="Cards">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Target className="size-5" />
              </div>
              <CardTitle>Example card</CardTitle>
              <CardDescription>
                Soft shadow, rounded corners, subtle ring instead of a hard border.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Cards use shadow-soft + a 1px ring, not a visible border, for a
                lighter feel.
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>With footer</CardTitle>
              <CardDescription>And an action button.</CardDescription>
            </CardHeader>
            <CardContent />
            <CardFooter>
              <Button size="sm">Action</Button>
            </CardFooter>
          </Card>
        </div>
      </Section>

      <Section title="Form inputs">
        <div className="grid max-w-sm gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="example-input">Full name</Label>
            <Input id="example-input" placeholder="Asha Verma" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="example-invalid">Email (invalid state)</Label>
            <Input id="example-invalid" aria-invalid defaultValue="not-an-email" />
          </div>
          <Alert>
            <Info />
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>Default alert style.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription>Destructive alert style.</AlertDescription>
          </Alert>
        </div>
      </Section>

      <Section title="Progress rings & skeletons">
        <div className="flex flex-wrap items-center gap-8">
          <ProgressRing value={85} tone="auto">
            <span className="text-sm font-semibold">85%</span>
          </ProgressRing>
          <ProgressRing value={55} tone="auto">
            <span className="text-sm font-semibold">55%</span>
          </ProgressRing>
          <ProgressRing value={25} tone="auto">
            <span className="text-sm font-semibold">25%</span>
          </ProgressRing>
          <ProgressRing value={60} tone="primary" size={72}>
            <CheckCircle2 className="size-6 text-primary" />
          </ProgressRing>
        </div>
        <div className="mt-6 flex max-w-sm flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </Section>

      <Section title="Logo mark">
        <div className="flex items-center gap-6">
          <LogoMark className="size-16" />
          <LogoMark className="size-10" />
          <LogoMark className="size-6" />
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

function Swatch({ name, classes }: { name: string; classes: string }) {
  return (
    <div
      className={`flex h-20 w-32 flex-col justify-between rounded-lg p-3 text-xs font-medium ${classes}`}
    >
      <span>{name}</span>
    </div>
  );
}
