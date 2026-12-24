import { Container } from "@/components/design-system/Container";
import { Card } from "@/components/ui/Card";
import { StyledLink } from "@/components/ui/Link";

export default function NotFoundPage() {
  return (
    <Container size="narrow" className="py-24 text-center">
      <Card variant="elevated" className="space-y-5 p-10">
        <p className="font-mono text-xs tracking-widest text-champagne-gold uppercase">
          404 · Not Found
        </p>
        <h1 className="font-serif text-4xl font-semibold text-snow-white">
          This Gift Path Could Not Be Found
        </h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-warm-ivory/80">
          The page you are looking for does not exist or may have moved. Return
          to the Frost &amp; Fizz atelier to continue exploring.
        </p>
        <div className="pt-2">
          <StyledLink href="/" variant="pill-primary">
            Return Home
          </StyledLink>
        </div>
      </Card>
    </Container>
  );
}
