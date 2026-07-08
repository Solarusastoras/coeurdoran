import React, { useState } from 'react';
import { Send, CheckCircle, X, User, Mail, Phone, Calendar, Users, FileText, Sparkles, Utensils } from 'lucide-react';
import './BookingForm.scss';

const PRESTATION_CONFIG = {
  "Repas Assis & Banquets": {
    hasMenu: true,
    entrees: ["Salade Méchouia", "Chorba Frik", "Bourek croustillants", "Briouats", "Autre (à préciser dans les remarques)"],
    plats: ["Tajine aux pruneaux et amandes", "Couscous Royal", "Pastilla au poulet", "Souris d'agneau confite", "Autre (à préciser dans les remarques)"],
    desserts: ["Assortiment de pâtisseries orientales", "Mhalbi (crème de riz)", "Salade de fruits frais", "Autre (à préciser dans les remarques)"],
    boissons: ["Sans boissons (gestion par le client)", "Eaux & Softs (Jus de fruits, sodas)", "Thé à la menthe & Café traditionnels", "Pack Complet (Softs + Thé/Café)"]
  },
  "Buffets Déjeunatoires & Dînatoires": {
    hasFormule: true,
    formules: ["Formule 7 pièces (Dès 15€/pers)", "Formule 8 pièces (Dès 17€/pers)", "Formule 9 pièces (Dès 19€/pers)", "Sur mesure"],
    boissons: ["Sans boissons (gestion par le client)", "Eaux & Softs", "Thé à la menthe & Café traditionnels", "Pack Complet (Softs + Thé/Café)"]
  },
  "Cocktails & Apéritifs": {
    hasFormule: true,
    formules: ["Formule 3 pièces (Dès 7€/pers)", "Formule 4 pièces (Dès 9€/pers)", "Formule 5 pièces (Dès 11€/pers)", "Sur mesure"],
    boissons: ["Sans boissons (gestion par le client)", "Eaux & Softs", "Mocktails & Jus de fruits frais", "Thé à la menthe & Café traditionnels", "Pack Complet"]
  },
  "Matinées & Brunchs": {
    hasFormule: true,
    formules: ["Formule Simple", "Formule Complète", "Formule Gourmande", "Formule Brunch Complet", "Sur mesure"],
    boissons: ["Boissons chaudes uniquement (Thé/Café)", "Jus de fruits frais uniquement", "Pack Complet (Thé/Café + Jus)"]
  }
};

export default function BookingForm({ prestationName = "Prestation", isOpen = false, onClose }) {
  const config = PRESTATION_CONFIG[prestationName] || {};

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    guests: '',
    formule: '',
    entree: '',
    plat: '',
    dessert: '',
    boisson: '',
    notes: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Format des choix
    let choixDetails = "";
    if (config.hasFormule && formData.formule) choixDetails += `Formule choisie: ${formData.formule}\n`;
    if (config.hasMenu) {
      if (formData.entree) choixDetails += `Entrée: ${formData.entree}\n`;
      if (formData.plat) choixDetails += `Plat: ${formData.plat}\n`;
      if (formData.dessert) choixDetails += `Dessert: ${formData.dessert}\n`;
    }
    if (formData.boisson) choixDetails += `Boissons: ${formData.boisson}\n`;
    choixDetails += `Remarques: ${formData.notes || "Aucune"}`;

    // 1. Ajouter la demande dans la TodoList locale (pour l'admin)
    const taskText = `Demande de devis (${prestationName}) - ${formData.name} (${formData.phone} / ${formData.email}). Date: ${formData.date}, Convives: ${formData.guests}. Détails: ${choixDetails}`;
    
    const newTask = {
      id: Date.now().toString(),
      text: taskText,
      taken: false,
      createdAt: new Date().toISOString()
    };
    
    const stored = localStorage.getItem('coeurdoran_todo_list');
    let tasks = [];
    if (stored) {
      try {
        tasks = JSON.parse(stored);
      } catch (e) {}
    }
    tasks = [newTask, ...tasks];
    localStorage.setItem('coeurdoran_todo_list', JSON.stringify(tasks));

    // 2. Préparer l'email mailto
    const adminEmail = "contact@coeurdoran.fr"; // Email par défaut
    const subject = `Demande de devis - ${prestationName} - ${formData.name}`;
    const body = `Bonjour,

Je souhaite réaliser une demande de devis pour la prestation : ${prestationName}.

Voici mes informations :
- Nom / Prénom : ${formData.name}
- Email : ${formData.email}
- Téléphone : ${formData.phone}
- Date souhaitée de l'événement : ${formData.date}
- Nombre de convives estimé : ${formData.guests}

Mes choix de produits & Boissons :
${choixDetails}

Merci par avance,
Cordialement,
${formData.name}
`;

    // 3. Ouvrir le mailto
    window.location.href = `mailto:${adminEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // 4. Afficher le message de succès
    setIsSubmitted(true);
    
    // Reset du formulaire après quelques secondes
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: '', email: '', phone: '', date: '', guests: '', formule: '', entree: '', plat: '', dessert: '', boisson: '', notes: ''
      });
      if (onClose) onClose();
    }, 5000);
  };

  if (!isOpen) return null;

  if (isSubmitted) {
    return (
      <div className="booking-modal-overlay" onClick={onClose}>
        <div className="booking-form-container success-state" onClick={e => e.stopPropagation()}>
          <button className="modal-close-btn" onClick={onClose} aria-label="Fermer">
            <X size={24} />
          </button>
          <CheckCircle size={48} className="success-icon" />
          <h3 className="prestation-title">Demande préparée !</h3>
          <p>Votre demande a bien été enregistrée et votre messagerie devrait s'ouvrir pour finaliser l'envoi de l'email.<br/>Si rien ne se passe, veuillez nous contacter directement à <strong>contact@coeurdoran.fr</strong>.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-modal-overlay" onClick={onClose}>
      <div className="booking-form-container" id="booking-form" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Fermer">
          <X size={24} />
        </button>
        
        <div className="booking-form-header">
          <div className="prestation-badge">
            <Sparkles size={16} />
            <span>Demande de devis</span>
          </div>
          <h3 className="prestation-title">{prestationName}</h3>
          <div className="royal-separator">⚜ ۞ ⚜</div>
          <p>Remplissez ce formulaire pour nous faire part de vos besoins. Nous vous recontacterons très vite pour affiner votre demande.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-section-title">Vos Coordonnées</div>
          <div className="form-row split">
            <label>
              <span className="label-text"><User size={14} /> Nom & Prénom *</span>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Ex: Jean Dupont" />
            </label>
            <label>
              <span className="label-text"><Phone size={14} /> Téléphone *</span>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="Ex: 06 12 34 56 78" />
            </label>
          </div>
          
          <div className="form-row split">
            <label>
              <span className="label-text"><Mail size={14} /> Adresse Email *</span>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Ex: contact@email.com" />
            </label>
          </div>
          
          <div className="form-separator"></div>
          <div className="form-section-title">Détails de l'Événement</div>

          <div className="form-row split">
            <label>
              <span className="label-text"><Calendar size={14} /> Date souhaitée</span>
              <input type="date" name="date" value={formData.date} onChange={handleChange} />
            </label>
            <label>
              <span className="label-text"><Users size={14} /> Nombre de convives</span>
              <input type="number" name="guests" value={formData.guests} onChange={handleChange} placeholder="Ex: 50" min="1" />
            </label>
          </div>

          <div className="form-separator"></div>
          <div className="form-section-title">Vos Choix</div>

          {config.hasFormule && (
            <div className="form-row">
              <label>
                <span className="label-text"><Sparkles size={14} /> Formule souhaitée *</span>
                <select name="formule" value={formData.formule} onChange={handleChange} required>
                  <option value="">-- Sélectionnez une formule --</option>
                  {config.formules.map((f, i) => <option key={i} value={f}>{f}</option>)}
                </select>
              </label>
            </div>
          )}

          {config.hasMenu && (
            <>
              <div className="form-row split">
                <label>
                  <span className="label-text"><Utensils size={14} /> Entrée souhaitée</span>
                  <select name="entree" value={formData.entree} onChange={handleChange}>
                    <option value="">-- Sans préférence / À définir --</option>
                    {config.entrees.map((e, i) => <option key={i} value={e}>{e}</option>)}
                  </select>
                </label>
                <label>
                  <span className="label-text"><Utensils size={14} /> Plat principal</span>
                  <select name="plat" value={formData.plat} onChange={handleChange}>
                    <option value="">-- Sans préférence / À définir --</option>
                    {config.plats.map((p, i) => <option key={i} value={p}>{p}</option>)}
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  <span className="label-text"><Utensils size={14} /> Dessert</span>
                  <select name="dessert" value={formData.dessert} onChange={handleChange}>
                    <option value="">-- Sans préférence / À définir --</option>
                    {config.desserts.map((d, i) => <option key={i} value={d}>{d}</option>)}
                  </select>
                </label>
              </div>
            </>
          )}

          {config.boissons && (
            <div className="form-row">
              <label>
                <span className="label-text"><Utensils size={14} /> Boissons souhaitées</span>
                <select name="boisson" value={formData.boisson} onChange={handleChange}>
                  <option value="">-- Sans préférence / À définir --</option>
                  {config.boissons.map((b, i) => <option key={i} value={b}>{b}</option>)}
                </select>
              </label>
            </div>
          )}

          <div className="form-row">
            <label>
              <span className="label-text"><FileText size={14} /> Remarques ou demandes spécifiques</span>
              <textarea 
                name="notes" 
                value={formData.notes} 
                onChange={handleChange} 
                rows={3}
                placeholder="Allergies, régime végétarien, détails sur vos choix..."
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-submit-elegant">
              <span>Préparer mon Email de Devis</span>
              <Send size={18} />
            </button>
            <span className="submit-help">Cette action ouvrira votre messagerie pour envoyer la demande.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
