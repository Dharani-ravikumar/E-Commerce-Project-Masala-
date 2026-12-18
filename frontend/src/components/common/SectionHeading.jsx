export default function SectionHeading({ eyebrow, title, description }) {
  return <div className="text-center max-w-xl mx-auto mb-9"><p className="text-[9px] uppercase tracking-[.24em] text-caramel mb-2">{eyebrow}</p><h2 className="font-serif text-3xl sm:text-4xl text-cocoa">{title}</h2>{description && <p className="text-xs text-stone-500 mt-3 leading-6">{description}</p>}</div>
}
