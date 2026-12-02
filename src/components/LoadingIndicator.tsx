import { Compass } from 'lucide-react'

export const LoadingIndicator = ({ label = 'Thinking' }: { label?: string }) => (
  <div className="flex items-center gap-3 py-3">
    <div className="relative flex items-center justify-center w-8 h-8 rounded-full shrink-0 bg-forest text-gold">
      <Compass className="w-4 h-4 animate-[spin_3s_linear_infinite]" />
    </div>
    <div className="flex items-center gap-3 px-5 py-3 bg-white border rounded-2xl rounded-tl-md border-sand/80">
      <span className="font-serif text-lg italic text-forest">{label}</span>
      <span className="flex gap-1.5">
        {[0, 200, 400].map((d) => (
          <span
            key={d}
            className="w-1.5 h-1.5 rounded-full bg-gold animate-[bounce_0.9s_infinite]"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </span>
    </div>
  </div>
)
