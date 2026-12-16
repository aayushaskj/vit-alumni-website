import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section bg-white">
      <div className="container-custom text-center">
        <h1 className="text-5xl font-bold mb-4">404</h1>
        <p className="text-lg text-neutral-600 mb-8">
          Sorry, the page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link href="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    </section>
  );
}
