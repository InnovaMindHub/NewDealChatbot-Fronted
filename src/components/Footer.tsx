const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* CSS-IPRES */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-css-orange">CSS – IPRES</h3>
            <p className="text-gray-300 leading-relaxed">
              Caisse de Sécurité Sociale et Institution de Prévoyance Retraite du Sénégal
            </p>
          </div>
          
          {/* Services */}
          <div>
            <h4 className="font-semibold mb-4">Nos Services</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-css-orange transition-colors">Espace Employeur</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Espace Salarié</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Espace Allocataire</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Prestations Retraite</a></li>
            </ul>
          </div>
          
          {/* Informations */}
          <div>
            <h4 className="font-semibold mb-4">Informations</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-css-orange transition-colors">Qui sommes-nous ?</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Actualités</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-css-orange transition-colors">Aide</a></li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <div className="space-y-2 text-gray-300">
              <p>Dakar, Sénégal</p>
              <p>Tél: +221 33 XXX XX XX</p>
              <p>Email: contact@css.sn</p>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2024 CSS-IPRES. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;