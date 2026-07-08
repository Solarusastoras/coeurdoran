import React, { useState } from 'react';
import { Send, CheckCircle, X } from 'lucide-react';
import './BookingForm.scss';

export default function BookingForm({ prestationName = "Prestation", isOpen = false, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    guests: '',
    choices: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // 1. Ajouter la demande dans la TodoList locale (pour l'admin)
    const taskText = `Demande de devis (${prestationName}) - ${formData.name} (${formData.phone} / ${formData.email}). Date: ${formData.date}, Convives: ${formData.guests}. Choix: ${formData.choices}`;
    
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
    const adminEmail = "contact@coeurdoran.fr"; // Email par défaut, peut être changé
    const subject = `Demande de devis - ${prestationName} - ${formData.name}`;
    const body = `Bonjour,

Je souhaite réaliser une demande de devis pour la prestation : ${prestationName}.

Voici mes informations :
- Nom / Prénom : ${formData.name}
- Email : ${formData.email}
- Téléphone : ${formData.phone}
- Date souhaitée de l'événement : ${formData.date}
- Nombre de convives estimé : ${formData.guests}

Mes choix de produits / Mes demandes spécifiques :
${formData.choices}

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
        name: '', email: '', phone: '', date: '', guests: '', choices: ''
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
          <h3>Demande préparée !</h3>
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
        <h3>Demander un Devis : {prestationName}</h3>
        <p>Remplissez ce formulaire avec vos coordonnées et vos choix de produits. Nous vous recontacterons très vite pour affiner votre devis.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-row split">
          <label>
            Nom & Prénom *
            <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Ex: Jean Dupont" />
          </label>
          <label>
            Téléphone *
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="Ex: 06 12 34 56 78" />
          </label>
        </div>
        
        <div className="form-row split">
          <label>
            Adresse Email *
            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Ex: jean.dupont@email.com" />
          </label>
          <label>
            Date souhaitée
            <input type="date" name="date" value={formData.date} onChange={handleChange} />
          </label>
        </div>
        
        <div className="form-row">
          <label>
            Nombre de convives estimé
            <input type="number" name="guests" value={formData.guests} onChange={handleChange} placeholder="Ex: 50" min="1" />
          </label>
        </div>

        <div className="form-row">
          <label>
            Vos choix de produits et demandes spécifiques *
            <textarea 
              name="choices" 
              value={formData.choices} 
              onChange={handleChange} 
              required 
              rows={4}
              placeholder="Listez ici les entrées, plats ou desserts qui vous intéressent, ou toute demande d'allergie / végétarien..."
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-submit">
            <Send size={18} />
            Préparer mon Email de Devis
          </button>
          <span className="submit-help">Ouvrira votre application email avec vos infos pré-remplies</span>
        </div>
      </form>
      </div>
    </div>
  );
}
