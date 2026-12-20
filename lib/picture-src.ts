// A picture address can carry its own tiny blurred copy after a "#", such as
// /media/products/iphone.webp?v=1a2b3c4d#UklGR... Browsers never send that part.

export const withBlur = (src: string, blur?: string) => (blur ? `${src}#${blur}` : src);

export function readPicture(address: string): { src: string; blur: string } {
  const [src, blur] = address.split("#");
  return { src, blur: blur ? `data:image/webp;base64,${blur}` : "" };
}
