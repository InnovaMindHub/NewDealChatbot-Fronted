import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="bg-css-orange text-white">
      <div className="container mx-auto px-4">
        {/* Top Navigation */}
        <div className="flex justify-between items-center py-2 text-sm">
          <div className="font-semibold">CSS – IPRES</div>
          <nav className="flex gap-4">
            <a href="/" className="hover:underline">Accueil</a>
            <a href="#" className="hover:underline">Qui sommes-nous ?</a>
            <a href="#" className="hover:underline">Actualité</a>
            <a href="/rag" className="hover:underline">RAG Management</a>
            <a href="#" className="hover:underline">Contact</a>
          </nav>
        </div>
        
        {/* Main Navigation */}
        <div className="flex justify-between items-center py-4 border-t border-css-orange-light">
          <nav className="flex gap-8">
            <a href="#" className="font-medium hover:text-css-orange-light transition-colors">EMPLOYEUR</a>
            <a href="#" className="font-medium hover:text-css-orange-light transition-colors">SALARIÉ</a>
            <a href="#" className="font-medium hover:text-css-orange-light transition-colors">ALLOCATAIRE</a>
          </nav>
          
          <div className="flex gap-3">
            <Button variant="ghost" size="sm" className="text-white border-white hover:bg-white hover:text-css-orange">
              Connexion
            </Button>
            <Button size="sm" className="bg-gray-600 hover:bg-gray-700 text-white">
              S'inscrire
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;