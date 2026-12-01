import api from "../api/axios";

export const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  const baseURL = api.defaults.baseURL.replace(/\/api\/?$/, "");

  const imagePath = image.startsWith("/")
    ? image
    : `/storage/${image.replace(/^storage\//, "")}`;

  return `${baseURL}${imagePath}`;
};

export const slugify = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const initialForm = {
  province_id: "",
  category_id: "",
  title_km: "",
  title_en: "",
  description_km: "",
  description_en: "",
  address: "",
  latitude: "",
  longitude: "",
  image: "",
  status: "draft",
};