import { useLanguage } from "../context/useLanguage.js";
import "./ContactPage.css";

const CONTACT = {
  address: "Leiritie 1, 01600 Vantaa",
  phone: "+358 40 000 0000",
  email: "contact@sushimania.fi",
};

const ContactPage = () => {
  const { lang, t } = useLanguage();
  const isFi = lang === "FI";

  return (
    <div className="contact-container">
      <div className="contact-page">
        <h1 className="contact-title">{isFi ? "Yhteystiedot" : "Contact"}</h1>
        <p className="contact-lead">
          {isFi
            ? "Kysymykset, tilaukset ja palaute — ota yhteyttä."
            : "Questions, orders and feedback — get in touch."}
        </p>

        <div className="contact-grid">
          <section className="contact-card">
            <h2>{isFi ? "Osoite" : "Address"}</h2>
            <p>{CONTACT.address}</p>
          </section>

          <section className="contact-card">
            <h2>{isFi ? "Puhelin" : "Phone"}</h2>
            <p>{CONTACT.phone}</p>
            <p className="contact-note">{t.monFri}</p>
          </section>

          <section className="contact-card">
            <h2>{isFi ? "Sähköposti" : "Email"}</h2>
            <p>{CONTACT.email}</p>
            <p className="contact-note">
              {isFi
                ? "Vastaamme yleensä saman päivän aikana."
                : "We usually reply the same day."}
            </p>
          </section>
        </div>

        <section className="contact-card contact-hours">
          <h2>{t.openingHours}</h2>
          <p>{t.monFri}</p>
          <p>{t.satSun}</p>
        </section>
      </div>
    </div>
  );
};

export default ContactPage;
