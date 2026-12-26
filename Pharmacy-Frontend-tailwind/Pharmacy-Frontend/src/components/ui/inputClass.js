// Classes for a text input with an icon on the left; red border when it has an error
export function inputClass(error) {
  return `input pl-10 ${
    error ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : ""
  }`;
}
