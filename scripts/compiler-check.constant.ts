export const COMPILER_RUNTIME = "react/compiler-runtime";
// Prop com valor padrão: é o caso em que o Compiler desistia com o Babel 8.
export const COMPILER_PROBE = `export function Probe({ decimals = 0, onPick }) {
  const label = "Casas: " + decimals;
  return <button onClick={() => onPick(decimals)}>{label}</button>;
}`;
