import { BeanDot } from '../ui/SectionLabel';

export default function PageLoader() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-paper" role="status" aria-label="Loading">
      <BeanDot className="h-8 w-6 animate-spin-slow" />
    </div>
  );
}
