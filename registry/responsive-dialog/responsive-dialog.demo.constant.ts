export const LONG_ITEMS = Array.from({ length: 40 }, (_item, position) => {
  const number = position + 1;
  return { id: `clause-${number}`, text: `Cláusula ${number}` };
});
