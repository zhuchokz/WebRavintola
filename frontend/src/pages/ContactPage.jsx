import {useLanguage} from '../context/useLanguage.js';
import './Contactpage.css';

const CONTACT = {
  address: 'Leiritie 1, 01600 Vantaa',
  phone: '+358 40 000 0000',
  email: 'contact@sushimania.fi',
};

const ContactPage = () => {
  const {t} = useLanguage();

  return (
    <div className="contact-container">
      <div className="contact-page">
        <h1 className="contact-title">{t.contact}</h1>
        <p className="contact-lead">{t.contactLead}</p>

        <div className="contact-grid">
          <section className="contact-card">
            <h2>{t.address}</h2>
            <p>{CONTACT.address}</p>
          </section>

          <section className="contact-card">
            <h2>{t.contactPhone}</h2>
            <p>{CONTACT.phone}</p>
            <p className="contact-note">{t.monFri}</p>
          </section>

          <section className="contact-card">
            <h2>{t.email}</h2>
            <p>{CONTACT.email}</p>
            <p className="contact-note">{t.contactReplyNote}</p>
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
