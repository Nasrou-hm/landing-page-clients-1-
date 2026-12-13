import { useState, useEffect, useRef } from "react";
import MarqueeModule from "react-fast-marquee";
import { Truck, Package, RotateCcw, Phone } from "lucide-react";
import wilayas from "./data/algeriaWilayas.json";
import deliveryPrices from "./config/deliveryPrices.json";
import { buildWhatsAppOrderUrl } from "./whatsapp";
import "./App.css";
import { ClockCheck } from "lucide-react";

const Marquee = MarqueeModule.default;

const images = ["one.jpg", "tow.jpg", "three.jpg",];
const promotionalImages = ["/1er.jpg", "/2em.jpg", "/3em.jpg", "/5em.jpg" , "/7em.jpg" , "/6em.jpg" ];
const productConfig = {
  name: "Outfit masculino Old money",
  oldPrice: "18500 DA",
  currentPrice: 17000,
  offre: "25% "
};
const deliveryMethodLabels = {
  home: "توصيل إلى المنزل",
  office: "توصيل إلى المكتب / البلدية"
};
const productColors = [
  { value: "Dark Red", label: "أحمر داكن", className: "dark-red" },
  { value: "Dark Gray", label: "رمادي داكن", className: "dark-gray" },
  { value: "Dark Blue", label: "أزرق داكن", className: "dark-blue" }
];
const clothingSizes = ["M", "L", "XL"];
const shoeSizes = ["40", "41", "42", "44"];

function formatPrice(price) {
  return typeof price === "number" && Number.isFinite(price)
    ? `${price} DA`
    : "السعر غير محدد";
}

function BenefitsMarquee() {
  return (
    <Marquee
      speed={40}
      gradient
      gradientColor="#000000"
      gradientWidth={60}
      className="shrink-0 bg-black text-white py-2 text-sm"
    >
      <span className="flex items-center gap-2 mx-8">
        <Truck size={25} />
        الدفع عند الاستلام
      </span>
      <span className="flex items-center gap-2 mx-8">
        <Package size={25} />
        توصيل لـ 69 ولاية
      </span>
      <span className="flex items-center gap-2 mx-8">
        <ClockCheck size={25} />
        توصيل سريع ومضمون
      </span>
      <span className="flex items-center gap-2 mx-8">
        <Phone size={25} />
       تواصل معنا 
      </span>
    </Marquee>
  );
}

function ProductInfoContent({ isDuplicate = false }) {
  return (
    <div
      className="product-info-bar__group"
      aria-hidden={isDuplicate || undefined}
    >
      <span className="product-info-bar__name">{productConfig.name}</span>
      <span className="product-info-bar__prices">
        <del className="product-info-bar__old-price">
          {productConfig.oldPrice}
        </del>
        <strong className="product-info-bar__current-price">
          {formatPrice(productConfig.currentPrice)}
        </strong>
      </span>
    </div>
  );
}

function ProductInfoBar() {
  return (
    <section className="product-info-bar" aria-label="معلومات المنتج">
      <div className="product-info-bar__track">
        <ProductInfoContent />
        <ProductInfoContent isDuplicate />
      </div>
    </section>
  );
}

function HeroAction({ onClick }) {
  return (
    <div className="hero-action">
      <button type="button" className="hero-action__button" onClick={onClick}>
        اكتشف المزيد
      </button>
    </div>
  );
}

function PromotionalImages({ sectionRef }) {
  return (
    <section
      className="promotional-images"
      aria-label="الصور التسويقية"
      ref={sectionRef}
    >
      {promotionalImages.map((src, index) => (
        <img key={src} src={src} alt={`Promotion ${index + 1}`} />
      ))}
    </section>
  );
}

function FloatingBuyButton({ onClick }) {
  return (
    <button
      type="button"
      className="floating-buy-button"
      onClick={onClick}
    >
      اشتري الآن
    </button>
  );
}

function normalizeAlgerianPhone(phone) {
  return phone
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\s().-]/g, "");
}

function isValidAlgerianPhone(phone) {
  return /^(?:0[567]\d{8}|\+213[567]\d{8}|00213[567]\d{8})$/.test(
    normalizeAlgerianPhone(phone)
  );
}

function OrderForm({ sectionRef }) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    wilayaCode: "",
    municipality: "",
    deliveryMethod: "",
    color: "",
    clothingSize: "",
    shoeSize: ""
  });
  const [errors, setErrors] = useState({});
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [submissionLocked, setSubmissionLocked] = useState(false);
  const submissionLock = useRef(false);
  const selectedWilaya = wilayas.find(
    (wilaya) => wilaya.code === formData.wilayaCode
  );
  const deliveryPrice =
    deliveryPrices[formData.wilayaCode]?.[formData.deliveryMethod] ?? null;
  const totalPrice =
    typeof deliveryPrice === "number" && Number.isFinite(deliveryPrice)
      ? productConfig.currentPrice + deliveryPrice
      : null;

  function updateField(field, value) {
    setFormData((current) => ({
      ...current,
      [field]: value,
      ...(field === "wilayaCode" ? { municipality: "" } : {})
    }));
    setErrors((current) => ({
      ...current,
      [field]: "",
      ...(field === "wilayaCode" ? { municipality: "" } : {})
    }));
    setSubmissionMessage("");
    setSubmissionLocked(false);
    submissionLock.current = false;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (submissionLock.current) return;

    const nextErrors = {};
    if (!formData.fullName.trim()) {
      nextErrors.fullName = "يرجى إدخال الاسم الكامل.";
    }
    if (!isValidAlgerianPhone(formData.phone)) {
      nextErrors.phone =
        "يرجى إدخال رقم هاتف جزائري صحيح، مثل 0551234567.";
    }
    if (!wilayas.some((wilaya) => wilaya.code === formData.wilayaCode)) {
      nextErrors.wilayaCode = "يرجى اختيار الولاية.";
    }
    if (!selectedWilaya?.municipalities.includes(formData.municipality)) {
      nextErrors.municipality = "يرجى اختيار البلدية.";
    }
    if (!deliveryMethodLabels[formData.deliveryMethod]) {
      nextErrors.deliveryMethod = "يرجى اختيار طريقة التوصيل.";
    }
    if (!productColors.some((color) => color.value === formData.color)) {
      nextErrors.color = "يرجى اختيار لون المنتج.";
    }
    if (!clothingSizes.includes(formData.clothingSize)) {
      nextErrors.clothingSize = "يرجى اختيار المقاس.";
    }
    if (!shoeSizes.includes(formData.shoeSize)) {
      nextErrors.shoeSize = "يرجى اختيار مقاس الحذاء.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submissionLock.current = true;
    setSubmissionLocked(true);
    const whatsappUrl = buildWhatsAppOrderUrl({
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      wilayaCode: selectedWilaya.code,
      wilaya: selectedWilaya.name.trim(),
      municipality: formData.municipality,
      deliveryMethod: deliveryMethodLabels[formData.deliveryMethod],
      color: formData.color,
      clothingSize: formData.clothingSize,
      shoeSize: formData.shoeSize,
      productPrice: productConfig.currentPrice,
      deliveryPrice,
      totalPrice
    });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setSubmissionMessage(
      "تم فتح واتساب برسالة الطلب. راجع التفاصيل واضغط على إرسال داخل واتساب لتأكيد طلبك."
    );
  }

  return (
    <section className="order-section" ref={sectionRef} dir="rtl">
      <form className="order-form" onSubmit={handleSubmit} noValidate>
        <h2 className="order-form__title">أكمل طلبك</h2>
        <p className="order-form__description">
          أدخل بياناتك لاختيار عنوان التوصيل.
        </p>

        <div className="order-form__variants">
          <fieldset
            className="order-form__variant"
            aria-describedby={errors.color ? "order-color-error" : undefined}
          >
            <legend>اللون</legend>
            <div className="order-form__swatches">
              {productColors.map((color) => (
                <button
                  key={color.value}
                  className={`order-form__swatch ${
                    formData.color === color.value
                      ? "order-form__swatch--selected"
                      : ""
                  }`}
                  type="button"
                  aria-label={`${color.value} (${color.label})`}
                  aria-pressed={formData.color === color.value}
                  onClick={() => updateField("color", color.value)}
                >
                  <span
                    className={`order-form__swatch-color order-form__swatch-color--${color.className}`}
                    aria-hidden="true"
                  />
                  <span>{color.label}</span>
                </button>
              ))}
            </div>
            {errors.color && (
              <span className="order-form__error" id="order-color-error">
                {errors.color}
              </span>
            )}
          </fieldset>

          <fieldset
            className="order-form__variant"
            aria-describedby={
              errors.clothingSize ? "order-clothing-size-error" : undefined
            }
          >
            <legend>مقاس الملابس</legend>
            <div className="order-form__options">
              {clothingSizes.map((size) => (
                <button
                  key={size}
                  className={`order-form__option ${
                    formData.clothingSize === size
                      ? "order-form__option--selected"
                      : ""
                  }`}
                  type="button"
                  aria-pressed={formData.clothingSize === size}
                  onClick={() => updateField("clothingSize", size)}
                >
                  {size}
                </button>
              ))}
            </div>
            {errors.clothingSize && (
              <span
                className="order-form__error"
                id="order-clothing-size-error"
              >
                {errors.clothingSize}
              </span>
            )}
          </fieldset>

          <fieldset
            className="order-form__variant"
            aria-describedby={errors.shoeSize ? "order-shoe-size-error" : undefined}
          >
            <legend>مقاس الحذاء</legend>
            <div className="order-form__options">
              {shoeSizes.map((size) => (
                <button
                  key={size}
                  className={`order-form__option ${
                    formData.shoeSize === size
                      ? "order-form__option--selected"
                      : ""
                  }`}
                  type="button"
                  aria-pressed={formData.shoeSize === size}
                  onClick={() => updateField("shoeSize", size)}
                >
                  {size}
                </button>
              ))}
            </div>
            {errors.shoeSize && (
              <span className="order-form__error" id="order-shoe-size-error">
                {errors.shoeSize}
              </span>
            )}
          </fieldset>
        </div>

        <div className="order-form__fields">
          <div className="order-form__field">
            <label htmlFor="order-full-name">الاسم الكامل</label>
            <input
              id="order-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={formData.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "order-full-name-error" : undefined
              }
            />
            {errors.fullName && (
              <span className="order-form__error" id="order-full-name-error">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="order-form__field">
            <label htmlFor="order-phone">رقم الهاتف</label>
            <input
              id="order-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "order-phone-error" : undefined}
            />
            {errors.phone && (
              <span className="order-form__error" id="order-phone-error">
                {errors.phone}
              </span>
            )}
          </div>

          <div className="order-form__field">
            <label htmlFor="order-wilaya">الولاية</label>
            <select
              id="order-wilaya"
              name="wilaya"
              value={formData.wilayaCode}
              onChange={(event) => updateField("wilayaCode", event.target.value)}
              aria-invalid={Boolean(errors.wilayaCode)}
              aria-describedby={
                errors.wilayaCode ? "order-wilaya-error" : undefined
              }
            >
              <option value="">اختر الولاية</option>
              {wilayas.map((wilaya) => (
                <option key={wilaya.code} value={wilaya.code}>
                  {wilaya.code} - {wilaya.name}
                </option>
              ))}
            </select>
            {errors.wilayaCode && (
              <span className="order-form__error" id="order-wilaya-error">
                {errors.wilayaCode}
              </span>
            )}
          </div>

          <div className="order-form__field">
            <label htmlFor="order-municipality">البلدية</label>
            <select
              id="order-municipality"
              name="municipality"
              value={formData.municipality}
              disabled={!selectedWilaya}
              onChange={(event) =>
                updateField("municipality", event.target.value)
              }
              aria-invalid={Boolean(errors.municipality)}
              aria-describedby={
                errors.municipality ? "order-municipality-error" : undefined
              }
            >
              <option value="">
                {selectedWilaya ? "اختر البلدية" : "اختر الولاية أولاً"}
              </option>
              {selectedWilaya?.municipalities.map((municipality) => (
                <option key={municipality} value={municipality}>
                  {municipality}
                </option>
              ))}
            </select>
            {errors.municipality && (
              <span
                className="order-form__error"
                id="order-municipality-error"
              >
                {errors.municipality}
              </span>
            )}
          </div>

          <div className="order-form__field">
            <label htmlFor="order-delivery-method">طريقة التوصيل</label>
            <select
              id="order-delivery-method"
              name="deliveryMethod"
              value={formData.deliveryMethod}
              onChange={(event) =>
                updateField("deliveryMethod", event.target.value)
              }
              aria-invalid={Boolean(errors.deliveryMethod)}
              aria-describedby={
                errors.deliveryMethod ? "order-delivery-method-error" : undefined
              }
            >
              <option value="">اختر طريقة التوصيل</option>
              {Object.entries(deliveryMethodLabels).map(([method, label]) => (
                <option key={method} value={method}>
                  {label}
                </option>
              ))}
            </select>
            {errors.deliveryMethod && (
              <span
                className="order-form__error"
                id="order-delivery-method-error"
              >
                {errors.deliveryMethod}
              </span>
            )}
          </div>
        </div>

        <div className="order-form__price-summary" aria-live="polite">
          <div className="order-form__price-row">
            <span>سعر المنتج</span>
            <strong>{formatPrice(productConfig.currentPrice)}</strong>
          </div>
          <div className="order-form__price-row">
            <span>سعر التوصيل</span>
            <strong>{formatPrice(deliveryPrice)}</strong>
          </div>
          <div className="order-form__price-row order-form__price-total">
            <span>المجموع الكلي</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </div>

        <button
          className="order-form__submit"
          type="submit"
          disabled={submissionLocked}
        >
          اشتري الآن
        </button>
        {submissionMessage && (
          <p className="order-form__message" role="status">
            {submissionMessage}
          </p>
        )}
      </form>
    </section>
  );
}

function ImageCarousel({ onDiscoverMore }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="image-carousel">
      {images.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={`صورة المنتج ${index + 1}`}
          aria-hidden={index !== activeIndex}
          className={`image-carousel__image ${
            index === activeIndex ? "image-carousel__image--active" : ""
          }`}
        />
      ))}
      <HeroAction onClick={onDiscoverMore} />
    </div>
  );
}

function App() {
  const heroRef = useRef(null);
  const promotionalImagesRef = useRef(null);
  const orderFormRef = useRef(null);
  const [showFloatingButton, setShowFloatingButton] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const orderForm = orderFormRef.current;
    if (!hero || !orderForm) return undefined;

    let heroIsVisible = true;
    let orderFormIsVisible = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === hero) heroIsVisible = entry.isIntersecting;
        if (entry.target === orderForm) {
          orderFormIsVisible = entry.isIntersecting;
        }
      });
      setShowFloatingButton(!heroIsVisible && !orderFormIsVisible);
    });

    observer.observe(hero);
    observer.observe(orderForm);
    return () => observer.disconnect();
  }, []);

  function scrollToPromotionalImages() {
    promotionalImagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function scrollToOrderForm() {
    orderFormRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div className="landing-page" ref={heroRef}>
        <BenefitsMarquee />
        <ProductInfoBar />
        <ImageCarousel onDiscoverMore={scrollToPromotionalImages} />
      </div>
      <PromotionalImages sectionRef={promotionalImagesRef} />
      <OrderForm sectionRef={orderFormRef} />
      {showFloatingButton && (
        <FloatingBuyButton onClick={scrollToOrderForm} />
      )}
    </>
  );
}

export default App;