// Renders text with *stars* around the brand's italic accent words.
export function Accent({ text, emClass }: { text: string; emClass?: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith("*") ? (
          <em key={i} className={emClass}>
            {part.slice(1, -1)}
          </em>
        ) : (
          part
        ),
      )}
    </>
  );
}

// Splits accented text into words, keeping which words are accented.
export function words(text: string) {
  const out: { w: string; em: boolean }[] = [];
  for (const part of text.split(/(\*[^*]+\*)/)) {
    const em = part.startsWith("*");
    const clean = em ? part.slice(1, -1) : part;
    for (const w of clean.split(/\s+/).filter(Boolean)) out.push({ w, em });
  }
  return out;
}
