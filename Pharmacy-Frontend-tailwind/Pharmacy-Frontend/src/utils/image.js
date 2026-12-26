const BACKEND_URL = "http://localhost:8080";

// Uploaded images are saved as "/uploads/medicines/xyz.jpg" (no host),
// so the backend address has to be added. Full URLs are used as they are.
export function resolveImageUrl(url) {
  if (!url) {
    return null;
  }

  if (url.startsWith("http")) {
    return url;
  }

  return `${BACKEND_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

// First image of a medicine, ready to use in <img src>
export function getProductImage(product) {
  return resolveImageUrl(product?.imageUrl || product?.imageUrls?.[0]);
}
