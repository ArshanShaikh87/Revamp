const BYTES_PER_MB = 1024 * 1024;

/** Returns why an image file is not accepted, or '' when it is fine. rules: { acceptedTypes, maxBytes } */
export const checkImageFile = (file, { acceptedTypes, maxBytes }) => {
  if (!acceptedTypes.includes(file.type)) {
    const names = acceptedTypes.map((type) => type.replace('image/', '').toUpperCase()).join(', ');
    return `Only image files can be added (${names}).`;
  }
  if (file.size > maxBytes) return `"${file.name}" is too large. Maximum image size is ${maxBytes / BYTES_PER_MB} MB.`;
  return '';
};

/** Reads a file as a data URL (the image is stored inside the HTML, like the legacy editor did). */
export const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });