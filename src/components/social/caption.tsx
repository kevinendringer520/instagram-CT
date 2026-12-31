// Mantém os emojis finais junto à última palavra, sem alterar o texto copiado.
const emoji = /^[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u200D]+$/u;

export function Caption({ text }: { text: string }) {
  const line = text.slice(text.lastIndexOf("\n") + 1);
  const words = Array.from(line.matchAll(/\S+/g));
  let index = words.length - 1;
  while (index > 0 && emoji.test(words[index][0])) index--;
  if (index === words.length - 1) return text;
  const ending = line.slice(words[index].index);
  return (
    <>
      {text.slice(0, -ending.length)}
      <span className="inline-block max-w-full align-baseline wrap-anywhere">{ending}</span>
    </>
  );
}
