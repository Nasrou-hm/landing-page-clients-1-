const WHATSAPP_BUSINESS_NUMBER = "213563277037";

export function buildWhatsAppOrderUrl({
  fullName,
  phone,
  wilayaCode,
  wilaya,
  municipality,
  deliveryMethod,
  color,
  clothingSize,
  shoeSize,
  productPrice,
  deliveryPrice,
  totalPrice
}) {
  const formatPrice = (price) =>
    Number.isFinite(price) ? `${price} DA` : "السعر غير محدد";
  const message = [
    "🛍️ طلب جديد",
    "",
    "المنتج: Red Croc-Embossed Shoulder Bag",
    `سعر المنتج: ${formatPrice(productPrice)}`,
    `سعر التوصيل: ${formatPrice(deliveryPrice)}`,
    `المجموع النهائي: ${formatPrice(totalPrice)}`,
    "",
    `👤 الاسم الكامل: ${fullName}`,
    `📞 رقم الهاتف: ${phone}`,
    `📍 الولاية: ${wilayaCode} - ${wilaya}`,
    `🏘️ البلدية: ${municipality}`,
    `طريقة التوصيل: ${deliveryMethod}`,
    `اللون: ${color}`,
    `مقاس الملابس: ${clothingSize}`,
    `مقاس الحذاء: ${shoeSize}`
  ].join("\n");

  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}
