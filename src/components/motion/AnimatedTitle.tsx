/**
 * Заголовок, що з'являється по словах (анімація №1).
 * Останнє слово підсвічується золотим. Текст лишається звичайним текстом
 * у HTML, тож Google і скрінрідери бачать його повністю.
 */
export function AnimatedTitle({ text, className, startDelay = 0.25 }: { text: string; className?: string; startDelay?: number }) {
  const words = text.trim().split(/\s+/);
  return (
    <h1 className={className} key={text}>
      {words.map((word, i) => (
        <span key={`${i}-${word}`}>
          <span
            className={`pav-word${i === words.length - 1 ? " text-primary" : ""}`}
            style={{ animationDelay: `${startDelay + i * 0.09}s` }}
          >
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
