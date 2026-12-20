/* ==========================================
   Dr.Aqar - Main Application (Firebase Connected)
   ========================================== */

"use strict";

import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// إعدادات الموقع
const DrAqar = {
    whatsappNumber: "",
    properties: [],
    filters: {
        purpose: "",
        type: "",
        area: ""
    }
};

// أسماء أنواع العقارات
const propertyTypes = {
    house: "بيت",
    apartment: "شقة",
    land: "أرض",
    shop: "محل"
};

// عناصر الصفحة
const searchForm = document.getElementById("property-search-form");
const purposeInput = document.getElementById("search-purpose");
const typeInput = document.getElementById("search-type");
const areaInput = document.getElementById("search-area");
const propertyList = document.getElementById("property-list");
const whatsappLink = document.getElementById("whatsapp-link");

// تنسيق السعر
function formatPrice(price) {
    if (price === undefined || price === null || price === "") {
        return "السعر عند التواصل";
    }
    return `${Number(price).toLocaleString("en-US")} د.ع`;
}

// تحديث رابط واتساب
function updateWhatsappLink() {
    if (!whatsappLink) return;

    if (DrAqar.whatsappNumber) {
        const number = DrAqar.whatsappNumber.replace(/\D/g, "");
        whatsappLink.href = `https://wa.me/${number}`;
        whatsappLink.target = "_blank";
        whatsappLink.rel = "noopener noreferrer";
        whatsappLink.onclick = null;
    } else {
        whatsappLink.href = "#contact";
        whatsappLink.removeAttribute("target");
        whatsappLink.onclick = event => {
            event.preventDefault();
            alert("سيتم إضافة رقم واتساب المكتب من لوحة الإدارة قريباً.");
        };
    }
}

// إنشاء بطاقة العقار
function createPropertyCard(property) {
    const card = document.createElement("article");
    card.className = "property-card";

    const imageBox = document.createElement("div");
    imageBox.className = "property-image";

    const image = document.createElement("img");
    image.src = property.image || "assets/property-placeholder.jpg";
    image.alt = property.title || "عقار في الموصل";
    image.loading = "lazy";
    image.onerror = () => {
        image.style.display = "none";
    };

    const badge = document.createElement("span");
    badge.className = "property-badge";
    badge.textContent = property.purpose === "sale" ? "للبيع" : "للإيجار";

    imageBox.append(image, badge);

    const body = document.createElement("div");
    body.className = "property-body";

    const type = document.createElement("div");
    type.className = "property-type";
    type.textContent = propertyTypes[property.type] || "عقار";

    const title = document.createElement("h3");
    title.className = "property-title";
    title.textContent = property.title || "عقار في الموصل";

    const location = document.createElement("p");
    location.className = "property-location";
    location.textContent = `📍 ${property.area || "الموصل"}`;

    const price = document.createElement("div");
    price.className = "property-price";
    price.textContent = formatPrice(property.price);

    const details = document.createElement("div");
    details.className = "property-details";

    const area = document.createElement("span");
    area.textContent = property.size ? `${property.size} م²` : "المساحة غير محددة";

    const rooms = document.createElement("span");
    rooms.textContent = property.rooms ? `${property.rooms} غرف` : "";

    details.append(area, rooms);

    body.append(type, title, location, price, details);
    card.append(imageBox, body);

    return card;
}

// عرض العقارات
function renderProperties(properties) {
    if (!propertyList) return;

    propertyList.replaceChildren();

    if (!properties.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.gridColumn = "1 / -1";

        const heading = document.createElement("h3");
        heading.textContent = "لا توجد عقارات مطابقة حالياً";

        const message = document.createElement("p");
        message.textContent = "جرّب تغيير خيارات البحث أو العودة لاحقاً.";

        empty.append(heading, message);
        propertyList.appendChild(empty);
        return;
    }

    properties.forEach(property => {
        propertyList.appendChild(createPropertyCard(property));
    });
}

// البحث والتصفية
function filterProperties() {
    const filters = DrAqar.filters;

    const results = DrAqar.properties.filter(property => {
        const matchesPurpose = !filters.purpose || property.purpose === filters.purpose;
        const matchesType = !filters.type || property.type === filters.type;
        const matchesArea =
            !filters.area ||
            (property.area || "")
                .toLocaleLowerCase("ar")
                .includes(filters.area.toLocaleLowerCase("ar"));

        return matchesPurpose && matchesType && matchesArea;
    });

    renderProperties(results);
}

// إرسال البحث
if (searchForm) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();

        DrAqar.filters.purpose = purposeInput?.value || "";
        DrAqar.filters.type = typeInput?.value || "";
        DrAqar.filters.area = areaInput?.value.trim() || "";

        filterProperties();

        document.getElementById("properties")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}

// اختيار التصنيف من البطاقات
document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
        const category = button.dataset.category;
        DrAqar.filters.type = category;

        if (typeInput) {
            typeInput.value = category;
        }

        filterProperties();
    });
});

// جلب البيانات من Firestore
async function loadSiteData() {
    try {
        // جلب إعدادات الموقع (مثل رقم واتساب)
        const settingsRef = doc(db, "settings", "general");
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
            const settings = settingsSnap.data();
            DrAqar.whatsappNumber = settings.whatsappNumber || "";
        }
        updateWhatsappLink();

        // جلب العقارات الظاهرة للزوار
        const querySnapshot = await getDocs(collection(db, "properties"));
        const loaded = [];
        querySnapshot.forEach(docSnap => {
            const data = docSnap.data();
            if (!data.hidden) {
                loaded.push({ id: docSnap.id, ...data });
            }
        });

        DrAqar.properties = loaded;
        filterProperties();
    } catch (error) {
        console.error("Error loading Firebase data:", error);
        updateWhatsappLink();
        renderProperties([]);
    }
}

// البداية
updateWhatsappLink();
loadSiteData();