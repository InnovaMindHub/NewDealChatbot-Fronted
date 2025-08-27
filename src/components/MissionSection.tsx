const MissionSection = () => {
  const services = [
    {
      title: "Accident du travail et maladies professionnelles",
      icon: "⚕️"
    },
    {
      title: "Prestations familiales", 
      icon: "👨‍👩‍👧‍👦"
    },
    {
      title: "Retraite",
      icon: "🏖️"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            NOTRE MISSION
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pour vous servir au mieux
          </p>
        </div>
        
        {/* Services Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <div key={index} className="text-center group">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                {service.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800 leading-tight">
                {service.title}
              </h3>
            </div>
          ))}
        </div>
        
        {/* Decorative Line */}
        <div className="flex justify-center mb-12">
          <div className="w-32 h-1 bg-gradient-to-r from-css-orange to-css-red rounded-full"></div>
        </div>
        
        {/* About NDAMLI */}
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-lg text-gray-700 leading-relaxed">
            <strong>NDAMLI</strong> est le guichet unique et votre interlocuteur privilégié pour les démarches administratives relatives aux activités de la Caisse de Sécurité Sociale (CSS) et de l'Institution de Prévoyance retraite du Sénégal (IPRES). Il a été conçu et réalisé pour vous assurer une meilleure qualité de service par la simplicité et la sécurité des procédures.
          </p>
        </div>
      </div>
    </section>
  );
};

export default MissionSection;