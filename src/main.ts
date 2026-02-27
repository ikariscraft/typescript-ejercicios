function countNumbersOfDigit(str: string): number {
  const digits = str.match(/\d/g);
  return digits ? digits.length : 0;
}

console.log(countNumbersOfDigit("213@hasib45179"));
