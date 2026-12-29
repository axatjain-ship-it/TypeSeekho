import { Keyboard } from 'lucide-react';

export function PhysicalKeyboardNotice() {
  return (
    <aside
      aria-label="Physical keyboard guidance"
      className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 md:hidden"
    >
      <Keyboard
        aria-hidden="true"
        className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
      />

      <div className="min-w-0">
        <p className="text-sm font-semibold text-blue-900">
          Using a phone or tablet?
        </p>

        <p className="mt-1 text-sm leading-relaxed text-blue-800">
          A physical keyboard is recommended for touch-typing practice. You can
          still explore lessons and track your progress on this device.
        </p>
      </div>
    </aside>
  );
}
